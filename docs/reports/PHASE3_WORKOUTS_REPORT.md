# تقرير المرحلة الثالثة النهائي: مكتبة التمارين والقوالب والخطط والجلسات + مكتبة البداية

تاريخ التقرير: 24 ديسمبر 2026 (M5 — الجولة الأخيرة + Addendum S1–S5)

## الحالة العامة

- المرحلة الثالثة اتكملت **باك إند + فرونت إند (مدرب + عميل) + E2E + تقسيم الـ bundle + مكتبة البداية** واتاختبرت محليًا بنتائج حقيقية.
- كل التغييرات لسه **uncommitted**؛ ما اتعملش commit ولا push.
- **ما اتفتحش ولا اتقرأ ولا اتنسخ** `backend/src/ShihabShaaban.API/appsettings.Production.json`، وما اتنفّذش أي أمر على الإنتاج (قاعدة بيانات/سيرفر/نشر).
- ما اتعملش بيانات وهمية في التطبيق أو الـ seeders؛ مكتبة البداية محتوى تدريبي حقيقي بيستورده المدرب بضغطة صريحة بس.
- القواعد الثابتة اتقابلت: مدرب واحد، مفيش تسجيل عام، مفيش بوابة دفع، EN افتراضي + AR RTL، مفتاح `shihab-language`، مفيش تغيير في الصفحات العامة، ومفيش أي حاجة من Phase 3 عامة.
- مفيش ترقية حزم ولا حزم npm جديدة، ومفيش تغيير في الـ migration أو الـ schema بسبب Addendum S1–S5.

## اللي اتنفذ في الباك إند (M1/M2 — بدون rebuild)

- 9 جداول جديدة + عمودا `IsRemoved`/`RemovedAtUtc` على أيام الخطة وتمارينها، و28 endpoint داخلية محمية (`CoachOnly` 20 / `ClientOnly` 8).
- حماية تاريخ التدريب: `ON DELETE CASCADE = 3` بس (أبناء القالب الخالصين + `WorkoutSetLogs -> WorkoutSessions`)، و`NO ACTION = 10`. الصفوف اللي ليها تاريخ بتتشال ناعمًا بدل الحذف.
- الـ migration المعتمد: `20261222070159_Phase3WorkoutLibraryAndPlans` additive فوق `20261221080410_Phase2SubscriptionsAndPayments`.
- **تعديل واحد بس في `Program.cs` (M1):** رفع مؤقت في `Development` فقط لـ `auth-login` (10 → 200) و`auth-refresh` (30 → 600) لكل 10 دقائق/IP؛ **`Production` لسه 10 و30**.

### الـ 28 endpoint (كلها محمية، متحقّق منها في Swagger + اختبارات الصلاحيات)

المدرب (`CoachOnly`):

| Method | Path |
|---|---|
| GET | `/api/v1/coach/exercises` |
| POST | `/api/v1/coach/exercises` |
| POST | `/api/v1/coach/exercises/bulk` |
| PUT | `/api/v1/coach/exercises/{id}` |
| PATCH | `/api/v1/coach/exercises/{id}/active` |
| GET | `/api/v1/coach/workout-templates` |
| GET | `/api/v1/coach/workout-templates/{id}` |
| POST | `/api/v1/coach/workout-templates` |
| PUT | `/api/v1/coach/workout-templates/{id}` |
| PATCH | `/api/v1/coach/workout-templates/{id}/active` |
| POST | `/api/v1/coach/workout-templates/{id}/duplicate` |
| GET | `/api/v1/coach/clients/{clientId}/workout-plans` |
| POST | `/api/v1/coach/clients/{clientId}/workout-plans` |
| GET | `/api/v1/coach/workout-plans/{id}` |
| PUT | `/api/v1/coach/workout-plans/{id}` |
| PATCH | `/api/v1/coach/workout-plans/{id}/status` |
| POST | `/api/v1/coach/workout-plans/{id}/copy-to/{clientId}` |
| GET | `/api/v1/coach/clients/{clientId}/workout-sessions` |
| GET | `/api/v1/coach/clients/{clientId}/exercise-progress` |
| GET | `/api/v1/coach/workouts/summary` |

