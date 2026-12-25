# مكتبة البداية (Starter Library): 37 تمرين + قوالب PPL + روابط فيديو

تاريخ التوثيق: 24 ديسمبر 2026

## المحتوى

ملف البيانات: `src/features/workouts/starterPack/ppl.json` (UTF-8 بدون BOM، محتوى تدريبي حقيقي مش بيانات وهمية).

- **37 تمرين** بأسماء مضبوطة، مجموعة عضلية من enum `MuscleGroup`، ومعدات، وتعليمات قصيرة آمنة بالإنجليزي + نفسها بالعربي البسيط، وكل تعليمات تبدأ بـ `Starter content: reviewed by the coach before use`.
- **قالبان جاهزان**:
  1. `PPL - 3 Days (Push / Pull / Legs)` — 3 أيام (Push, Pull, Legs).
  2. `PPL - 6 Days (A/B)` — 6 أيام (Push A, Pull A, Legs A, Push B, Pull B, Legs B).
- **37 رابط فيديو حقيقي** بصيغة `https://www.youtube.com/watch?v=ID`، وكلهم اتتحقّقوا عبر `https://www.youtube.com/oembed?format=json&url=...` ورجّعوا `HTTP 200` مع عنوان حقيقي: **37 verified / 0 روابط بحث بديلة (fallback) / 0 روابط غير متحقّق منها**.
- مفيش أي iframe أو إيمبد، ولا تحميل فيديو؛ الروابط بتتفتح بس في تبويب خارجي (`target="_blank" rel="noopener noreferrer"`).

## قواعد الأمان والصدق

- **مفيش استيراد تلقائي أبدًا**: لا في seeder، لا في migration، لا عند تشغيل التطبيق، لا في الاختبارات. المحتوى بيتضاف بس لما المدرب يضغط «Starter library» → «Import» بنفسه، وكل صف بيمرّ على الـ API الحالي للمدرب (`POST /api/v1/coach/exercises` و`POST /api/v1/coach/workout-templates`) بنفس التحقق المعتاد.
- الاستيراد **idempotent وغير تدميري**: أي تمرين اسمه موجود (حتى لو مؤرشف) بيتتخطّى ويُعرض كـ «exists (archived)» من غير ما يتفعّل تاني؛ أي قالب اسمه موجود بيتتخطّى؛ مفيش أي تعديل أو استبدال لحاجة المدرب الحالية.
- **لازم المدرب يراجع تعليمات كل تمرين قبل ما يassign خطة لأي عميل**؛ المحتوى ده نقطة بداية محترمة ومش خطة طبية أو تخصيص فردي.

## جدول مراجعة الروابط (37/37 متحقّق)

