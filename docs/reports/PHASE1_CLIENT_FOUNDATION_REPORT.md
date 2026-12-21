# تقرير Phase 1 Client Foundation

التاريخ: 20 ديسمبر 2026  
الحالة: **اتخلص التنفيذ والفحص المحلي**. كل التغييرات لسه **غير ملتزمة** (لا `commit` ولا `push`)، وما حصلش نشر ولا تغيير في إنتاج.

## 1. المطلوب كان إيه؟

- نضيف بيانات ملف شخصية للعميل تساعد المدرب: الطول، الهدف، تفاصيل الهدف، مستوى الخبرة، مكان التدريب، عدد أيام التدريب، ملاحظات صحية، واتساب، وجهة اتصال في الطوارئ.
- العميل يقدر يغيّر كلمة المرور بنفسه: يتحقق من القديمة، كلمة جديدة من 8 لـ 128 حرف، مفيش تكرار لنفس الكلمة، ويتم تسجيل خروج الجلسات التانية.
- المدرب يقدر يعمل `reset-password` للعميل: كلمة مؤقتة قوية، كل الجلسات تتلغي، والكلمة تظهر **مرة واحدة فقط**.
- تحويل رسالة التواصل إلى عميل يكون **تعبئة مسبقة فقط** للنموذج، مش إنشاء حساب أوتوماتيك.
- كل ده من غير تسجيل عام، من غير بوابة دفع، من غير بيانات أو صور وهمية، ومن غير قياسات جسم زي الوزن.
- اللغة الإنجليزية هي الافتراضية واتجاه الصفحة `LTR`، والعربية `RTL` ومفتاح الحفظ `shihab-language`.

## 2. اللي اتعمل فعليًا

### Backend
- هجرة واحدة بس، additive، اسمها:
  `20261220115711_Phase1ClientProfileAndPasswordPolicy`
- ملف SQL الناتج:
  `backend/migrations-sql/phase1.sql`
  وهو **Idempotent**: لو اتشغّل أكتر من مرة ما يكررش حاجة. وكل أوامره `ADD` فقط؛ مفيش `DROP` أو `DELETE` أو تعديل بيانات قديمة.
- الحقول الجديدة كلها `nullable`، والـ enums متخزّنة كنصوص في SQL ومتسلسلة كنصوص في JSON.
- أضفنا `User.MustChangePassword` بقيمة افتراضية `false`.
- Endpoints جديدة:
  - `GET /api/v1/client/profile`
  - `PUT /api/v1/client/profile`
  - `POST /api/v1/auth/change-password`
  - `POST /api/v1/coach/clients/{id}/reset-password`
- `AuthUserDto` بقى فيه `MustChangePassword`.
- حدود معدل (rate limits) لـ change-password و reset Password زي حدود الـ login تقريبًا.
- **ملاحظات المدرب `CoachNotes` للمدرب فقط**: ما دخلتش أي DTO أو endpoint خاص بالعميل، وما بتظهرش في واجهة العميل.
- العميل ما يقدرش يعدّل: `Email`، `Role`، `IsActive`، `CoachNotes`، `CreatedAt`.
- نسبة اكتمال الملف الشخصي في الداشبورد **ما اتغيرتش**؛ لسه على الخمسة حقول القديمة: الاسم، الإيميل، الهاتف، تاريخ الميلاد، والنوع.
- ما أضفناش أي وزن أو قياس جسم تاني.

### Frontend
- `/client/profile` بقى نموذج editable مقسّم لمجموعات، شكل متجاوب، و EN/AR مع `RTL`.
- `/change-password` صفحة مستقلة فيها تحقق من القدرة والتطابق وطول الكلمة.
- `MustChangePasswordGuard` بيحوّل أي مستخدم عنده `MustChangePassword=true` لصفحة `/change-password`، عدا الصفحة نفسها. والـ backend لسه هو الحاكم الأساسي في الصلاحيات.
- صفحات المدرب للعملاء بقت فيها النماذج المقسّمة، تحقق المدى والـ enums، ومعالجة تكرار الإيميل `409`.
- نافذة إعادة ضبط كلمة المرور فيها تأكيد، عرض الكلمة مرة واحدة، زر نسخ، ولينك واتساب **ما فيهوش كلمة المرور**.
- زر في صندوق الرسائل بيحوّل بيانات الرسالة للنموذج عبر query params؛ الاسم والإيميل والهاتف بيتعبّوا بس، ومفيش حساب اتعمل.
- مفيش إعادة تصميم لصفحات الموقع العام، ومفيش بيانات أو صور وهمية.