العميل (`ClientOnly`):

| Method | Path |
|---|---|
| GET | `/api/v1/client/workout/plan` |
| GET | `/api/v1/client/workout/today` |
| GET | `/api/v1/client/workout/history` |
| GET | `/api/v1/client/workout/progress` |
| POST | `/api/v1/client/workout/sessions` |
| PUT | `/api/v1/client/workout/sessions/{id}/sets` |
| POST | `/api/v1/client/workout/sessions/{id}/complete` |
| DELETE | `/api/v1/client/workout/sessions/{sessionId}/sets/{setLogId}` |

## اللي اتنفذ في الفرونت إند (M3/M4 + S1–S3)

- **منطقة المدرب:** `/coach/workouts` (مكتبة التمارين + القوالب + «Starter library»)، `/coach/workouts/builder` (builder مشترك للقوالب وخطط العملاء)، قسم Workout في ملف العميل، وبطاقات ملخص في `/coach`.
- **منطقة العميل:** `/client/workout` (اليوم/راحة/بدون خطة، بدء/استئناف جلسة، تعبئة حتى 14 يوم، تسجيل المجموعات بالـ autosave)، `/client/workout/history` (السجل + رسم التقدم بـ recharts lazy)، بطاقة التمرين في `/client`.
- **i18n:** namespace `phase3` بالإنجليزي والعربي، وEN افتراضي + AR RTL و`shihab-language`.
- **S1 — مسار أسرع لرابط الفيديو في البuilder:**
  - «Can't find it? Create exercise» ينشئ التمرين عبر `POST /api/v1/coach/exercises` ويختاره فورًا، بإعادة استخدام `ExerciseFormFields`.
  - على كل صف تمرين: زر لفتح الرابط في تبويب خارجي (`target="_blank" rel="noopener noreferrer"`، بدون iframe أبدًا) + «Edit video link» بتحدّث تمرين المكتبة عبر `PUT /api/v1/coach/exercises/{id}` مع تحذير واضح: *«This changes the link for every plan and template that uses this exercise»* وأخطاء الحقول من السيرفر جنب الإدخال.
  - اتصلّحت مشكلة حقيقية كانت تمنع الحفظ بهدوء: `onSaveVideo` كان بيعتمد على نموذج فاضي فبيفشل دائمًا بـ `nameRequired`؛ اتعمل `validateExerciseVideoUrl` مستقل.
  - نفس الرابط الخارجي ظاهر في ملف العميل عند المدرب وفي صفحات تمارين العميل (بدون إيمبد).
- **S2/S3 — مكتبة البداية:** `ppl.json` فيه 37 تمرين حقيقي (تعليمات قصيرة آمنة EN + عربي بسيط) و2 قوالب PPL، و37 رابط YouTube متحقّق؛ زر «Starter library» داخل منطقة المدرب بس بيفتح dialog بـ `import()` lazy للـ JSON، معاينة (37 تمرين، 2 قالب، الموجود بالفعل، 37/37 متحقّق)، استيراد idempotent غير تدميري (تخطّي الموجود حتى لو مؤرشف مع تقرير «exists (archived)»، concurrency 4، retry، ملخص created/skipped/failed). **مفيش أي استيراد تلقائي** لا في seeder ولا migration ولا عند تشغيل التطبيق.
- **M3 — تقسيم الكود على مستوى الـ routes:** `src/routes/lazyRoute.tsx` + `RouteFallback` (`role="status"`, `aria-live="polite"`, `aria-busy="true"`) لكل صفحات المدرب والعميل؛ الصفحات العامة ومساراتها والـ guards وتحميل الـ i18n ما اتغيروش.

## سبب الـ login flake المُثبت (M1)

ما كانش flake ولا مشكلة CORS/Proxy/port. السبب: rate limiter في الذاكرة بـ `FixedWindowRateLimiter` مقسّم حسب `Connection.RemoteIpAddress`، وكل تشغيلات Playwright المحلية بتشارك نفس قسم الـ loopback IP. بعد تكرار التشغيلات خلصت `auth-login = 10 / 10 دقائق` و`auth-refresh = 30 / 10 دقائق`، فظهر `429` في الـ trace (`POST http://localhost:5180/api/v1/auth/refresh -> 429`) بينما كان الـ API شغال و`/api/v1/health` بيرجع `200`.

