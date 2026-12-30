# ۰۲ — فرآیندهای BPMN، ماشین وضعیت و ماتریس نقش‌ها (RBAC)

> **منبع:** نمودارهای [`01-sales-delivery-linear-flow.jpg`](./discovery/diagrams/01-sales-delivery-linear-flow.jpg) و [`02-sales-delivery-swimlane-bpmn.jpg`](./discovery/diagrams/02-sales-delivery-swimlane-bpmn.jpg) + مصاحبه‌های عملیاتی پاک‌سازی‌شده.

---

## ۱. مقایسه فرآیند فعلی (As-Is) و فرآیند هدف (To-Be)

در فرآیند فعلی (مطابق نمودار Swimlane پیوست‌شده)، ۵ نقش در ۱۴ گام درگیر هستند اما **۵ گلوگاه دستی** (تأیید خارج از سیستم مالی، اکسل دستی ایران‌ساین، ساخت دستی پرونده فروش، چک دستی اکسل شاسی، و پرینت/ابطال ناقص) سرعت و دقت را کاهش می‌دهند.

### فرآیند هدف (To-Be — خودکار و مبتنی بر رویداد)

```mermaid
sequenceDiagram
    autonumber
    actor MGMT as مدیریت
    actor SALES as واحد فروش
    actor CUST as مشتری
    participant SYS as هسته Tigard Cars
    actor FIN as واحد مالی (کارتابل)
    participant SIGN as ایران‌ساین / Sandbox
    actor OPS as عملیات گمرک و تحویل

    MGMT->>SYS: ۱. اعلام و تأیید برنامه فروش
    SALES->>SYS: ۲. تعریف بخشنامه، برنامه فروش و مراحل پرداخت
    SALES->>SYS: ۳. ورود وایت‌لیست (اکسل اعتبارسنجی‌شده یا تکی)
    SYS-->>CUST: ۴. ارسال اعلان/SMS بازگشایی طرح
    CUST->>SYS: ۵. ورود، بررسی وایت‌لیست و رزرو موقت ظرفیت
    CUST->>SYS: ۶. پرداخت آنلاین از درگاه (یا ثبت فیش آفلاین)
    SYS->>FIN: ۷. ثبت تراکنش در کارتابل تطبیق حسابداری
    FIN->>SYS: ۸. تأیید وصول بانکی (یا رد با دلیل)
    SYS->>SIGN: ۹. [خودکار] ایجاد درخواست قرارداد و ارسال لینک امضا
    SIGN-->>CUST: ۱۰. احراز هویت KYC و امضای دیجیتال
    SIGN->>SYS: ۱۱. [Webhook] دریافت وضعیت امضا و آرشیو PDF امضاشده
    SYS->>SYS: ۱۲. [خودکار] ایجاد پرونده فروش و بازکردن مرحله مدارک
    CUST->>SYS: ۱۳. بارگذاری مدارک چندتصویری
    MGMT->>SYS: ۱۴. بررسی مستقل هر مدرک (رد = SMS + جایگزینی)
    Note over CUST,FIN: در طرح چندمرحله‌ای: تکرار گام‌های ۶ تا ۱۱ تا تکمیل ۱۰۰٪ وجه
    OPS->>SYS: ۱۵. تکمیل چک‌لیست ۴مرحله‌ای شاسی (PDI سبز، کوتاژ، کاردکس، تأیید)
    OPS->>SYS: ۱۶. تخصیص شاسی، صدور فاکتور رسمی و PDF کاردکس فردی
    OPS->>SYS: ۱۷. ثبت پلاک، برگ سبز و رسید مالیات نقل و انتقال
    OPS->>SYS: ۱۸. تحویل خودرو (مشتری یا وکیل)، شروع گارانتی و بستن پرونده
```

### جدول خلاصه اتوماسیون (حذف کارهای دستی)

