/* eslint-disable */
// Browser QA harness for Tasks 09-12. Uses Chrome DevTools Protocol directly.
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PROFILE = 'C:\\Users\\AIA\\AppData\\Local\\Temp\\opencode\\qa-chrome-profile-0912'
const BASE = 'http://127.0.0.1:4173'
const OUT = 'D:\\SHIHAB SHAABAN\\docs\\reports\\tasks-09-12-evidence'
const SHOTS = path.join(OUT, 'screenshots')
const PORT = 9333

fs.mkdirSync(SHOTS, { recursive: true })
fs.rmSync(PROFILE, { recursive: true, force: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let body = ''
      res.on('data', (c) => (body += c))
      res.on('end', () => {
        try {
          resolve(JSON.parse(body))
        } catch (e) {
          reject(e)
        }
      })
    }).on('error', reject)
  })
}

class CDP {
  constructor(ws) {
    this.ws = ws
    this.id = 0
    this.pending = new Map()
    this.listeners = new Set()
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data)
      if (msg.id) {
        const entry = this.pending.get(msg.id)
        if (!entry) return
        this.pending.delete(msg.id)
        if (msg.error) entry.reject(new Error(`${msg.error.message} (${msg.error.code})`))
        else entry.resolve(msg.result)
        return
      }
      for (const listener of this.listeners) {
        try {
          listener(msg)
        } catch (e) {
          /* ignore listener errors */
        }
      }
    }
  }
  send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = ++this.id
      this.pending.set(id, { resolve, reject })
      const payload = { id, method, params }
      if (sessionId) payload.sessionId = sessionId
      this.ws.send(JSON.stringify(payload))
    })
  }
  on(fn) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
}

