import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
const packPath = path.join(root, 'src/features/workouts/starterPack/ppl.json')

const validMuscleGroups = new Set([
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms',
  'Quadriceps', 'Hamstrings', 'Glutes', 'Calves', 'Core', 'FullBody', 'Cardio', 'Other',
])

const errors = []
function check(condition, message) {
  if (!condition) errors.push(message)
}

const bytes = fs.readFileSync(packPath)
check(
  !(bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf),
  'File must be UTF-8 without BOM',
)

const text = bytes.toString('utf8')
check(!text.includes('\uFFFD'), 'File contains replacement character (U+FFFD)')
check(!/â€|Ã[©¨ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿]/.test(text), 'File contains mojibake sequences')

let pack
try {
  pack = JSON.parse(text)
} catch (err) {
  console.error(`FAIL: ${packPath} is not valid JSON: ${err.message}`)
  process.exit(1)
}

check(pack.version === 1, 'version must be 1')
check(Array.isArray(pack.exercises) && pack.exercises.length > 0, 'exercises must be a non-empty array')
check(Array.isArray(pack.templates) && pack.templates.length > 0, 'templates must be a non-empty array')

const nameSet = new Set()
const canonicalNames = new Map()

for (const [index, ex] of pack.exercises.entries()) {
  const label = `exercises[${index}] (${ex.name ?? 'unnamed'})`
  check(typeof ex.name === 'string' && ex.name.trim().length >= 2, `${label}: name must be at least 2 characters`)
  const key = typeof ex.name === 'string' ? ex.name.trim().toLowerCase() : ''
  check(!nameSet.has(key), `${label}: duplicate exercise name (case-insensitive)`)
  nameSet.add(key)
  canonicalNames.set(key, ex.name.trim())

  check(validMuscleGroups.has(ex.muscleGroup), `${label}: invalid muscleGroup "${ex.muscleGroup}"`)
  check(typeof ex.equipment === 'string' && ex.equipment.trim().length > 0, `${label}: equipment is required`)

  const instructions = ex.instructions ?? ''
  check(typeof instructions === 'string' && instructions.trim().length > 0, `${label}: instructions are required`)
  check(/[\u0600-\u06FF]/.test(instructions), `${label}: instructions must include Arabic`)
  check(!instructions.includes('\uFFFD'), `${label}: instructions contain replacement characters`)
  check(!/â€|Ã[©¨ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿]/.test(instructions), `${label}: instructions contain mojibake`)

  let url
  try {
    url = new URL(ex.videoUrl)
  } catch {
    url = null
  }
  check(url !== null, `${label}: videoUrl must be a valid absolute URL`)
  if (url) {
    check(url.protocol === 'https:', `${label}: videoUrl must use https`)
    check(
      url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com',
      `${label}: videoUrl must be a youtube.com URL`,
    )
    const isWatch = url.pathname === '/watch' && /^[A-Za-z0-9_-]{11}$/.test(url.searchParams.get('v') ?? '')
    const isSearch = url.pathname === '/results' && Boolean(url.searchParams.get('search_query'))
    check(isWatch || isSearch, `${label}: videoUrl must be /watch?v=<id> or /results?search_query=...`)
    check(ex.videoSource?.verified === true ? isWatch : true, `${label}: verified=true requires a watch URL`)
  }

  check(typeof ex.videoSource?.title === 'string' && ex.videoSource.title.trim().length > 0, `${label}: videoSource.title is required`)
  check(typeof ex.videoSource?.channel === 'string' && ex.videoSource.channel.trim().length > 0, `${label}: videoSource.channel is required`)
  check(typeof ex.videoSource?.verified === 'boolean', `${label}: videoSource.verified must be boolean`)
}

for (const [tIndex, tpl] of pack.templates.entries()) {
  const tLabel = `templates[${tIndex}] (${tpl.name ?? 'unnamed'})`
  check(typeof tpl.name === 'string' && tpl.name.trim().length >= 2, `${tLabel}: name is required`)
  check(typeof tpl.description === 'string' && tpl.description.trim().length > 0, `${tLabel}: description is required`)
  check(Array.isArray(tpl.days) && tpl.days.length > 0, `${tLabel}: days must be a non-empty array`)

  for (const [dIndex, day] of tpl.days.entries()) {
    const dLabel = `${tLabel}.days[${dIndex}] (${day.name ?? 'unnamed'})`
    check(typeof day.name === 'string' && day.name.trim().length > 0, `${dLabel}: name is required`)
    check(Array.isArray(day.exercises) && day.exercises.length > 0, `${dLabel}: exercises must be a non-empty array`)

    for (const [eIndex, row] of day.exercises.entries()) {
      const rLabel = `${dLabel}.exercises[${eIndex}]`
      const key = typeof row.exerciseName === 'string' ? row.exerciseName.trim().toLowerCase() : ''
      check(nameSet.has(key), `${rLabel}: unknown exerciseName "${row.exerciseName}"`)
      check(Number.isInteger(row.sets) && row.sets >= 1 && row.sets <= 20, `${rLabel}: sets must be 1..20`)
      for (const field of ['repsMin', 'repsMax']) {
        check(Number.isInteger(row[field]) && row[field] >= 1 && row[field] <= 200, `${rLabel}: ${field} must be 1..200`)
      }
      if (row.repsMin !== null && row.repsMax !== null && row.repsMin > row.repsMax) {
        check(false, `${rLabel}: repsMax must be >= repsMin`)
      }
      check(Number.isInteger(row.restSeconds) && row.restSeconds >= 0 && row.restSeconds <= 900, `${rLabel}: restSeconds must be 0..900`)
      check(Number.isInteger(row.targetRpe) && row.targetRpe >= 1 && row.targetRpe <= 10, `${rLabel}: targetRpe must be 1..10`)
    }
  }
}

if (errors.length > 0) {
  console.error(`FAIL: ${errors.length} problem(s) in ${packPath}`)
  for (const error of errors) console.error(` - ${error}`)
  process.exit(1)
}

const verifiedCount = pack.exercises.filter((x) => x.videoSource.verified).length
console.log(
  `PASS: ${pack.exercises.length} exercises, ${pack.templates.length} templates, ` +
  `${verifiedCount} verified watch links, ${pack.exercises.length - verifiedCount} search links`,
)