| مرحله | وضعیت قبلی (As-Is) | وضعیت هدف (To-Be) |
| --- | --- | --- |
| وایت‌لیست | تایپ دستی ۱۰۴ کد ملی | اکسل با اعتبارسنجی چک‌دیجیت + گزارش خطا |
| تأیید بانکی | ارسال لیست اسامی خارج از سیستم | کارتابل اختصاصی حسابداری + تأیید دونفره برای مبالغ بالا |
| قرارداد و امضا | خروجی اکسل پرداخت موفق ← کپی در فایل دوم ← آپلود دستی | ایجاد خودکار پس از تأیید مالی + دریافت PDF امضاشده |
| تشکیل پرونده فروش | کلیک و جستجوی دستی کد ملی برای هر خریدار | ایجاد خودکار بلافاصله پس از نهایی‌شدن امضای قرارداد |
| مدارک | گیرکردن روی آخرین عکس ردشده + آپلود تکی اپراتور | بررسی مستقل هر مدرک + آپلود چندتایی + حذف/جایگزینی |
| شاسی و کاردکس | تایپ دستی کد رنگ `1051` و محصول `528` در اکسل | سمپل پویای اکسل با Dropdown + تولید خودکار PDF کاردکس |
| ابطال پرونده | پاک‌سازی دستی پرداخت و خطای دکمه ابطال | گردش‌کار کنترل‌شده ابطال + بازپرداخت حسابداری + آزادسازی ظرفیت |

---

## ۲. ماشین‌های وضعیت (State Machines)

### ۲.۱ چرخه وضعیت پرونده فروش (`SalesCase.status`)

```mermaid
stateDiagram-v2
    [*] --> CASE_CREATED : امضای قرارداد اول (خودکار)
    CASE_CREATED --> DOCS_PENDING : باز شدن مرحله مدارک
    DOCS_PENDING --> DOCS_UNDER_REVIEW : آپلود کامل مدارک الزامی
    DOCS_UNDER_REVIEW --> DOCS_REJECTED : رد یک یا چند مدرک
    DOCS_REJECTED --> DOCS_PENDING : جایگزینی مدرک + SMS
    DOCS_UNDER_REVIEW --> PAYMENT_RECONCILIATION : تأیید تمام مدارک الزامی
    PAYMENT_RECONCILIATION --> MGMT_APPROVAL : تسویه ۱۰۰٪ تعهد مالی
    PAYMENT_RECONCILIATION --> PAYMENT_RECONCILIATION : پرداخت مرحله بعدی (چندمرحله‌ای)
    MGMT_APPROVAL --> CHASSIS_ASSIGNMENT : تأیید مدیریت (یا عبور خودکار)
    CHASSIS_ASSIGNMENT --> PLATING_IN_PROGRESS : تخصیص شاسی + فاکتور + کاردکس فردی
    PLATING_IN_PROGRESS --> PLATING_DOCS_UPLOAD : ثبت پلاک و تاریخ ارسال راهور
    PLATING_DOCS_UPLOAD --> READY_FOR_DELIVERY : آپلود برگ سبز و مالیات نقل و انتقال
    READY_FOR_DELIVERY --> DELIVERED : ثبت تحویل + وکالت/رسید + شروع گارانتی
    DELIVERED --> [*]

    CASE_CREATED --> CANCELLATION_REQUESTED : درخواست ابطال
    DOCS_PENDING --> CANCELLATION_REQUESTED
    PAYMENT_RECONCILIATION --> CANCELLATION_REQUESTED
    MGMT_APPROVAL --> CANCELLATION_REQUESTED
    CHASSIS_ASSIGNMENT --> CANCELLATION_REQUESTED
    CANCELLATION_REQUESTED --> REFUND_PENDING : تأیید ابطال و آزادسازی شاسی/ظرفیت
    REFUND_PENDING --> CANCELLED : تسویه مالی/عودت وجه توسط حسابداری
    CANCELLED --> [*]
```