async function main() {
  fs.rmSync(PROFILE, { recursive: true, force: true })
  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-extensions',
    '--hide-scrollbars',
    'about:blank',
  ], { stdio: 'ignore' })

  let version
  for (let i = 0; i < 80; i++) {
    try {
      version = await getJson(`http://127.0.0.1:${PORT}/json/version`)
      break
    } catch {
      await sleep(150)
    }
  }
  if (!version) throw new Error('Chrome did not expose the debugging endpoint')

  const ws = new WebSocket(version.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.onopen = resolve
    ws.onerror = reject
  })
  const cdp = new CDP(ws)

  const browserSend = (m, p) => cdp.send(m, p)
  const { targetId } = await browserSend('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await browserSend('Target.attachToTarget', { targetId, flatten: true })
  const send = (m, p) => cdp.send(m, p, sessionId)

  const errors = { console: [], exceptions: [], log: [], http: [], loadingFailed: [] }
  const requests = new Map()
  cdp.on((msg) => {
    if (msg.sessionId !== sessionId) return
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.console.push(msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '))
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      errors.exceptions.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text)
    }
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      errors.log.push(`${msg.params.entry.source}: ${msg.params.entry.text} ${msg.params.entry.url ?? ''}`)
    }
    if (msg.method === 'Network.requestWillBeSent') {
      requests.set(msg.params.requestId, msg.params.request.url)
    }
    if (msg.method === 'Network.responseReceived') {
      if (msg.params.response.status >= 400 && msg.params.response.url.startsWith(BASE)) {
        errors.http.push(`${msg.params.response.status} ${msg.params.response.url}`)
      }
    }
    if (msg.method === 'Network.loadingFailed') {
      const url = requests.get(msg.params.requestId) || ''
      if (!msg.params.canceled && url.startsWith(BASE)) {
        errors.loadingFailed.push(`${msg.params.errorText} ${url}`)
      }
    }
  })

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Log.enable')
  await send('Network.enable')

  const eventWaiters = []
  cdp.on((msg) => {
    if (msg.sessionId !== sessionId) return
    for (const waiter of [...eventWaiters]) {
      if (waiter.method === msg.method) {
        eventWaiters.splice(eventWaiters.indexOf(waiter), 1)
        waiter.resolve(msg.params)
      }
    }
  })

  function waitForEvent(method, timeout = 20000) {
    return new Promise((resolve, reject) => {
      const waiter = { method, resolve }
      eventWaiters.push(waiter)
      setTimeout(() => {
        const index = eventWaiters.indexOf(waiter)
        if (index >= 0) {
          eventWaiters.splice(index, 1)
          reject(new Error(`Timed out waiting for ${method}`))
        }
      }, timeout)
    })
  }

  async function evaluate(expression, awaitPromise = false) {
    const result = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise,
      userGesture: true,
    })
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text)
    }
    return result.result.value
  }

  async function setViewport(width, height, touch) {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: Boolean(touch),
      screenWidth: width,
      screenHeight: height,
    })
    await send('Emulation.setTouchEmulationEnabled', {
      enabled: Boolean(touch),
      maxTouchPoints: 5,
    })
    await send('Emulation.setEmitTouchEventsForMouse', { enabled: false })
  }

  async function navigate(url) {
    for (let attempt = 0; attempt < 2; attempt++) {
      errors.console = []
      errors.exceptions = []
      errors.log = []
      errors.http = []
      errors.loadingFailed = []
      requests.clear()
      const loaded = waitForEvent('Page.loadEventFired', 30000)
      const nav = await send('Page.navigate', { url })
      if (nav.errorText) {
        await sleep(500)
        continue
      }
      let loadedOk = true
      try {
        await loaded
      } catch {
        loadedOk = false
      }
      if (!loadedOk) {
        await sleep(500)
        continue
      }
      let ready = false
      for (let i = 0; i < 40; i++) {
        ready = await evaluate(
          `Boolean(document.querySelector('main h1, h1, [data-qa-ready]')) && location.href.startsWith(${JSON.stringify(BASE)})`,
        )
        if (ready) break
        await sleep(100)
      }
      if (ready) {
        await sleep(450)
        return
      }
      await sleep(500)
    }
    throw new Error(`Page did not render: ${url}`)
  }

  async function screenshot(file, fullPage = true) {
    const params = { format: 'png', fromSurface: true, captureBeyondViewport: true }
    if (fullPage) {
      const metrics = await send('Page.getLayoutMetrics')
      const size = metrics.cssContentSize
      params.clip = {
        x: 0,
        y: 0,
        width: Math.ceil(size.width),
        height: Math.ceil(size.height),
        scale: 1,
      }
    }
    const { data } = await send('Page.captureScreenshot', params)
    fs.writeFileSync(file, Buffer.from(data, 'base64'))
  }

  async function collectMetrics() {
    return evaluate(`(() => {
      const de = document.documentElement;
      const text = document.body.innerText;
      const keyPattern = new RegExp('\\\\b(?:services|programs|transformations|testimonials|pricing|shared)\\\\.[A-Za-z][A-Za-z0-9_.]*', 'g');
      const missing = Array.from(new Set(text.match(keyPattern) || [])).slice(0, 10);
      const overflow = de.scrollWidth - window.innerWidth;
      const offenders = [];
      if (overflow > 1) {
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect();
          if (r.width < 1 || r.height < 1) continue;
          if (r.right <= window.innerWidth + 1 && r.left >= -1) continue;
          let clipped = false;
          let p = el.parentElement;
          while (p && p !== document.body) {
            const s = getComputedStyle(p);
            if (s.overflowX === 'auto' || s.overflowX === 'scroll' || s.overflowX === 'hidden') { clipped = true; break; }
            p = p.parentElement;
          }
          if (!clipped) offenders.push(el.tagName + ' ' + (typeof el.className === 'string' ? el.className.slice(0, 90) : '') + ' rect:' + Math.round(r.left) + ',' + Math.round(r.right));
          if (offenders.length >= 8) break;
        }
      }
      const desc = document.querySelector('meta[name="description"]');
      return {
        url: location.pathname,
        title: document.title,
        description: desc ? desc.content : '',
        lang: de.lang,
        dir: de.dir,
        h1: (document.querySelector('main h1') || document.querySelector('h1'))?.innerText.replace(/\\n/g, ' ') || '',
        overflow,
        scrollWidth: de.scrollWidth,
        innerWidth: window.innerWidth,
        missing,
        offenders,
        sectionCount: document.querySelectorAll('main section').length,
        emptyState: Boolean(document.querySelector('[class*="border-dashed"]')),
      };
    })()`)
  }

  function recordErrors(route, width, lang) {
    const snapshot = {
      route,
      width,
      lang,
      console: [...errors.console],
      exceptions: [...errors.exceptions],
      log: [...errors.log],
      http: [...errors.http],
      loadingFailed: [...errors.loadingFailed],
    }
    return snapshot
  }

  const results = { pages: [], errors: [], interactions: {}, languageSwitch: {}, preview: {} }
  const coveredRoutes = ['/services', '/programs', '/transformations', '/testimonials', '/pricing']
  const regressionRoutes = ['/', '/about']
  const widths = [
    { width: 360, height: 780, touch: true },
    { width: 390, height: 844, touch: true },
    { width: 768, height: 1024, touch: true },
    { width: 1024, height: 900, touch: false },
    { width: 1440, height: 900, touch: false },
  ]

  async function runPass(lang) {
    for (const vp of widths) {
      await setViewport(vp.width, vp.height, vp.touch)
      const routes = [...coveredRoutes, ...(vp.width === 390 || vp.width === 1440 ? regressionRoutes : [])]
      for (const route of routes) {
        await navigate(BASE + route)
        const metrics = await collectMetrics()
        const name = route === '/' ? 'home' : route.slice(1)
        const shot = path.join(SHOTS, `${lang}-${vp.width}-${name}.png`)
        await screenshot(shot)
        results.pages.push({ ...metrics, language: lang, width: vp.width, screenshot: path.relative(OUT, shot) })
        const errs = recordErrors(route, vp.width, lang)
        if (errs.console.length || errs.exceptions.length || errs.log.length || errs.http.length || errs.loadingFailed.length) {
          results.errors.push(errs)
        }
      }
    }
  }

  // ---- English pass ----
  await runPass('en')

  // ---- Interaction QA on the dev preview ----
  async function sliderValue() {
    return evaluate(`Number(document.querySelector('[data-no-drag][role="group"] [role="slider"]').getAttribute('aria-valuenow'))`)
  }
  async function sliderRect() {
    return evaluate(`(() => { const r = document.querySelector('[data-no-drag][role="group"]').getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; })()`)
  }

  async function mouseDragSlider(fractionFrom, fractionTo) {
    const rect = await sliderRect()
    const y = rect.top + rect.height * 0.5
    const startX = rect.left + rect.width * fractionFrom
    const endX = rect.left + rect.width * fractionTo
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: startX, y, button: 'left', buttons: 1, clickCount: 1 })
    for (let i = 1; i <= 8; i++) {
      const x = startX + ((endX - startX) * i) / 8
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 })
      await sleep(30)
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: endX, y, button: 'left', buttons: 0, clickCount: 1 })
    await sleep(200)
  }

  async function touchDragSlider(fractionFrom, fractionTo) {
    const rect = await sliderRect()
    const y = rect.top + rect.height * 0.5
    const startX = rect.left + rect.width * fractionFrom
    const endX = rect.left + rect.width * fractionTo
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: startX, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }] })
    for (let i = 1; i <= 10; i++) {
      const x = startX + ((endX - startX) * i) / 10
      await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }] })
      await sleep(25)
    }
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await sleep(250)
  }

  async function touchSwipe(x, y, dx, dy) {
    const steps = 12
    await send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }],
    })
    for (let i = 1; i <= steps; i++) {
      await send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [
          {
            x: x + (dx * i) / steps,
            y: y + (dy * i) / steps,
            id: 1,
            radiusX: 4,
            radiusY: 4,
            force: 1,
          },
        ],
      })
      await sleep(20)
    }
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await sleep(400)
  }

  async function galleryInfo() {    return evaluate(`(() => {
      const ul = document.querySelector('ul[aria-label]');
      const buttons = ul.parentElement.querySelectorAll(':scope > div button');
      return { cards: ul.children.length, scrollLeft: ul.scrollLeft, scrollWidth: ul.scrollWidth, clientWidth: ul.clientWidth, nextLabel: buttons[1] ? buttons[1].getAttribute('aria-label') : null };
    })()`)
  }

  await setViewport(1440, 900, false)
  await navigate(BASE + '/dev/transformations')
  const previewBody = await evaluate(`document.body.innerText`)
  results.preview = {
    cards: await evaluate(`document.querySelectorAll('ul[aria-label] > li').length`),
    hiddenConsentAbsent: !previewBody.includes('Preview record D'),
    hiddenDraftAbsent: !previewBody.includes('Preview record E'),
    beforeLabel: await evaluate(`/before/i.test(document.querySelector('[data-no-drag][role="group"]').innerText)`),
    afterLabel: await evaluate(`/after/i.test(document.querySelector('[data-no-drag][role="group"]').innerText)`),
    sliderLabels: await evaluate(`document.querySelector('[data-no-drag][role="group"]').innerText.split('\\n').filter(Boolean).slice(0, 6)`),
    initialValue: await sliderValue(),
    sliderAria: await evaluate(`(() => { const s = document.querySelector('[role="slider"]'); return { min: s.getAttribute('aria-valuemin'), max: s.getAttribute('aria-valuemax'), text: s.getAttribute('aria-valuetext') }; })()`),
  }
  await screenshot(path.join(SHOTS, 'preview-1440.png'))

  await mouseDragSlider(0.2, 0.8)
  results.preview.mouseDragValue = await sliderValue()

  await evaluate(`document.querySelector('[role="slider"]').focus()`)
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 })
  await sleep(150)
  results.preview.keyboardValue = await sliderValue()

  const galleryBeforeArrow = await galleryInfo()
  await evaluate(`(() => { const ul = document.querySelector('ul[aria-label]'); ul.parentElement.querySelectorAll(':scope > div button')[1].click(); })()`)
  await sleep(700)
  const galleryAfterArrow = await galleryInfo()
  results.preview.galleryArrow = { before: galleryBeforeArrow.scrollLeft, after: galleryAfterArrow.scrollLeft, nextLabel: galleryBeforeArrow.nextLabel }

  // Drag the gallery from the card content area (not the slider).
  await evaluate(`(() => {
    const ul = document.querySelector('ul[aria-label]');
    ul.scrollLeft = 0;
    const body = ul.querySelector('li article > div:last-child');
    body.scrollIntoView({ block: 'center' });
  })()`)
  await sleep(350)
  const cardRect = await evaluate(`(() => {
    const card = document.querySelector('ul[aria-label] li article');
    const body = card.querySelector(':scope > div:last-child');
    const r = body.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  })()`)
  const dragY = cardRect.top + Math.min(40, cardRect.height / 2)
  const dragStartX = cardRect.left + cardRect.width * 0.6
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: dragStartX, y: dragY, button: 'left', buttons: 1, clickCount: 1 })
  for (let i = 1; i <= 8; i++) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: dragStartX - (240 * i) / 8, y: dragY, button: 'left', buttons: 1 })
    await sleep(25)
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: dragStartX - 240, y: dragY, button: 'left', buttons: 0, clickCount: 1 })
  await sleep(400)
  const galleryAfterDrag = await galleryInfo()
  results.preview.galleryDrag = { before: 0, after: galleryAfterDrag.scrollLeft }

  // Touch interaction at 390.
  await setViewport(390, 844, true)
  await navigate(BASE + '/dev/transformations')
  results.preview.touchInitial = await sliderValue()
  await touchDragSlider(0.3, 0.75)
  results.preview.touchDragValue = await sliderValue()

  await evaluate(`window.scrollTo(0, 0)`)
  const galleryRect = await evaluate(`(() => {
    const ul = document.querySelector('ul[aria-label]');
    const cards = ul.querySelectorAll(':scope > li');
    const first = cards[0].getBoundingClientRect();
    const second = cards[1].getBoundingClientRect();
    const y = Math.max(100, Math.min(window.innerHeight - 100, first.top + 200));
    return { x: Math.round((first.right + second.left) / 2), y: Math.round(y) };
  })()`)
  const galleryScrollBefore = await evaluate(`document.querySelector('ul[aria-label]').scrollLeft`)
  await touchSwipe(galleryRect.x, galleryRect.y, -300, 0)
  const galleryScrollAfter = await evaluate(`document.querySelector('ul[aria-label]').scrollLeft`)
  results.preview.touchGalleryScroll = { before: galleryScrollBefore, after: galleryScrollAfter }

  // Vertical page scrolling must still work when the gesture starts on the
  // comparison surface (touch-action: pan-y).
  await evaluate(`(() => { const ul = document.querySelector('ul[aria-label]'); ul.scrollLeft = 0; window.scrollTo(0, 0); })()`)
  await sleep(300)
  const sliderTop = await evaluate(`(() => {
    const r = document.querySelector('[data-no-drag][role="group"]').getBoundingClientRect();
    const x = Math.max(20, Math.min(window.innerWidth - 20, r.left + r.width / 2));
    const y = Math.max(100, Math.min(window.innerHeight - 100, r.top + 120));
    return { x: Math.round(x), y: Math.round(y) };
  })()`)
  const scrollBeforeVertical = await evaluate(`window.scrollY`)
  await touchSwipe(sliderTop.x, sliderTop.y, 0, -320)
  results.preview.verticalScroll = {
    before: scrollBeforeVertical,
    after: await evaluate(`window.scrollY`),
  }

  await screenshot(path.join(SHOTS, 'preview-390.png'))

  // ---- Language switch without reload ----
  await setViewport(1440, 900, false)
  await navigate(BASE + '/pricing')
  await evaluate(`window.__qaMarker = 'alive'`)
  const beforeSwitch = await collectMetrics()
  await evaluate(`(() => { const b = document.querySelectorAll('header [role="group"] button')[0]; if (!b) throw new Error('Arabic switch button missing'); b.click(); })()`)
  await sleep(500)
  const afterSwitch = await collectMetrics()
  const markerAlive = await evaluate(`window.__qaMarker === 'alive'`)
  await screenshot(path.join(SHOTS, 'language-switch-ar-1440.png'))
  results.languageSwitch = {
    before: { lang: beforeSwitch.lang, dir: beforeSwitch.dir, title: beforeSwitch.title },
    after: { lang: afterSwitch.lang, dir: afterSwitch.dir, title: afterSwitch.title },
    markerAlive,
    stored: await evaluate(`Object.entries(localStorage).map(([k, v]) => k + '=' + v)`),
  }

  // ---- Arabic pass ----
  await runPass('ar')

  // ---- Restore English ----
  await setViewport(1440, 900, false)
  await navigate(BASE + '/pricing')
  await evaluate(`(() => { const b = document.querySelectorAll('header [role="group"] button')[1]; if (!b) throw new Error('English switch button missing'); b.click(); })()`)
  await sleep(400)
  results.languageSwitch.restored = await collectMetrics()

  // Summaries
  results.summary = {
    pagesCaptured: results.pages.length,
    overflowFailures: results.pages.filter((p) => p.overflow > 1).map((p) => `${p.language}-${p.width}${p.url}`),
    missingKeyFailures: results.pages.filter((p) => p.missing.length > 0).map((p) => `${p.language}-${p.width}${p.url}: ${p.missing.join(',')}`),
    metadataFailures: results.pages.filter((p) => !p.title || !p.description || !p.h1).map((p) => `${p.language}-${p.width}${p.url}`),
    errorBundles: results.errors.length,
    emptyStates: results.pages
      .filter((p) => p.url === '/transformations' || p.url === '/testimonials')
      .map((p) => `${p.language}-${p.width}${p.url}:${p.emptyState}`),
    arDirFailures: results.pages.filter((p) => p.language === 'ar' && p.dir !== 'rtl').map((p) => `${p.width}${p.url}`),
    enDirFailures: results.pages.filter((p) => p.language === 'en' && p.dir !== 'ltr').map((p) => `${p.width}${p.url}`),
  }

  fs.writeFileSync(path.join(OUT, 'qa-results.json'), JSON.stringify(results, null, 2))
  console.log(JSON.stringify(results.summary, null, 2))
  console.log('preview:', JSON.stringify(results.preview, null, 2))
  console.log('languageSwitch:', JSON.stringify(results.languageSwitch, null, 2))
  if (results.errors.length) console.log('errors:', JSON.stringify(results.errors, null, 2))

  ws.close()
  chrome.kill()
}

main().catch(async (error) => {
  console.error('QA FAILED:', error)
  process.exitCode = 1
  try {
    const list = await getJson(`http://127.0.0.1:${PORT}/json/list`)
    for (const target of list) {
      await fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`)
    }
  } catch {}
  process.exit(1)
})
