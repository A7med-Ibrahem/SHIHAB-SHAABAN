# دليل نقل قاعدة بيانات الإنتاج — Phase 1

هذا الدليل مكتوب خطوة بخطوة بالعربية البسيطة. الهدف إنك تنفّذ ترقية `Phase 1 Client Foundation` بأمان.

## قواعد مهمة قبل البدء

1. **القاعدة أولًا، وبعدين نشر الـ backend.** ما تنشرش الكود الجديد قبل ما SQL يتنفّذ بنجاح.
2. ملف الـ SQL هو: `backend/migrations-sql/phase1.sql`.
3. الملف ده **Idempotent**: لو اتشغّل أكتر من مرة ما يكررش التغييرات.
4. التغييرات **ADD فقط**: عمود جديد + قيود تحقّق. ما فيهosh `DROP` أو `DELETE` أو `UPDATE` لبيانات العملاء.
5. **ما تفتحش ولا تنسخش** `backend/src/ShihabShaaban.API/appsettings.Production.json`.
6. **ما تشغّلش** أوامر `dotnet ef database update` على الإنتاج. الإنتاج يستخدم SQL Script فقط.
7. `Database:AutoMigrateOnStartup=false` في الإنتاج، يعني الـ backend ما يعملش ترقية تلقائيًا.

---

## الجزء 1: خذ نسخة احتياطية (Backup)

1. افتح **SQL Server Management Studio (SSMS)**.
2. في نافذة **Connect to Server**:
   - في `Server name` اكتب اسم سيرفر قاعدة بيانات الإنتاج (غالبًا على `the production database host panel`).
   - اختار **Windows Authentication** أو **SQL Server Authentication** زي ما عندك.
   - اضغط **Connect**.
3. في الشريط الجانبي **Object Explorer**، افتح `Databases`.
4. اعثر على قاعدة البيانات المستخدمة من الإنتاج (نفس اسم قاعدة البيانات في إعدادات الـ backend).
5. بالماوس الأيمن على اسم قاعدة البيانات → **Tasks** → **Back Up...**.
6. في نافذة **Back Up Database**:
   - تأكد إن `Database` هو نفسه اسم قاعدة الإنتاج.
   - في `Backup type` اختار **Full**.
   - في `Backup component` اختار **Database**.
   - في جزء `Destination`، لو فيه مسار قديم، احذفه أو اختار **Remove**.
   - اضغط **Add...**.
   - في `Backup file` اضغط **...** واختار مكان آمن على السيرفر، مثل مجلد backups.
   - اكتب اسم واضح مثل: `PrePhase1_YYYYMMDD.bak`.
   - اضغط **OK** ثم **OK**.
7. انتظر لحد ما تظهر رسالة: **Backup completed successfully**.
8. اضغط **OK**.
9. انسخ ملف `.bak` إلى مكان تاني آمن (قرص خارجي أو تخزين منفصل). **ما تفتحش الملف ولا تعدّله.**

---

## الجزء 2: شغّل SQL

1. في SSMS، اضغط **File** → **Open** → **File...**.
2. اختر الملف: `backend/migrations-sql/phase1.sql` من مجلد المشروع.
3. قبل ما تشغّل، تأكد إن القائمة المنسدلة أعلى نافذة الاستعلام مختارة عليها **قاعدة بيانات الإنتاج** (مش `master`، ومش أي قاعدة تجريبية).
4. اضغط **F5** أو زر **Execute**.
5. انتظر لحد ما ينتهي. المفروض يظهر **Command(s) completed successfully**.
6. لو ظهرت رسالة عن أخطاء: **قف هنا**. لا تنشر الـ backend. راجع رسالة الخطأ واتصل بالمطوّر.

> لو شغّلت الملف قبل كده، هيظهر **Command(s) completed successfully** كمان لأن الملف لا يتكرر.

---

## الجزء 3: افحص النتيجة بـ SELECT

افتح نافذة استعلام جديدة في SSMS على نفس قاعدة البيانات، وشغّل الاستعلامات دي واحدة واحدة.