**قوانین انتقال بحرانی:**
- **گیت مدارک (`DOCS_UNDER_REVIEW → PAYMENT_RECONCILIATION`):** تنها شرط عبور این است که *تمام انواع مدارک الزامی* حداقل یک نسخه با وضعیت `APPROVED` داشته باشند (و هیچ مدرک الزامی‌ای بدون نسخه تأییدشده یا معلق نباشد). ترتیب آپلود تأثیری ندارد.
- **گیت مالی (`PAYMENT_RECONCILIATION → MGMT_APPROVAL`):** جمع `PaymentTransaction.amountRial` با وضعیت `ACCOUNTING_APPROVED` باید دقیقاً `≥` تعهد مرحله فعلی/کل مبلغ فروش (یا فاکتور به‌روزشده با سود/تخفیف) باشد.
- **قانون بازگشت به مرحله قبل (Rollback):** فقط برای نقش‌های دارای مجوز `sales_case:rollback`، با ثبت اجباری `reason` در `AuditLog`. پس از `DELIVERED` بازگشت عادی مجاز نیست و نیاز به تیکت مدیریتی دارد.

### ۲.۲ چرخه وضعیت پرداخت (`PaymentTransaction.status`)

```mermaid
stateDiagram-v2
    [*] --> INITIATED : ایجاد تراکنش + رزرو موقت ظرفیت (TTL)
    INITIATED --> REDIRECTED : دریافت توکن درگاه
    INITIATED --> GATEWAY_ERROR : خطای ورود به درگاه
    REDIRECTED --> PENDING_VERIFY : بازگشت از درگاه (Callback)
    PENDING_VERIFY --> BANK_CONFIRMED : تأیید Verify درگاه
    PENDING_VERIFY --> GATEWAY_FAILED : رد/لغو درگاه
    PENDING_VERIFY --> UNKNOWN_HOLD : نامشخص بانکی (به‌انتظار استعلام مجدد)
    UNKNOWN_HOLD --> BANK_CONFIRMED : استعلام موفق
    UNKNOWN_HOLD --> GATEWAY_FAILED : استعلام ناموفق / انقضا
    BANK_CONFIRMED --> ACCOUNTING_APPROVED : تأیید وصول بانکی در کارتابل مالی
    BANK_CONFIRMED --> ACCOUNTING_REJECTED : عدم تطبیق بانکی (ثبت دلیل)
    ACCOUNTING_APPROVED --> REFUND_REQUESTED : ابطال پرونده
    REFUND_REQUESTED --> REFUNDED : عودت وجه و ثبت شماره شبا/پیگیری
    GATEWAY_ERROR --> [*]
    GATEWAY_FAILED --> [*]
    ACCOUNTING_REJECTED --> [*]
    REFUNDED --> [*]
```

### ۲.۳ چرخه وضعیت قرارداد و امضای دیجیتال (`DigitalContract.status`)

| وضعیت | شرح | محرک انتقال |
| --- | --- | --- |
| `DRAFT_PENDING_PAYMENT` | در انتظار پرداخت / تأیید حسابداری | ایجاد سفارش |
| `QUEUED_FOR_SIGN` | آماده ارسال به ایران‌ساین (پس از تأیید مالی) | رویداد `payment.accounting_approved` |
| `READY_TO_SIGN` | لینک فعال برای مشتری (ارسال SMS + نمایش در پنل) | پاسخ موفق آداپتور ایران‌ساین (یا تایید دستی Sandbox) |
| `KYC_IN_PROGRESS` | مشتری در حال احراز هویت در ایران‌ساین | Webhook وضعیت ایران‌ساین |
| `SIGNED` | امضاشده و فایل PDF دارای امضا در Object Storage آرشیو شده | Webhook نهایی / آپلود دستی تأییدشده |
| `EXPIRED` | منقضی‌شده به دلیل پایان مهلت امضا | Job زمان‌بندی‌شده (با امکان تمدید دستی) |
| `CANCELLED` | لغوشده هم‌زمان با ابطال پرونده | فرآیند ابطال |