### القواعد اللي اتتبعت
- مدرب واحد بس، ما فيش تسجيل عام، ما فيش دفع، ما فيش fake data.
- EN افتراضي `LTR`، AR `RTL`، مفتاح `shihab-language` كما هو.
- ما حصلش تحديث حزم (package upgrades).
- ما اتفتحش، ما اتطبعش، وما اتنقلش `appsettings.Production.json`.
- ما اتغيرش إعداد إنتاج ولا connection string.
- ما حصلش `commit` أو `push`، وما اتعملش نشر.

## 3. الفحص اللي اتشغّل فعليًا

> الأوامر مكتوبة بالإنجليزي زي ما هي. الكلمات `PASS` معناها نجح، و `NOT RUN` معناها ما اتشغّلش.

| الفحص | الأمر | النتيجة | ملاحظة |
|---|---|---|---|
| TypeScript | `npm run typecheck` | PASS | مفيش أخطاء. |
| Lint | `npm run lint` | PASS | مفيش أخطاء. |
| Build للواجهة | `npm run build` | PASS | تحذير واحد قديم: حجم الـ chunk أكبر من 500 kB. |
| Build للـ backend | `dotnet build backend/ShihabShaaban.slnx -c Release --no-restore` | PASS | 0 errors؛ 8 تحذيرات كلها NuGet advisories قديمة. |
| اختبارات الـ backend | `dotnet test backend/ShihabShaaban.slnx -c Release --no-restore --no-build` | PASS | `Failed: 0, Passed: 36, Skipped: 0, Total: 36`. |
| توليد SQL | `dotnet ef migrations script --idempotent --project backend/src/ShihabShaaban.Infrastructure --startup-project backend/src/ShihabShaaban.API -o backend/migrations-sql/phase1.sql` | PASS | الملف اتولد واتراجع: guarded، idempotent، ADD-only، ومفيش أسرار جوه. |
| قاعدة LocalDB فاضية | تطبيق السكربت على `ShihabShaabanDb` جديد | PASS | نتائج الـ SELECT: `1 10 10 5 1`. |
| قاعدة فيها بيانات قديمة | تطبيق السكربت على DB فيه صفوف قبل الترقية | PASS | نتائج الـ SELECT: `1 1 1 1 1 5` والبيانات القديمة سليمة. |
| إعادة تشغيل السكربت | تشغيل نفس الملف تاني | PASS | نظيف، مفيش أعمدة أو قيود مكررة. |
| فحص E2E بالاسم بس | `npx playwright test e2e/phase1.spec.ts --list` | PASS | `Total: 2 tests in 1 file`. ده **مش** تشغيل للاختبارات. |

### اللي ما اتشغّلش ولازم يتقال بصراحة
- `e2e/phase1.spec.ts` **ما اتشغّلش** هنا، لأن:
  - `http://localhost:5180/api/v1/health` كان غير متاح.
  - المتغيرات `E2E_API_BASE_URL` و `E2E_COACH_EMAIL` و `E2E_COACH_PASSWORD` كانت غير موجودة.
- السبب ده مهم لأن الـ spec بيرفض أي API مش `localhost`/`127.0.0.1`؛ يعني **ما ينفعش يتوجّه للإنتاج أبدًا**.
- ما اتعملش اختبار تغيير/إعادة ضبط كلمات مرور لحسابات إنتاج حقيقية.
- ما اتعملش نشر، وما اتلمسش قاعدة بيانات الإنتاج.

## 4. خطوات المالك بالترتيب (click-by-click)

> الشرح المفصّل لكل خطوة موجود في `docs/PRODUCTION_MIGRATIONS.md`. اتبع الترتيب ده بالحرف: **القاعدة أولًا، وبعدين الـ backend**.