### 3.1 تأكد إن الترقية مسجّلة

```sql
SELECT MigrationId, ProductVersion
FROM __EFMigrationsHistory
WHERE MigrationId = N'20261220115711_Phase1ClientProfileAndPasswordPolicy';
```

**المطلوب:** صف واحد يظهر.

### 3.2 تأكد إن الأعمدة الجديدة موجودة

```sql
SELECT
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.Users') AND name = 'MustChangePassword') AS Users_MustChangePassword,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'EmergencyContactName') AS EmergencyContactName,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'EmergencyContactPhone') AS EmergencyContactPhone,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'ExperienceLevel') AS ExperienceLevel,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'GoalDetails') AS GoalDetails,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'HealthNotes') AS HealthNotes,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'HeightCm') AS HeightCm,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'PrimaryGoal') AS PrimaryGoal,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'TrainingDaysPerWeek') AS TrainingDaysPerWeek,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'TrainingLocation') AS TrainingLocation,
  (SELECT COUNT(*) FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.ClientProfiles') AND name = 'WhatsAppNumber') AS WhatsAppNumber;
```

**المطلوب:** كل الأرقام `1`. لو أي رقم `0`، الترقية ما اكملتش.

### 3.3 تأكد إن قيود التحقّق موجودة

```sql
SELECT name
FROM sys.check_constraints
WHERE parent_object_id = OBJECT_ID(N'dbo.ClientProfiles')
  AND name LIKE 'CK_ClientProfiles_%'
ORDER BY name;
```

**المطلوب:** 5 صفوف:

- `CK_ClientProfiles_ExperienceLevel`
- `CK_ClientProfiles_HeightCm`
- `CK_ClientProfiles_PrimaryGoal`
- `CK_ClientProfiles_TrainingDaysPerWeek`
- `CK_ClientProfiles_TrainingLocation`

### 3.4 تأكد إن البيانات القديمة سليمة

```sql
SELECT
  (SELECT COUNT(*) FROM dbo.Users) AS UsersCount,
  (SELECT COUNT(*) FROM dbo.ClientProfiles) AS ClientProfilesCount,
  (SELECT COUNT(*) FROM dbo.ContactMessages) AS ContactMessagesCount,
  (SELECT COUNT(*) FROM dbo.Users WHERE MustChangePassword IS NULL) AS BadNullFlags;
```

**المطلوب:** `BadNullFlags = 0`. الأعداد التانية قارنها بالأعداد اللي سجّلتها قبل الترقية؛ المفروض ما تتغيرش.

### 3.5 تأكد إن الأعمدة الجديدة فاضية للعملاء القدامى

```sql
SELECT TOP (5)
  HeightCm,
  PrimaryGoal,
  ExperienceLevel,
  TrainingLocation,
  TrainingDaysPerWeek
FROM dbo.ClientProfiles;
```

**المطلوب:** العمود الجديد ممكن يكون `NULL`. ده طبيعي جدًا. العميل يقدر يملاه بعد كده من صفحة الملف الشخصي.

---

## الجزء 4: انشر الـ backend (بعد SQL فقط)

1. افتح لوحة **MonsterASP**.
2. روح للموقع/التطبيق الخاص بـ `<production-api-host>`.
3. اضغط **Stop** عشان توقف التطبيق القديم.
4. افتح مجلد الـ publish الجديد (أو الملف اللي جه من المطوّر).
5. انسخ محتويات مجلد الـ publish كله إلى مجلد التطبيق على IIS/MonsterASP.
6. **ما تلمسش** `appsettings.Production.json`. ما تفتحش الملف، ما تكتبش فيه، وما ترفعش نسخة منه.
7. تأكد إن إعداد `Database:AutoMigrateOnStartup` لسه `false`.
8. ارجع للوحة MonsterASP واضغط **Start**.
9. انتظر دقيقة تقريبًا لحد ما التطبيق يفتح.