### ۲.۴ چرخه وضعیت شاسی (`Chassis.status`)

```mermaid
stateDiagram-v2
    [*] --> IMPORTED : ایمپورت اکسل یا ثبت تکی
    IMPORTED --> CHECKLIST_IN_PROGRESS : شروع چک‌لیست ۴مرحله‌ای
    CHECKLIST_IN_PROGRESS --> READY_TO_ALLOCATE : PDI=GREEN + کوتاژ متصل + صدور کاردکس + تأیید نهایی
    CHECKLIST_IN_PROGRESS --> BLOCKED : PDI=YELLOW/RED یا مغایرت سال ساخت
    BLOCKED --> CHECKLIST_IN_PROGRESS : رفع نقص و بازرسی مجدد
    READY_TO_ALLOCATE --> RESERVED : تخصیص موقت در سبد/پرونده
    RESERVED --> ALLOCATED : ثبت نهایی روی پرونده فروش
    RESERVED --> READY_TO_ALLOCATE : آزادسازی/لغو رزرو
    ALLOCATED --> READY_TO_ALLOCATE : ابطال پرونده قبل از تحویل (با ثبت دلیل)
    ALLOCATED --> PLATED : ثبت پلاک و برگ سبز
    PLATED --> DELIVERED : تحویل نهایی خودرو
    DELIVERED --> [*]
```

---

## ۳. ماتریس نقش‌ها و دسترسی‌های ریزدانه (RBAC Matrix)

> جایگزین `SECTION_ACCESS` ساده در شاخه `dev` (`lib/constants.ts`) که فقط ۵ دپارتمان در سطح صفحه داشت. در معماری هدف، دسترسی هم در سطح **بخش/کارتابل** و هم در سطح **عملیات (`resource:action`)** و در API سمت سرور بررسی می‌شود.

**نقش‌های استاندارد:**
- `MANAGEMENT` — مدیریت ارشد / هیئت‌مدیره
- `SALES` — واحد فروش
- `FINANCE` — واحد حسابداری و مالی
- `DELIVERY_LOGISTICS` — گمرک، PDI، شاسی، پلاک و تحویل
- `SERVICE` — خدمات پس از فروش و گارانتی
- `MARKETING` — محتوا، اطلاعیه‌ها و کمپین
- `IT_SUPPORT` — پشتیبانی فنی، تیکت و کاربران
- `CUSTOMER` — متقاضی / مشتری نهایی