1. افتح **SQL Server Management Studio (SSMS)**.
2. في نافذة `Connect to Server` اكتب اسم السيرفر، واختار طريقة الدخول، واضغط **Connect**.
3. في `Object Explorer` افتح `Databases` واعثر على قاعدة بيانات الإنتاج.
4. بالماوس الأيمن على اسم القاعدة → **Tasks** → **Back Up...**.
5. اختار **Full**، واضغط **Add...**، واختار مسار آمن، واكتب اسم زي `ShihabShaaban_PrePhase1_YYYYMMDD.bak`، واضغط **OK** ثم **OK**.
6. انتظر رسالة **Backup completed successfully**، وبعدين انسخ ملف `.bak` لمكان تاني آمن.
7. في SSMS اضغط **File** → **Open** → **File...** واختار `backend/migrations-sql/phase1.sql`.
8. تأكد إن القائمة أعلى نافذة الاستعلام مختارة على **قاعدة بيانات الإنتاج** مش `master`.
9. اضغط **F5** أو زر **Execute** وانتظر **Command(s) completed successfully**. لو ظهرت أي أخطاء: **قف هنا** وما تنشرش.
10. افتح نافذة استعلام جديدة وشغّلSELECTs الموجودة في `docs/PRODUCTION_MIGRATIONS.md`، وتأكد إن كل الأرقام `1` وعدد القيود 5.
11. افتح لوحة **MonsterASP**، روح للتطبيق، واضغط **Stop**.
12. انسخ محتويات مجلد الـ publish الجديد فوق مجلد التطبيق.
13. **ما تفتحش ولا تعدّل ولا ترفع** `appsettings.Production.json`، وتأكد إن `Database:AutoMigrateOnStartup=false`.
14. ارجع لـ MonsterASP واضغط **Start** وانتظر دقيقة.
15. في المتصفح افتح `http://shihab-shaaban.flyasp.net/api/v1/health` و `http://shihab-shaaban.flyasp.net/api/v1/health/db` وتأكد إن الحالة `ok`.
16. سجّل الدخول بحساب المدرب، وجرّب صفحة العملاء وصندوق الرسائل، وبعدين سجّل بحساب عميل وجرّب `/client/profile`.
17. لو حصلت مشكلة: وقّف التطبيق، خد backup جديد، واستخدم `docs/PRODUCTION_MIGRATIONS.md` لخطوات الـ rollback، وارجع لمجلد الـ publish القديم.

## 4.1 QA fixes (post-manual QA)

### السبب الحقيقي لكل Bug (مُثبت)

1. **HTTP 400 لما الفورم يبعت حقول Phase 1 الجديدة (create client / PUT client profile)**
   - السبب الحقيقي: الـ MVC controllers كانت بتستخدم `JsonOptions` الافتراضية للـ MVC (`AddControllers().AddJsonOptions`) ومش نفس إعدادات minimal API. يعني مفيش `JsonStringEnumConverter(allowIntegerValues:false)` ومفيش تحويل `""` لقيمة null للأنواع nullable.
   - الدليل الحقيقي من API (قبل الإصلاح): 400 مع `The JSON value could not be converted to ... ExperienceLevel` / `TrainingLocation` ومسارات زي `$.experienceLevel` و `$.trainingLocation`، وكمان حالة `"request":["The request field is required."]` لما الـ binding فشل.
   - أثر جانبي: `DateOnly?`/الأرقام/الـ enums الاختيارية لما تتبعت `""` كانت بتكسر الـ binding بدل ما تتحول null.

2. **العميل الجديد ما بيتحولش لصفحة تغيير كلمة المرور (bypass)**
   - السبب الحقيقي: `ClientManagementService.CreateClientAsync` كان بيحفظ `MustChangePassword = false` للعميل الجديد (لكن reset-password كان مضبوط صح = true).
   - اللي كان شغال أصلاً: `mustChangePassword` موجود في login/refresh/me DTOs والـ frontend بيخزنه، و `MustChangePasswordGuard` بيمنع المسارات المحمية ما عدا `/change-password`. المشكلة كانت في قيمة الفلاج وقت إنشاء الحساب.