| # | التمرين | المجموعة | رابط الفيديو | العنوان اللي رجع من YouTube | القناة | متحقّق |
|---|---|---|---|---|---|---|
| 1 | Barbell Bench Press | Chest | https://www.youtube.com/watch?v=4Y2ZdHCOXok | How to PROPERLY Bench Press for Growth (5 Easy Steps) | Jeremy Ethier | Yes |
| 2 | Incline Dumbbell Press | Chest | https://www.youtube.com/watch?v=8iPEnn-ltC8 | How To: Dumbbell Incline Chest Press | ScottHermanFitness | Yes |
| 3 | Dumbbell Bench Press | Chest | https://www.youtube.com/watch?v=t1iaVBMItPo | Dumbbell Bench Press - Perfect Form Video Tutorial | Fit Father Project - Fitness For Busy Fathers | Yes |
| 4 | Machine Chest Press | Chest | https://www.youtube.com/watch?v=P8Hx90LdGH4 | How to Use the Chest Press Machine (Proper Form) | Colossus Fitness | Yes |
| 5 | Cable Fly | Chest | https://www.youtube.com/watch?v=Iwe6AmxVf7o | How To: High Cable Chest Fly | ScottHermanFitness | Yes |
| 6 | Chest Dips | Chest | https://www.youtube.com/watch?v=2z8JmcrW-As | The Perfect Dip  - Do it right | Calisthenicmovement | Yes |
| 7 | Seated Dumbbell Shoulder Press | Shoulders | https://www.youtube.com/watch?v=qEwKCR5JCog | How To: Dumbbell Shoulder Press | ScottHermanFitness | Yes |
| 8 | Barbell Overhead Press | Shoulders | https://www.youtube.com/watch?v=2yjwXTZQDDI | How To: Standing Straight-Bar Military / Overhead Press | ScottHermanFitness | Yes |
| 9 | Dumbbell Lateral Raise | Shoulders | https://www.youtube.com/watch?v=3VcKaXpzqRo | How To: Dumbbell Side Lateral Raise | ScottHermanFitness | Yes |
| 10 | Cable Lateral Raise | Shoulders | https://www.youtube.com/watch?v=-CAGLnWUkWA | How to Do Cable Lateral Raises (Start to Finish Guide) | Jacob Garcia | Yes |
| 11 | Triceps Rope Pushdown | Triceps | https://www.youtube.com/watch?v=vB5OHsJ3EME | How To: Rope Push-Down | ScottHermanFitness | Yes |
| 12 | Overhead Triceps Extension | Triceps | https://www.youtube.com/watch?v=_gsUck-7M74 | How to Do a Dumbbell Tricep Extension / Arm Workout | Howcast | Yes |
| 13 | Skull Crusher | Triceps | https://www.youtube.com/watch?v=d_KZxkY_0cM | How To: Skull Crushers | ScottHermanFitness | Yes |
| 14 | Pull-Up | Back | https://www.youtube.com/watch?v=XB_7En-zf_M | How to do a Perfect Pullup | FitnessFAQs | Yes |
| 15 | Lat Pulldown | Back | https://www.youtube.com/watch?v=AOpi-p0cJkc | Beginner's Guide: Lat Pulldown | SilverSneakers | Yes |
| 16 | Barbell Row | Back | https://www.youtube.com/watch?v=9efgcAjQe7E | How To: Barbell Bent-Over Row | ScottHermanFitness | Yes |
| 17 | Seated Cable Row | Back | https://www.youtube.com/watch?v=xQNrFHEMhI4 | Seated Cable Row / Exercise Guide | Bodybuilding.com | Yes |
| 18 | One-Arm Dumbbell Row | Back | https://www.youtube.com/watch?v=roCP6wCXPqo | How to Perfect Your Dumbbell Row / Form Check / Men's Health | Men's Health | Yes |
| 19 | Straight-Arm Pulldown | Back | https://www.youtube.com/watch?v=WDOV2PDpkiU | How To Straight Arm Pulldown Properly (Actually Feel Your Lats!) | Colossus Fitness | Yes |
| 20 | Conventional Deadlift | Back | https://www.youtube.com/watch?v=XxWcirHIwVo | How to PROPERLY Deadlift for Growth (5 Easy Steps) | Jeremy Ethier | Yes |
| 21 | Face Pull | Shoulders | https://www.youtube.com/watch?v=3pToT5_DUiY | How To Properly Perform Face Pulls For Rear Delts / Fix Your Form | Colossus Fitness | Yes |
| 22 | Reverse Pec Deck | Shoulders | https://www.youtube.com/watch?v=dC7jhEk-29A | How to PROPERLY Reverse Pec Deck Fly (DO THIS) | Colossus Fitness | Yes |
| 23 | Barbell Curl | Biceps | https://www.youtube.com/watch?v=kwG2ipFRgfo | How to Do a Barbell Curl / Arm Workout | Howcast | Yes |
| 24 | Hammer Curl | Biceps | https://www.youtube.com/watch?v=zC3nLlEvin4 | How To: Dumbbell Hammer Curl | ScottHermanFitness | Yes |
| 25 | Incline Dumbbell Curl | Biceps | https://www.youtube.com/watch?v=soxrZlIl35U | How To: Seated Incline Dumbbell Bicep Curl | ScottHermanFitness | Yes |
| 26 | Barbell Back Squat | Quadriceps | https://www.youtube.com/watch?v=gcNh17Ckjgg | How to PROPERLY Squat for Growth (4 Easy Steps) | Jeremy Ethier | Yes |
| 27 | Leg Press | Quadriceps | https://www.youtube.com/watch?v=K5n2vg3oZa4 | How to PROPERLY Leg Press (FIX YOUR FORM NOW) | Colossus Fitness | Yes |
| 28 | Leg Extension | Quadriceps | https://www.youtube.com/watch?v=ljO4jkwv8wQ | How To Do Leg Extensions With Perfect Technique (Grow Every Quad Head) | Jeff Nippard | Yes |
| 29 | Bulgarian Split Squat | Quadriceps | https://www.youtube.com/watch?v=SkNsa3eBwLA | How to do the BULGARIAN SPLIT SQUAT! / 2 Minute Tutorial | Max Euceda | Yes |
| 30 | Romanian Deadlift | Hamstrings | https://www.youtube.com/watch?v=_oyxCn2iSjU | HOW TO DO ROMANIAN DEADLIFTS (RDLs): Build Beefy Hamstrings With Perfect Technique | Jeff Nippard | Yes |
| 31 | Lying Leg Curl | Hamstrings | https://www.youtube.com/watch?v=vl5nUdE9mWM | How to Lying Leg Curl / Proper Technique, Set Up, & Mistakes | Physique Development | Yes |
| 32 | Seated Leg Curl | Hamstrings | https://www.youtube.com/watch?v=Wy1SwoY2aaQ | How to PROPERLY Seated Hamstring Curl (FIX THIS NOW) | Colossus Fitness | Yes |
| 33 | Hip Thrust | Glutes | https://www.youtube.com/watch?v=LM8XHLYJoYs | Proper Hip Thrust Form | Bret Contreras Glute Guy | Yes |
| 34 | Standing Calf Raise | Calves | https://www.youtube.com/watch?v=SVtg-1loH4c | How to PROPERLY Standing Calf Raise / Tips & Common Mistakes | Colossus Fitness | Yes |
| 35 | Seated Calf Raise | Calves | https://www.youtube.com/watch?v=6O5hh1rBtx8 | How to PROPERLY Calf Raise (SEATED CALF RAISE TIPS) | Colossus Fitness | Yes |
| 36 | Hanging Leg Raise | Core | https://www.youtube.com/watch?v=Pr1ieGZ5atk | Hanging Leg Raise / HOW-TO | ATHLEAN-X™ | Yes |
| 37 | Cable Crunch | Core | https://www.youtube.com/watch?v=AV5PmZJIrrw | How to PROPERLY Cable Crunch to Shape Your Abs (How to Kneeling Cable Abdominal Crunch) | Colossus Fitness | Yes |