| ماژول / مجوز | MGMT | SALES | FIN | DELIV | SRV | MKT | IT | CUST |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| داشبورد اختصاصی نقش (`dashboard:view`) | همه | فروش | مالی | عملیات | خدمات | بازاریابی | فنی | پنل شخصی |
| اطلاعات پایه و تقویم تعطیلات (`master_data:write`) | C/R/U/D | R | R | R | R | R | R | — |
| کاتالوگ خودرو و مشخصات فنی (`catalog:write`) | C/R/U/D | R | R | R | R | R/U رسانه | R | R عمومی |
| رسانه/بنر و اطلاعیه‌ها (`content:write`) | C/R/U/D | R | — | — | — | C/R/U/D | R | R منتشرشده |
| بخشنامه و برنامه فروش (`sales_program:write`) | C/R/U/D | C/R/U | R | R | — | R | — | R مجاز |
| وایت‌لیست تکی و اکسل (`whitelist:write`) | C/R/U/D | C/R/U | R | — | — | — | R | خودِ شخص |
| مشاهده و ویرایش مشتریان (`customer:manage`) | C/R/U/D | R/U | R | R | R | — | R/ResetPW | پروفایل خود |
| سطل بازیافت / بازیابی حذف منطقی (`recycle_bin:restore`) | R/Restore | — | — | — | — | — | R/Restore | — |
| درگاه و حساب‌های بانکی (`payment_config:manage`) | R/Approve | — | R | — | — | — | C/R/U | — |
| کارتابل تطبیق مالی و تأیید پرداخت (`payment:reconcile`) | R/Approve* | R | C/R/Approve | — | — | — | — | ایجاد/مشاهده خود |
| محاسبه سود و فاکتور رسمی (`invoice:issue`) | R/Approve | R | C/R/U/Issue | R | — | — | — | دانلود خود |
| قالب قرارداد نسخه‌دار (`contract_template:manage`) | C/R/U/Approve | R | R | — | — | — | R | — |
| امضای دیجیتال و سهمیه (`contract:manage`) | R/U | R/Send | R | — | — | — | R/Retry | امضا/دانلود خود |
| گمرک، کوتاژ، کاردکس مرجع، مراکز پلاک (`customs:write`) | C/R/U/D | R | R | C/R/U | — | — | — | — |
| شاسی و چک‌لیست ۴مرحله‌ای PDI (`chassis:write`) | C/R/U/D | R | R | C/R/U/Approve | R | — | — | — |
| فرمول شماره‌گذاری دستی (`numbering_rule:manual`) | Approve | — | — | Request/Use | — | — | — | — |
| پرونده فروش (ایجاد، مشاهده، حرکت مرحله) (`sales_case:write`) | Full | R/U (تا مدارک) | R/Pay | R/U (شاسی تا تحویل) | — | — | R | آپلود/مشاهده خود |
| تأیید/رد مدارک مشتری (`case_doc:review`) | R/Approve | R/Review | R | — | — | — | — | آپلود/حذف ردشده |
| بازگشت مرحله (`sales_case:rollback`) | Approve | Request | — | Request | — | — | — | — |
| ابطال پرونده و عودت وجه (`sales_case:cancel`) | Approve | Request | Refund | Release | — | — | — | Request |
| گزارش جامع، پرداخت و وزارت صمت (`reports:export`) | همه | فروش | مالی | شاسی/گمرک | خدمات | کمپین | فنی/لاگ | — |
| لاگ ممیزی (`audit_log:read`) | R | — | محدود مالی | — | — | — | R | — |
| تیکتینگ و SLA داخلی (`ticket:manage`) | همه | C/R/U | C/R/U | C/R/U | C/R/U | C/R/U | همه/SLA | — |
| تنظیمات سیستم و Feature Flag (`settings:manage`) | R/Approve | — | — | — | — | — | C/R/U | — |
| صف خدمات/استعلام/کمپین (حفظ‌شده از `dev`) | همه | استعلام | — | — | خدمات | کمپین | R | ثبت خود |

`*` در پرداخت‌های بالای سقف تعیین‌شده (مثلاً بیش از مبلغ مصوب هیئت‌مدیره)، تأیید دو مرحله‌ای (**Maker-Checker**: حسابدار ← مدیر ارشد) الزامی است.

---

## ۴. قوانین اختصاصی کنترل دسترسی امنیتی

1. **اصل حداقل دسترسی (Least Privilege):** هیچ کاربر عملیاتی به صورت پیش‌فرض مجوز حذف فیزیکی، تغییر فرمول شماره‌گذاری دستی یا بازنشانی رمز بدون لاگ ممیزی ندارد.
2. **جداسازی کامل بخشنامه‌ها:** بخشنامه‌های داخلی (`Circular`) و وایت‌لیست سایر مشتریان هرگز در APIهای عمومی یا پورتال مشتری بازگردانده نمی‌شوند.
3. **چک سرور-محور (Zero Trust UI):** پنهان‌کردن دکمه در UI کافی نیست؛ هر Server Action و API Route باید با `requirePermission("resource:action")` و بررسی مالکیت رکورد (`ownerId === session.userId` برای مشتری) محافظت شود.
4. **احراز هویت دو عاملی (2FA / OTP):** اجباری برای نقش‌های `MANAGEMENT`، `FINANCE` و `IT_SUPPORT`.