> لو حصل خطأ بعد النشر، وقّف التطبيق ورجّع النسخة القديمة من الـ publish. لا ترجّع قاعدة البيانات إلا بعد ما تتأكد إن المشكلة من القاعدة.

---

## الجزء 5: افحص بعد النشر

1. افتح المتصفح واكتب:

   `http://<production-api-host>/api/v1/health`

   **المطلوب:** يظهرJSON فيه `"status": "ok"`.

2. افتح كمان:

   `http://<production-api-host>/api/v1/health/db`

   **المطلوب:** يظهر `"status": "ok"` و `"database": "connected"`.

3. افتح موقع الواجهة: `https://shihab-shaaban.vercel.app` (أوDomain الحالي).
4. سجّل الدخول بحساب المدرب.
5. افتح **صندوق الرسائل**، جرّب تفتح رسالة، وجرّب زر **إنشاء عميل من هذه الرسالة**. المفروض ينقلك لصفحة العملاء والنموذج معبّأ بالاسم والبريد والهاتف. **ما تضغطش Create client** إلا لو عايز تنشئ حساب فعلي.
6. افتح **جميع العملاء**، اختار عميل، وجرّب تعديل بياناته وحفظها.
7. سجّل الدخول بحساب عميل، افتح **ملفي الشخصي**، وجرّب تحفظ بياناتك.
8. لو حساب العميل عنده كلمة مرور مؤقتة من المدرب، المفروض يتحوّل فورًا لصفحة **تغيير كلمة المرور** قبل أي صفحة تانية.

> **مهم:** ما تختبرش تغيير/إعادة ضبط كلمة مرور حساب حقيقي في الإنتاج إلا بموافقة صاحبه. للاختبار الكامل استخدم قاعدة LocalDB والـ E2E المحلي.

---

## الجزء 6: الرجوع للوراء (Rollback)

الرجوع الآمن هو: **استعادة نسخة الـ backup + إعادة نشر الـ backend القديم**.

1. قف التطبيق من لوحة MonsterASP.
2. خد **نسخة احتياطية جديدة الآن** بنفس خطوات الجزء 1. ده بيحفظ أي بيانات دخلت بعد الترقية. سمّيها مثل: `PreRollback_YYYYMMDD.bak`.
3. في SSMS، بالماوس الأيمن على قاعدة البيانات → **Tasks** → **Restore** → **Database...**.
4. في `Source` اختار **Device** واضغط **...**.
5. اضغط **Add** واختار ملف `PrePhase1_YYYYMMDD.bak`.
6. اضغط **OK**.
7. في `Destination`، تأكد إن اسم قاعدة البيانات هو نفسه قاعدة الإنتاج.
8. في `Options` (على الشمال)، اختار **Overwrite the existing database (WITH REPLACE)**.
9. اضغط **OK** وانتظر رسالة **Restore completed successfully**.
10. ارجع لمجلد الـ publish القديم (النسخة اللي قبل Phase 1) وانسخه فوق مجلد التطبيق.
11. **ما تلمسش** `appsettings.Production.json`.
12. من MonsterASP اضغط **Start**.
13. كرّر فحص الجزء 5: `/api/v1/health`، `/api/v1/health/db`، تسجيل الدخول، وصفحة العملاء.

> بعد الـ rollback، أي بيانات دخلت بعد الـ backup الأصلي هتكون راحت. عشان كده خطوة 2 إلزامية.

---

## ملخص سريع للمطوّر

```powershell
dotnet ef migrations script --idempotent --project backend/src/ShihabShaaban.Infrastructure --startup-project backend/src/ShihabShaaban.API -o backend/migrations-sql/phase1.sql
```

الملف الناتج:

`backend/migrations-sql/phase1.sql`

الهجرة:

`20261220115711_Phase1ClientProfileAndPasswordPolicy`

ما فيش أوامر `dotnet ef database update` للإنتاج. ما فيش تغيير في إعدادات الإنتاج. ما فيش رفع لأي secret.

---

## Phase 2: الاشتراكات والمدفوعات اليدوية (SQL جاهز للـ console)