### التمارين اللي بتستخدم رابط بحث بديل (fallback)

**مفيش ولا تمرين.** الـ 37 رابط كلهم `verified: true` واتأكدوا بـ YouTube oembed. لو رابط اتغير مستقبلًا، حدّثه من مكتبة التمارين أو من البuilder (الطريقة تحت)، وخلي `videoSource.verified` مضبوط حسب الحالة الجديدة في `ppl.json` لو هتعيد توليد الحزمة.

## التحقق من الحزمة

```powershell
npm run validate:starter-pack
```

النتيجة الحقيقية: `PASS: 37 exercises, 2 templates, 37 verified watch links, 0 search links`. السكربت `scripts/validate-starter-pack.mjs` بيفحص تفرد الأسماء، صحة `muscleGroup`، وجود تعليمات عربي وإنجليزي بلا mojibake، صحة روابط HTTPS، تطابق `verified=true` مع رابط `watch?v=`， وجود كل الأسماء المرجعية في القوالب، وكل النطاقات الرقمية (sets 1-20, reps 1-200, rest 0-900, RPE 1-10).

## إزاي المدرب يغيّر رابط فيديو

1. **من مكتبة التمارين** (`/coach/workouts` → تبويب Exercise Library): ابحث عن التمرين → «Edit video link» أو تعديل التمرين → حط رابط `http/https` صحيح → Save.
2. **من البuilder** (`/coach/workouts/builder`): على أي صف تمرين في البuilder فيه زر «Edit video link» → بيطلع dialog فيه تحذير واضح: *«This changes the link for every plan and template that uses this exercise»* → عدّل الرابط → Save. التعديل بيحصل على **تمرين المكتبة نفسه** عبر `PUT /api/v1/coach/exercises/{id}`، فبيأثر على كل خطط وقوالب تستخدمه.
3. **إنشاء تمرين سريع من البuilder**: «Can't find it? Create exercise» → نفس نموذج المكتبة (الاسم، العضلة، المعدات، التعليمات، رابط الفيديو) → بيتعمل عبر `POST /api/v1/coach/exercises` ويتختار فورًا.

## خطوات الاستيراد على الإنتاج (بالعربي البسيط، بعد نشر الباك إند والفرونت إند)

1. افتح موقع الإنتاج وسجّل دخول بحساب المدرب الوحيد.
2. روح **Coach → Workouts** (`/coach/workouts`).
3. اضغط زر **«Starter library»**. هتظهر معاينة بتقول: عدد التمارين (37)، عدد القوالب (2)، الكام واحد موجود بالفعل، وكام رابط متحقّق (37/37).
4. راجع المعاينة، وبعدين اضغط **«Import»**. الاستيراد مش بيمسح ولا بيعدّل حاجة موجودة؛ لو حاجة فشلت هتظهر رسالة السبب وزر **Retry**، ولو ضغطت Import تاني كل اللي اتعمل هيتتخطّى من غير تكرار.
5. افتح قالب من القوالب في البuilder وتأكد إن الأيام والتمارين وروابط الفيديو موجودة، وجرّب تفتح رابطين أو ثلاثة في تبويب جديد.
6. **راجع تعليمات التمارين بنفسك قبل ما تخصّص أي خطة لأي عميل**، وعدّل أي رابط أو تعليمات مش مناسبة لأسلوبك.

> تذكير: الحزمة دي **ما بتتضافش تلقائيًا** على الإنتاج أو محليًا؛ الخطوات دي بس اللي بتنشئها، وبعد موافقة المدرب الصريحة.