3. **مشكلة mapping لرقم WhatsApp (اكتشفت أثناء إثبات الإصلاح)**
   - السبب الحقيقي: الـ frontend بيبعت/يقرأ `whatsappNumber` (camelCase طبيعي) لكن اسم CLR هو `WhatsAppNumber` والـ .NET camel-case الافتراضي بيطلع `whatsAppNumber` (A كبيرة بعد whats) مش `whatsappNumber`.
   - الدليل الحقيقي: بعد الإصلاح الأول الـ API كان بيرجع `whatsAppNumber` في JSON؛ الـ Playwright QA1 سقط لأن `whatsappNumber` مش موجود.
   - الإصلاح: تثبيت الاسم بـ `[JsonPropertyName("whatsappNumber")]` على DTOs.

### الإصلاح

- `backend/src/ShihabShaaban.Application/Serialization/ApiJsonOptions.cs`: إعداد JSON مشترك (camelCase, case-insensitive, `EmptyStringToNullConverterFactory` للـ nullable value types فقط، string enums بدون أرقام).
- `backend/src/ShihabShaaban.Application/Serialization/EmptyStringToNullConverterFactory.cs`: `""`/whitespace => null للـ nullable value types فقط (لا يضعف validation).
- `backend/src/ShihabShaaban.API/Program.cs`: تطبيق نفس الإعدادات على MVC + minimal API.
- `backend/src/ShihabShaaban.API/Controllers/ValidationProblemFactory.cs` + controllers: أخطاء `ValidationProblemDetails.errors` بمفاتيح camelCase (field-level)، وduplicate email بيرجع `errors.email`.
- `backend/src/ShihabShaaban.Infrastructure/Services/ClientManagementService.cs`: create client يضبط `MustChangePassword=true`; validation بيرجع field errors.
- `backend/src/ShihabShaaban.Application/DTOs/Clients/ClientDtos.cs`: تثبيت `whatsappNumber` JSON name.
- Frontend: `src/lib/api/fieldErrors.ts` + صفحات coach create/edit + client profile لعرض أخطاء السيرفر على الحقل الصحيح؛ `ChangePasswordPage` فيها logout أثناء forced flow؛ مفاتيح i18n بسيطة.

### التحقق الحقيقي بعد الإصلاح

- `npm run typecheck` PASS
- `npm run lint` PASS
- `npm run build` PASS (تحذير chunk size موجود مسبقاً)
- `dotnet build backend/ShihabShaaban.slnx -c Release` PASS (0 errors، تحذيرات NuGet/CS0105 القائمة)
- `dotnet test backend/ShihabShaaban.slnx -c Release` PASS (39/39)
- HTTP حقيقي على LocalDB/localhost: all-field create = 201، create بـ empty strings للحقول الاختيارية = 201 (nulls)، invalid range = 400 مع `errors.HeightCm` و `errors.TrainingDaysPerWeek`، client login = 200 و `mustChangePassword=true`، change-password = 204، profile PUT = 200 (height 172.25 / MuscleGain / Intermediate / Both / 4)، me بعد التغيير = 200 و `mustChangePassword=false`.
- Playwright حقيقي: `e2e/phase1.spec.ts --workers=1` PASS 4/4 (بعد تعديل صغير في التيست نفسه كان بيلف refresh token بتاع جلسة المتصفح).

### SQL آمن لفحص/إصلاح صف LocalDB قديم (عميل اتعمل قبل الإصلاح)

> للتشخيص فقط على LocalDB المحلي. لا تشغله على production. لا تعمل تحديث جماعي لكل الصفوف.

فحص:
```sql
SELECT Email, Role, MustChangePassword
FROM dbo.Users
WHERE Role = N'Client' AND MustChangePassword = 0;
```

إصلاح سطر واحد لحساب اختبار معروف فقط (بدّل الإيميل) — يشتغل فقط لو الصف لسه 0:
```sql
UPDATE dbo.Users
SET MustChangePassword = 1, UpdatedAtUtc = SYSUTCDATETIME()
WHERE NormalizedEmail = UPPER(N'CLIENT@EXAMPLE.COM')
  AND Role = N'Client'
  AND MustChangePassword = 0;
```


## 5. الخلاصة

Phase 1 جاهز من ناحية الكود والاختبارات المحلية والـ SQL. اللي فاضل هو موافقتك على تنفيذ خطوات المالك في الإنتاج، وبعدها تشغيل الـ E2E المحلي في بيئة فيها backend شغّل والمتغيرات المطلوبة. لحد الآن كل حاجة **uncommitted**، ومفيش أي تغير في الإنتاج.