### الـ migration
- `20261221080410_Phase2SubscriptionsAndPayments`

### ملفات SQL
- `backend/migrations-sql/phase2.sql` (EF idempotent للمرحلة الثانية فقط)
- `backend/migrations-sql/phase2_console.sql` (Console/SSMS: مفيهوش `GO`، بيبدأ بـ `SET XACT_ABORT ON;`، معاملة واحدة، وحماية idempotency)

### اللي بيعمله السكربت
- Additive فقط: 3 جداول جديدة (`SubscriptionPlans`, `Subscriptions`, `Payments`) + فهارس وقيود + صف في `__EFMigrationsHistory`.
- ما بيعدّلش ولا بيحذف بيانات العملاء الحالية.
- مفيش أي ربط ببوابة دفع؛ التسجيل يدوي بس بالجنيه المصري.

### خطوات النشر على الإنتاج
1. **Backup كامل أولًا**: Full Backup من قاعدة الإنتاج وسمّيه `PrePhase2_YYYYMMDD.bak`، وخد نسخة منه في مكان آمن.
2. **تأكد إن Phase 1 مطبّقة**:
   - `SELECT MigrationId FROM dbo.__EFMigrationsHistory ORDER BY MigrationId;`
   - المطلوب وجود `20261220115711_Phase1ClientProfileAndPasswordPolicy`.
3. **خد نسخةside backup لجداول المستخدمين** (احتياطي إضافي):
   - `SELECT * INTO dbo.Users_backup_20261221 FROM dbo.Users;`
   - `SELECT * INTO dbo.ClientProfiles_backup_20261221 FROM dbo.ClientProfiles;`
   - `SELECT COUNT(*) AS UsersCount FROM dbo.Users;` وقارنها بـ `SELECT COUNT(*) AS UsersBackupCount FROM dbo.Users_backup_20261221;`
   - `SELECT COUNT(*) AS ProfilesCount FROM dbo.ClientProfiles;` وقارنها بـ `SELECT COUNT(*) AS ProfilesBackupCount FROM dbo.ClientProfiles_backup_20261221;`
4. **شغّل SQL**: افتح `backend/migrations-sql/phase2_console.sql` في SSMS/Console على قاعدة الإنتاج وشغّله. لو اتشغّل أكتر من مرة ما يكررش التغييرات.
5. **افحص النتيجة**:
   - `SELECT MigrationId FROM dbo.__EFMigrationsHistory WHERE MigrationId = '20261221080410_Phase2SubscriptionsAndPayments';` (صف واحد)
   - `SELECT name FROM sys.tables WHERE name IN ('SubscriptionPlans','Subscriptions','Payments') ORDER BY name;` (3 جداول)
   - `SELECT COUNT(*) FROM dbo.Users;` و`SELECT COUNT(*) FROM dbo.ClientProfiles;` (نفس الأعداد قبل الترقية)
6. **انشر الباك إند**: Stop التطبيق من MonsterASP → انشر Publish الجديد (**ما تلمسش** `appsettings.Production.json`) → تأكد `Database:AutoMigrateOnStartup=false` → Start.
7. **Smoke test**: `/api/v1/health`، `/api/v1/health/db`، Login مدرب/عميل، نموذج التواصل، والتأكد إن endpoint الاشتراكات ما تفتحش بدون login.
8. **انشر الفرونت إند آخر حاجة** بعد نجاح فحوصات الباك إند.

### ترتيب النشر
1. SQL أولًا، 2. Backend، 3. Frontend.

### الرجوع للوراء (Rollback)
- وقّف التطبيق، خد Full Backup جديد، استعد نسخة `PrePhase2_YYYYMMDD.bak`، أعد نشر Publish القديم، ثم افحص health/login/contact. ما ترجّعش بيانات العملاء من الـ side backup إلا بعد تأكيد سبب المشكلة.

### ملاحظة
- ما تعملش سكربت إنتاج مخصّص (زي `phase2_prod.sql`) ولا ترفعه؛ أي ملف يحمل أسماء أو إعدادات إنتاج يفضل git-ignored وممنوع الـ commit.