تفاصيل الفحص (a–e)، ومشكلة تانية اكتُشفت (إلغاء refresh في نصه بـ `page.reload()` بيخلي التوكن المدوّر غير صالح فيرجع `401`)، والإصلاح موثّقين بالكامل في `docs/TESTING_AND_QA.md`. الإصلاح: Development فقط 200/600، وProduction 10/30، وانتظار `networkidle` في الـ E2E قبل الـ reload/التنقل.

## حجم الـ bundle قبل/بعد تقسيم الـ routes

| | الحجم | gzip |
|---|---|---|
| قبل (main chunk `index-CuHksmNl.js`) | 1,014.73 kB | 254.32 kB |
| بعد (main chunk `index-BAa3OLQ1.js`) | **640.69 kB** | **169.30 kB** |

تقريبًا **-374 kB (-36.9%) raw / -85 kB (-33.5%) gzip**. باقي الـ chunks: `WorkoutProgressionChart` 421.70 kB (gzip 118.85 kB، lazy)، `ppl` 43.67 kB (gzip 8.44 kB، lazy)، `CoachWorkoutBuilderPage` 67.87 kB، `CoachClientProfilePage` 54.24 kB، CSS 78.10 kB. تحذير >500 kB القديم لسه موجود بسبب chunk الـ recharts الـ lazy.

## الفحص والنتائج الحقيقية

| الفحص | الأمر | النتيجة |
|---|---|---|
| Typecheck | `npm run typecheck` | PASS |
| Lint | `npm run lint` | PASS |
| بناء الفرونت إند | `npm run build` | PASS (تحذير حجم القطعة القديم بس) |
| فحص مكتبة البداية | `npm run validate:starter-pack` | `PASS: 37 exercises, 2 templates, 37 verified watch links, 0 search links` |
| بناء الباك إند | `dotnet build backend/ShihabShaaban.slnx -c Release` | `0 Error(s), 21 Warning(s)` |
| اختبارات الباك إند | `dotnet test backend/ShihabShaaban.slnx -c Release` | `Passed! - Failed: 0, Passed: 146, Skipped: 0, Total: 146` |
| Playwright Phase 3 | `npx playwright test e2e/phase3.spec.ts` | **4 passed** |
| Playwright Phase 1 | `npx playwright test e2e/phase1.spec.ts` | **4 passed** |
| Playwright Phase 2 | `npx playwright test e2e/phase2.spec.ts` | **2 passed** |
| Playwright Task 17 | `npx playwright test e2e/task17.spec.ts` | **6 passed** |
| Swagger / صلاحيات | `GET /swagger/v1/swagger.json` + مصفوفة الصلاحيات | 28/28 endpoint بترجع `401` بدون token |
| روابط الفيديو | YouTube oembed لكل رابط | **37/37 HTTP 200**، 0 fallback، 0 رابط بحث |

### جاهزية الإنتاج (فحص للقراءة فقط)

- `backend/migrations-sql/phase3_console.sql`: `GO = 0`، `SET XACT_ABORT ON;` مرة واحدة، `BEGIN TRANSACTION;` + `COMMIT;` (معاملة واحدة)، حماية idempotency، 9 جداول جديدة بس، `CASCADE = 3`، `NO ACTION = 10`.
- الـ migration المعتمد `20261222070159_Phase3WorkoutLibraryAndPlans` موجود، وأي اسم قديم غير معتمد **غير موجود في أي ملف في المستودع بما فيه الدوكس والـ SQL**.
- مفيش اسم قاعدة بيانات إنتاج أو host أو مستخدم أو كلمة سر حقيقية في دوكس المستودع؛ `git status` مفيهوش `appsettings.Production.json` ولا `.env` ولا `*.local.md` ولا `*.pubxml` ولا `phase*_prod.sql`، و`.gitignore` بيغطيهم.
- مفيش أي endpoint من الـ 28 متاح بدون token (اتجربت كلها على الـ API المحلي: 28/28 = `401`)، واختبارات `Phase3AuthorizationMatrixTests` + `Phase3IsolationTests` ناجحة ضمن الـ 146.