---

## Phase 3: مكتبة التمارين والقوالب وخطط العملاء والجلسات (2026-12-22)

### الـ migration
- `20261222070159_Phase3WorkoutLibraryAndPlans` (الاسم المعتمد الوحيد للنشر، additive فوق Phase 1 وPhase 2)

### ملفات SQL
- `backend/migrations-sql/phase3.sql` (EF idempotent للمرحلة الثالثة فقط)
- `backend/migrations-sql/phase3_console.sql` (Console/SSMS: مفيهوش `GO`، بيبدأ بـ `SET XACT_ABORT ON;`، معاملة واحدة، وحماية idempotency)

### اللي بيعمله السكربت
- Additive فقط: 9 جداول جديدة (`Exercises`, `WorkoutTemplates`, `WorkoutTemplateDays`, `WorkoutTemplateDayExercises`, `ClientWorkoutPlans`, `ClientWorkoutDays`, `ClientWorkoutDayExercises`, `WorkoutSessions`, `WorkoutSetLogs`) + عمودا `IsRemoved`/`RemovedAtUtc` على جدولي أيام الخطة وتمارينها + فهارس وقيود + صف في `__EFMigrationsHistory`.
- ما بيضيفش أي تمارين أو قوالب أو خطط افتراضية؛ الجداول الجديدة فاضية بعد الترقية.
- حماية تاريخ التدريب: `ON DELETE CASCADE = 3` فقط (أبناء القالب + `WorkoutSetLogs -> WorkoutSessions`)، وكل الـ FK التانية `NO ACTION`؛ صفوف الأيام/التمارين اللي ليها تاريخ بتتشال ناعمًا (`IsRemoved`) بدل الحذف.
- كل الـ 28 endpoint داخلية ومحمية بـ `CoachOnly` أو `ClientOnly`؛ مفيش أي endpoint عام يعرض بيانات التدريب.
- **ما تفتحش ولا تقرأ ولا تنسخ** `appsettings.Production.json`.

### خطوات النشر على الإنتاج (بالترتيب الآمن: قاعدة البيانات → الباك إند → الفرونت إند)

1. **Backup كامل + نسخة صغيرة SELECT INTO أولًا**:
   - Full Backup من قاعدة الإنتاج وسمّيه `PrePhase3_YYYYMMDD.bak`، وخد نسخة في مكان آمن.
   - نسخةside backup سريعة لجداول المستخدمين والملفات الشخصية (موصى بيها):
     - `SELECT * INTO dbo.Users_backup_20261222 FROM dbo.Users;`
     - `SELECT * INTO dbo.ClientProfiles_backup_20261222 FROM dbo.ClientProfiles;`
   - **فحص العدد** (لازم الأعداد تتطابق قبل أي حاجة تانية):
     - `SELECT COUNT(*) AS UsersCount FROM dbo.Users;` وقارن بـ `SELECT COUNT(*) AS UsersBackupCount FROM dbo.Users_backup_20261222;`
     - `SELECT COUNT(*) AS ProfilesCount FROM dbo.ClientProfiles;` وقارن بـ `SELECT COUNT(*) AS ProfilesBackupCount FROM dbo.ClientProfiles_backup_20261222;`
2. **تأكد إن Phase 1 وPhase 2 مطبّقتين**:
   - `SELECT MigrationId FROM dbo.__EFMigrationsHistory ORDER BY MigrationId;`
   - المطلوب وجود `20261220115711_Phase1ClientProfileAndPasswordPolicy` و`20261221080410_Phase2SubscriptionsAndPayments`.
3. **شغّل `phase3_console.sql` مرة واحدة بس** في web SQL console / SSMS على قاعدة الإنتاج: افتح `backend/migrations-sql/phase3_console.sql` وشغّله. السكربت `GO=0` و`SET XACT_ABORT ON;` ومعاملة واحدة وحماية idempotency؛ لو اتعاد التشغيل ما يكررش التغييرات.
4. **فحوصات SELECT للتأكد (4 migrations و9 جداول جديدة فاضية)**:
   - `SELECT MigrationId FROM dbo.__EFMigrationsHistory ORDER BY MigrationId;` (4 صفوف، آخرهم `20261222070159_Phase3WorkoutLibraryAndPlans`)
   - `SELECT name FROM sys.tables WHERE name IN ('Exercises','WorkoutTemplates','WorkoutTemplateDays','WorkoutTemplateDayExercises','ClientWorkoutPlans','ClientWorkoutDays','ClientWorkoutDayExercises','WorkoutSessions','WorkoutSetLogs') ORDER BY name;` (9 جداول)
   - `SELECT COUNT(*) FROM dbo.Exercises;`, `SELECT COUNT(*) FROM dbo.WorkoutTemplates;`, `SELECT COUNT(*) FROM dbo.ClientWorkoutPlans;`, `SELECT COUNT(*) FROM dbo.WorkoutSessions;`, `SELECT COUNT(*) FROM dbo.WorkoutSetLogs;` (المطلوب `0` بعد الترقية مباشرة: مفيش أي بيانات افتراضية)
   - `SELECT COUNT(*) FROM dbo.Users;` و`SELECT COUNT(*) FROM dbo.ClientProfiles;` (نفس الأعداد قبل الترقية)
5. **تأكد إن الباك إند القديم (اللي شغّل دلوقتي) لسه شغال**: `/api/v1/health`، `/api/v1/health/db`، Login مدرب/عميل، ونموذج التواصل. لو حصلت أي مشكلة هنا، وقّف وارجع للوراء قبل أي نشر كود.
6. **اقفل الباك إند المحلي** (لو مفتوح) عشان ما يحصلش خلط بين النسخ المحلية والإنتاجية.
7. **انشر الباك إند الجديد**: Stop التطبيق من MonsterASP → انشر Publish الجديد (**ما تفتحش ولا تقرأ ولا تلمس** `appsettings.Production.json`) → تأكد `Database:AutoMigrateOnStartup=false` → Start.
8. **اختبر الباك إند بعد النشر**: `/api/v1/health`، `/api/v1/health/db`، Login مدرب/عميل، نموذج التواصل، وتأكد إن مثال على endpoint المرحلة الثالثة (مثل `GET /api/v1/coach/exercises` أو `GET /api/v1/client/workout/plan`) بيرجع `401` من غير token، و`403` لدور غلط، و`200`/`201` للدور الصح.
9. **وبعدها بس اعمل `git push` للفرونت إند وانشره آخر حاجة**: وتأكد إن EN/AR وRTL وكل الصفحات العامة شغالة زي ما هي، وإن مفيش أي صفحة تمارين عامة.
10. **اختياري بعد نجاح كل حاجة**: سجّل دخول المدرب → Coach → Workouts → «Starter library» → راجع المعاينة → Import (بعد مراجعة تعليمات التمارين). مفيش أي استيراد تلقائي؛ التفاصيل في `docs/STARTER_LIBRARY.md`.

### ترتيب النشر
1. SQL أولًا، 2. تأكيد الباك إند القديم + قفل المحلي + نشر الباك إند الجديد، 3. `git push` ونشر الفرونت إند آخر حاجة.

### الرجوع للوراء (Rollback)
- وقّف التطبيق، خد Full Backup جديد، استعد نسخة `PrePhase3_YYYYMMDD.bak`، أعد نشر Publish القديم، ثم افحص health/login/contact. ما ترجّعش بيانات العملاء من الـ side backup إلا بعد تأكيد سبب المشكلة.

### ملاحظة
- المرحلة الثالثة والمكتبة اتختبرت محليًا بس (146/146 اختبار باك إند، 28/28 endpoint محميين، 16/16 Playwright، 37/37 رابط فيديو متحقّق). الإنتاج ما اتختبرش ولا اتلمس. التفاصيل في `docs/reports/PHASE3_WORKOUTS_REPORT.md` و`docs/STARTER_LIBRARY.md`.