## مكتبة البداية: المراجعة والاستيراد

- 37 تمرين، 37 رابط `watch?v=` متحقّق عبر oembed (**0 روابط بحث بديلة**)، وبقالب PPL (3 أيام) + PPL (6 أيام A/B).
- جدول المراجعة الكامل (التمرين، الرابط، العنوان، القناة، متحقّق) وخطوات الاستيراد على الإنتاج في `docs/STARTER_LIBRARY.md`.
- **لازم المدرب يراجع تعليمات التمارين قبل ما يخصّص خطط للعملاء**، ويراجع الروابط ويتأكد إنها مناسبة لأسلوبه.

## المخاطر والملاحظات الصريحة

- **الإنتاج ما اتختبرش ولا اتلمس**: خطوات النشر بالترتيب الآمن في `docs/PRODUCTION_MIGRATIONS.md` (Backup + `SELECT INTO` → `phase3_console.sql` → فحوصات 4 migrations و9 جداول فاضية → تأكيد الباك إند القديم → قفل المحلي → نشر الباك إند → اختبارات → `git push` ونشر الفرونت إند → استيراد اختياري للمكتبة بقرار المدرب).
- تحذيرات NuGet (21 تحذير) لسه موجودة ومحتاجة قرار ترقية آمن منفصل.
- الـ main chunk بقى أصغر بس تحذير >500 kB لسه ظاهر بسبب chunk recharts الـ lazy (مش في المسار الأساسي).
- التوكنات لسه في `localStorage` (مقايضة موثّقة)، والـ rate limiter في الذاكرة بيتصفّر بإعادة تشغيل الـ API.
- الـ worktree dirty/uncommitted؛ ما اتعملش commit ولا push.

## خطوات الاختبار اليدوي المحلي بالضبط

1. شغّل الـ API المحلي في `Development` على `http://localhost:5180` والفرونت إند على `http://localhost:5173` مع `VITE_API_BASE_URL=http://localhost:5180`.
2. سجّل دخول بحساب المدرب المحلي → افتح **Coach → Workouts** → اضغط **«Starter library»** → راجع المعاينة (37 تمرين، 2 قالب، 37/37 رابط متحقّق) → اضغط **«Import»**. هتشوف `Created: 37` و`Created: 2`. لو ضغطت Import تاني هتشوف `Created: 0` وكل الحاجات `Skipped` (مفيش تكرار).
3. افتح أحد قالبي PPL في الـ Builder → تأكد إن الأيام والتمارين وروابط الفيديو ظاهرة، واضغط على رابط فيديو → بيتفتح في تبويب جديد (مش iframe).
4. جرّب في البuilder **«Can't find it? Create exercise»** (أنشئ تمرين برابط فيديو) وبعدين **«Edit video link»** على صف → هتشوف التحذير إن التعديل بيأثر على كل خطة وقالب؛ جرّب تدخل `javascript:alert(1)` → هتظهر رسالة خطأ من السيرفر جنب الإدخال.
5. خصّص الخطة لعميل اختباري بأيام الأسبوع وملاحظات خاصة بالمدرب، وبعدين سجّل دخول العميل على مقاس موبايل 390x844 → اختبار الدخول للـ `/coach/workouts` لازم يحوّلك لمنطقة العميل، وملاحظات المدرب ما تظهرش لا في الصفحة ولا في ردود الـ API.
6. ابدأ جلسة، سجّل مجموعات (الـ autosave بيظهر `Saved` بس للصفوف اللي فيها بيانات)، عدّل مجموعة، أكمل الجلسة، وافتح السجل ورسم التقدم.
7. بدّل اللغة لـ العربية وتأكد إن RTL شغال ومفيش تمرير أفقي ولا مفاتيح i18n غير مترجمة.
8. لو حبيت تعيد تشغيل الفحوصات الكاملة: الأوامر في `docs/TESTING_AND_QA.md` (16/16 Playwright + 146/146 unit + `validate:starter-pack`).
