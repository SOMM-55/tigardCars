# ۰۴ — مدل داده هدف (ERD در PostgreSQL) و قرارداد APIها

> **تحول نسبت به شاخه `dev`:** مهاجرت از ۹ مدل ساده SQLite به مدل جامع سازمانی روی **PostgreSQL + Prisma** با پشتیبانی از مبالغ `BigInt` (ریال)، حذف منطقی ایمن با **Partial Unique Index**، دفتر کل تغییرناپذیر و تاریخچه کامل ممیزی.

---

## ۱. نمودار موجودیت-رابطه (ERD)

```mermaid
erDiagram
    Company ||--o{ VehicleCategory : owns
    VehicleCategory ||--o{ VehicleCategory : parent_of
    VehicleCategory ||--o{ VehicleModel : contains
    VehicleModel ||--o{ VehicleSpecValue : has_specs
    VehicleModel ||--o{ VehicleMedia : has_gallery
    VehicleModel ||--o{ SalesProgram : sold_in
    VehicleModel ||--o{ Chassis : physical_unit

    Circular ||--o{ SalesProgram : groups
    SalesProgram ||--o{ SalesProgramColor : allows
    SalesProgram ||--o{ InstallmentPlan : schedules
    SalesProgram ||--o{ WhitelistEntry : restricts
    SalesProgram ||--o{ SalesCase : spawns
    Color ||--o{ SalesProgramColor : color_ref

    Customer ||--o{ WhitelistEntry : granted
    Customer ||--o{ PaymentTransaction : pays
    Customer ||--o{ DigitalContract : signs
    Customer ||--o{ SalesCase : owns

    SalesProgram ||--o{ PaymentTransaction : for_program
    InstallmentPlan ||--o{ PaymentTransaction : for_step
    PaymentGateway ||--o{ BankAccount : routes_to
    PaymentGateway ||--o{ PaymentTransaction : processed_by
    PaymentTransaction ||--o{ DigitalContract : unlocks
    ContractTemplate ||--o{ DigitalContract : renders

    CustomsOffice ||--o{ CustomsDeclaration : issues
    NumberingRule ||--o{ RahvarKardex : governs
    VehicleModel ||--o{ RahvarKardex : authorizes
    CustomsDeclaration ||--o{ Chassis : clears
    RahvarKardex ||--o{ Chassis : registers
    Chassis ||--o| SalesCase : assigned_to

    SalesCase ||--o{ CaseDocument : collects
    SalesCase ||--o| SalesInvoice : billed_by
    SalesCase ||--o| VehicleDelivery : delivered_via
    PlateCenter ||--o| VehicleDelivery : plated_at

    StaffUser ||--o{ StaffRole : assigned
    Role ||--o{ StaffRole : links
    Role ||--o{ RolePermission : grants
    Permission ||--o{ RolePermission : defined_in
    StaffUser ||--o{ AuditLog : performs
    StaffUser ||--o{ Ticket : handles
```

---

## ۲. فهرست و طراحی جداول کلیدی PostgreSQL

### ۲.۱ هویت، RBAC و ممیزی

| جدول | کلیدها و فیلدهای حیاتی | قیود و ایندکس‌ها |
| --- | --- | --- |
| `StaffUser` | `id`, `email`, `fullName`, `passwordHash`, `twoFactorEnabled`, `twoFactorSecretEnc`, `isActive`, `lastLoginAt`, `deletedAt` | Unique فعال روی `email` |
| `Role` | `id`, `code` (`MANAGEMENT`, `SALES`, `FINANCE`, `DELIVERY_LOGISTICS`, `SERVICE`, `MARKETING`, `IT_SUPPORT`), `titleFa`, `isSystem` | Unique روی `code` |
| `Permission` | `id`, `code` (`resource:action`), `module`, `descriptionFa` | Unique روی `code` |
| `RolePermission` | `roleId`, `permissionId` | PK ترکیبی |
| `StaffRole` | `staffUserId`, `roleId`, `assignedAt`, `assignedById` | PK ترکیبی |
| `Customer` | `id`, `customerStage` (`APPLICANT` \| `CUSTOMER`), `source` (`DIRECT` \| `OTONOVIN`), `nationalCode`, `firstName`, `lastName`, `mobile`, `email`, `passwordHash`, `birthDate`, `fatherName`, `idCardSerial`, `provinceId`, `cityId`, `address`, `postalCode`, `deletedAt`, `deletedById` | **Partial Unique Index:** `UNIQUE (nationalCode) WHERE deleted_at IS NULL` (رفع `BUG-08`) |
| `AuditLog` | `id`, `actorType` (`STAFF` \| `CUSTOMER` \| `SYSTEM`), `actorId`, `action`, `entityType`, `entityId`, `beforeJson`, `afterJson`, `reason`, `ip`, `userAgent`, `createdAt` | **Append-Only**؛ ایندکس روی `(entityType, entityId, createdAt)` |

### ۲.۲ اطلاعات پایه و محتوا

| جدول | فیلدهای اصلی | نکته طراحی |
| --- | --- | --- |
| `Province` / `City` | `id`, `nameFa`, `nameEn`, `code`, `provinceId` | بارگذاری آبشاری استاندارد (رفع `BUG-20`) |
| `Color` | `id`, `nameFa`, `nameEn`, `hexCode`, `secondaryHex`, `isActive` | جایگزین شناسه‌های دستی اکسل |
| `Insurer`, `WarrantyProvider`, `VehicleOption`, `GoldenCardPlan`, `SaleType`, `PlanType` | `id`, `code`, `titleFa`, `titleEn`, `isActive`, `showOnSite`, `sortOrder` | کاملاً قابل پیکربندی در پنل ادمین |
| `AgreementText` | `id`, `title`, `bodyHtml`, `version`, `isActive` | اتصال به `SalesProgram` |
| `Dealer` | `id`, `name`, `code`, `provinceId`, `cityId`, `address`, `phone`, `imageKey`, `lat`, `lng`, `isActive`, `showOnSite` | نمایش عمومی نمایندگی‌ها |
| `OfficialHoliday` | `id`, `date` (unique), `titleFa`, `yearJalali` | ورودی `WorkingDayEngine` |
| `Announcement` | `id`, `title`, `summary`, `bodyHtml`, `imageKey`, `publishAt`, `expiresAt`, `status` | فیلتر خودکار `publishAt <= now < expiresAt` (رفع `BUG-14`) |
| `MediaSlot` | `id`, `placement` (`HOME_TOP`, `HOME_BOTTOM`, `MODELS_TOP`, `DEALERS_TOP`, `AUTH_PAGE`), `mediaType`, `storageKey`, `linkUrl`, `sortOrder`, `isActive` | جایگزین ماژول مبهم «تبلیغات» |

### ۲.۳ کاتالوگ درختی ۳ سطحی

| جدول | فیلدهای اصلی | قیود و نکات |
| --- | --- | --- |
| `Company` | `id`, `name`, `slug`, `phone`, `logoKey`, `websiteUrl`, `isActive` | آماده برای آینده چندبرندی |
| `VehicleCategory` | `id`, `companyId`, `parentId`, `depth` (`1` برند \| `2` کاربری), `vehicleType` (`CAR` \| `MOTORCYCLE`), `nameFa`, `nameEn`, `slug`, `imageKey`, `showOnSite` | Check Constraint: `depth IN (1, 2)`؛ سطح ۳ `VehicleModel` است |
| `VehicleModel` | `id`, `categoryId`, `slug`, `nameFa`, `nameEn`, `taglineFa`, `taglineEn`, `descriptionFa`, `descriptionEn`, `powertrainType` (`PETROL` \| `HYBRID` \| `ELECTRIC` \| `MOTORCYCLE`), `modelYear`, `baseGuidePriceRial` (`BigInt`), `status` (`DRAFT` \| `PUBLISHED`), `featured`, `lastSpecUploadKey` | حفظ سازگاری کامل با نمایشگاه `dev` + ذخیره آخرین فایل اکسل مشخصات فنی |
| `VehicleSpecValue` | `id`, `modelId`, `groupKey`, `fieldKey`, `labelFa`, `labelEn`, `valueText`, `unit`, `sortOrder` | مخفی‌سازی خودکار مقادیر خالی/صفر در سایت عمومی |
| `VehicleMedia` | `id`, `modelId`, `storageKey`, `mediaType`, `altFa`, `altEn`, `sortOrder`, `isHero` | حذف، اضافه و مرتب‌سازی آزاد (رفع `BUG-12`) |

### ۲.۴ بخشنامه، برنامه فروش و وایت‌لیست

| جدول | فیلدهای اصلی | قیود و نکات |
| --- | --- | --- |
| `Circular` | `id`, `code`, `title`, `internalNote`, `isActive`, `createdAt` | **هرگز در API عمومی بازگردانده نمی‌شود** |
| `SalesProgram` | `id`, `circularId`, `modelId`, `saleTypeId`, `planTypeId`, `warrantyProviderId`, `agreementId`, `code`, `title`, `paymentMode` (`SINGLE_CASH` \| `MULTI_STAGE`), `pricingMode` (`FIXED` \| `PROVISIONAL_DAY_PRICE`), `startsAt`, `endsAt`, `productionDate`, `deliveryDate`, `deliveryBusinessDays`, `thursdayClosed`, `capacity`, `reservedCount`, `soldCount`, `finalPriceRial` (`BigInt`), `advancePriceRial` (`BigInt`), `participationRateBps`, `delayRateBps`, `cancellationRateBps`, `showOnSite`, `unauthorizedMessage`, `contractPolicy` (`PER_STAGE` \| `SINGLE_WITH_ADDENDUM`), `requiresMgmtApproval` | نرخ‌ها با **Basis Points** (`1% = 100 bps`)؛ Check: `reservedCount + soldCount <= capacity` |
| `SalesProgramColor` | `id`, `programId`, `colorId`, `priceDiffRial` (`BigInt`), `capacity`, `priority`, `isActive` | Unique روی `(programId, colorId)` |
| `InstallmentPlan` | `id`, `programId`, `stepOrder`, `title`, `amountRial` (`BigInt`), `startsAt`, `dueAt`, `contractTemplateId`, `isActive` | Unique روی `(programId, stepOrder)` |
| `WhitelistEntry` | `id`, `nationalCode`, `whitelistType` (`REGISTRATION` \| `SALES_PROGRAM` \| `INSTALLMENT_STEP` \| `SCRAPPAGE`), `programId`, `installmentPlanId`, `expiresAt`, `source`, `isActive`, `deletedAt` | **Partial Unique Index** روی کلید ترکیبی فعال (رفع `BUG-02`) |

### ۲.۵ پرداخت، حسابداری، فاکتور و قرارداد دیجیتال

| جدول | فیلدهای اصلی | قیود و نکات |
| --- | --- | --- |
| `PaymentGateway` | `id`, `code` (`MELLAT`, `PARSIAN`, `MANUAL`), `title`, `mode` (`LIVE` \| `SANDBOX_MANUAL`), `configSecretRef`, `isActive` | بدون ذخیره رمز/کلید خام در دیتابیس |
| `BankAccount` | `id`, `bankName`, `accountTitle`, `ibanMasked`, `gatewayId`, `isProductRelated`, `isActive` | قابل اتصال به درگاه‌ها |
| `PaymentTransaction` | `id`, `idempotencyKey`, `customerId`, `programId`, `installmentPlanId`, `salesCaseId`, `gatewayId`, `amountRial` (`BigInt`), `method` (`ONLINE` \| `MANUAL_RECEIPT`), `status`, `gatewayOrderId`, `trackingCode`, `bankRefCode`, `receiptFileKey`, `gatewayErrorCode`, `gatewayErrorMsg`, `rawCallbackJson`, `reservationExpiresAt`, `accountantApprovedById`, `accountantApprovedAt`, `dualApprovedById`, `rejectionReason`, `createdAt` | Unique روی `idempotencyKey`؛ ایندکس روی `(status, createdAt)` و `(customerId, status)` |
| `PaymentLedger` | `id`, `transactionId`, `salesCaseId`, `entryType` (`PAYMENT` \| `PARTICIPATION_PROFIT` \| `DELAY_PROFIT` \| `CANCELLATION_PENALTY` \| `REFUND` \| `ADJUSTMENT`), `direction` (`CREDIT` \| `DEBIT`), `amountRial` (`BigInt`), `balanceAfterRial` (`BigInt`), `description`, `createdAt` | **Append-Only Immutable Ledger** |
| `SalesInvoice` | `id`, `salesCaseId` (unique), `invoiceNumber` (unique), `basePriceRial`, `colorDiffRial`, `thirdPartyInsuranceRial`, `platingFeeRial`, `platingDutiesRial`, `platingTaxRial`, `vatRial`, `profitCreditRial`, `delayCreditRial`, `discountRial`, `totalPayableRial`, `issuedAt`, `pdfStorageKey` | تمام مبالغ `BigInt` ریال |
| `ContractTemplate` | `id`, `code`, `title`, `version`, `bodyHtml`, `placeholdersJson`, `status` (`DRAFT` \| `ACTIVE` \| `ARCHIVED`), `approvedById` | کنترل نسخه کامل |
| `DigitalContract` | `id`, `salesCaseId`, `customerId`, `paymentTransactionId`, `templateId`, `provider` (`IRANSIGN` \| `MANUAL_SANDBOX`), `externalRef`, `status`, `contractCode`, `snapshotDataJson`, `unsignedPdfKey`, `signedPdfKey`, `signedPdfSha256`, `signUrl`, `sentAt`, `signedAt`, `expiresAt` | Unique روی `contractCode` |
| `SignatureQuota` | `id`, `provider`, `totalPurchased`, `consumedCount`, `lowAlertThreshold`, `invoiceRef`, `updatedAt` | محاسبه اتمیک سهمیه باقی‌مانده |

### ۲.۶ گمرک، کاردکس راهور، شاسی، پرونده فروش و تحویل

| جدول | فیلدهای اصلی | قیود و نکات |
| --- | --- | --- |
| `NumberingRule` | `id`, `name`, `prefix`, `startValue`, `minDigits`, `maxDigits`, `currentSeq`, `autoIncrement`, `modelId`, `description` | `currentSeq` اتمیک؛ پشتیبانی از تخصیص دستی مجوزدار |
| `CustomsOffice` | `id`, `name`, `code`, `provinceId`, `cityId`, `isActive` | سرآمد گمرک |
| `CustomsDeclaration` | `id`, `customsOfficeId`, `permitNo`, `billOfLadingNo`, `customsBolNo`, `certificateNo`, `cottageCount`, `cottageNo`, `clearanceDate`, `cottageDate` | جزئیات 1:N محموله‌ها |
| `RahvarKardex` | `id`, `modelId`, `numberingRuleId`, `fileNumber`, `instructionNo`, `fileValidFrom`, `fileValidTo`, `instructionValidFrom`, `instructionValidTo`, `capacity`, `usedCount`, `productionYear` | شرط اجباری هم‌خوانی `productionYear` با `Chassis` |
| `PlateCenter` | `id`, `name`, `code`, `provinceId`, `cityId`, `isActive` | مراکز شماره‌گذاری |
| `Chassis` | `id`, `vin` (unique), `engineNo`, `bodyNo`, `identityNo`, `modelId`, `productionYear`, `exteriorColorId`, `interiorColorId`, `pdiStatus` (`PENDING` \| `GREEN` \| `YELLOW` \| `RED`), `pdiNote`, `customsDeclarationId`, `rahvarKardexId`, `kardexDocNo`, `kardexDocManual`, `isChassisApproved`, `status`, `technicalKardexPdfKey`, `createdAt` | Check تخصیص: `pdiStatus='GREEN' AND customsDeclarationId IS NOT NULL AND kardexDocNo IS NOT NULL AND isChassisApproved=true` |
| `SalesCase` | `id`, `caseNo` (unique), `customerId`, `programId`, `colorId`, `chassisId` (unique nullable), `status`, `currentStage` (`1..7`), `deliveryDueDate`, `mgmtApprovedById`, `mgmtApprovedAt`, `cancelReason`, `cancelledAt`, `createdAt`, `updatedAt` | ایندکس روی `(status, currentStage)` و `(customerId)` |
| `CaseDocument` | `id`, `salesCaseId`, `docType` (`NATIONAL_ID_FRONT`, `NATIONAL_ID_BACK`, `BIRTH_CERT`, `ADDRESS_PROOF`, `BANK_RECEIPT`, `GREEN_SHEET`, `TAX_RECEIPT`, `POWER_OF_ATTORNEY`, `DELIVERY_RECEIPT`), `storageKey`, `uploadedByType`, `status` (`PENDING` \| `APPROVED` \| `REJECTED` \| `REMOVED`), `rejectReason`, `reviewedById`, `reviewedAt`, `createdAt` | چندتصویری برای هر `docType` (رفع `BUG-05` و `BUG-06`) |
| `VehicleDelivery` | `id`, `salesCaseId` (unique), `platePart1`, `plateLetter`, `platePart2`, `plateIranCode`, `plateCenterId`, `sentToRahvarAt`, `taxTrackingNo`, `platedAt`, `deliveredAt`, `warrantyStartsAt`, `coordinatedAt`, `receivedByCustomer`, `receiverFullName`, `receiverNationalCode`, `fullKardexPdfKey` | یک‌به-یک با پرونده فروش |

### ۲.۷ زیرساخت سازمانی و ماژول‌های حفظ‌شده از `dev`

- `OutboxEvent` (`id`, `eventType`, `payloadJson`, `status`, `attempts`, `nextRunAt`, `idempotencyKey`)
- `BackgroundJob` (`id`, `jobType`, `paramsJson`, `status`, `resultFileKey`, `errorSummary`, `requestedById`)
- `NotificationLog` (`id`, `channel`, `recipient`, `templateCode`, `body`, `providerRef`, `status`, `errorMsg`, `sentAt`)
- `Ticket` و `TicketMessage` (`id`, `code`, `subject`, `fromDept`, `toDept`, `priority`, `status`, `slaDueAt`, `relatedCaseId`)
- `SystemSetting` (`key`, `valueJson`, `updatedById`, `updatedAt`) — برای آستانه Maker-Checker، Feature Flags، TTL رزرو ظرفیت و زمان انتظار `UNKNOWN_HOLD`.
- **حفظ‌شده از `dev`:** `TestDrive`, `Inquiry`, `ServiceTicket`, `Campaign`, `ReviewLog` (همگی در ساختار PostgreSQL نگهداری و به کارتابل‌های مربوط متصل می‌شوند).

---

## ۳. قرارداد استاندارد REST API

### اصول مشترک
- پیشوند نسخه: **`/api/v1/...`** (همگام با مسیرهای فعلی نمایشگاه برای سازگاری معکوس در مهاجرت).
- **احراز هویت:** Cookieهای `HttpOnly; Secure; SameSite=Lax` جداگانه برای کارکنان و مشتریان.
- **Idempotency:** هدر `Idempotency-Key` اجباری در عملیات ایجاد پرداخت، تأیید حسابداری، صدور کاردکس و ابطال.
- **ساختار استاندارد پاسخ:**

```json
{
  "ok": true,
  "data": { ... },
  "meta": { "page": 1, "pageSize": 25, "total": 142, "requestId": "req_..." }
}
```

- **ساختار استاندارد خطا:**

```json
{
  "ok": false,
  "error": {
    "code": "WHITELIST_NOT_ALLOWED",
    "messageFa": "شما به این برنامه فروش دسترسی ندارید.",
    "details": []
  },
  "meta": { "requestId": "req_..." }
}
```

### کاتالوگ Endpointهای اصلی

| حوزه | متد و مسیر | مجوز | توضیح |
| --- | --- | --- | --- |
| **عمومی** | `GET /api/v1/public/models`, `GET /api/v1/public/announcements`, `GET /api/v1/public/dealers`, `GET /api/v1/public/sales-programs` | عمومی | نمایش فقط موارد `showOnSite=true` و منقضی‌نشده؛ بدون افشای `Circular` |
| **پورتال مشتری** | `GET /api/v1/me/overview`, `GET /api/v1/me/eligible-programs` | `CUSTOMER` | برنامه‌های مجاز بر مبنای وایت‌لیست |
| | `POST /api/v1/me/payments/initiate` | `CUSTOMER` | رزرو اتمیک ظرفیت + ایجاد تراکنش + لینک درگاه |
| | `GET /api/v1/me/contracts`, `POST /api/v1/me/contracts/:id/sign-session` | `CUSTOMER` | دریافت لینک امضای ایران‌ساین / Sandbox |
| | `POST /api/v1/me/cases/:id/documents`, `DELETE /api/v1/me/cases/:id/documents/:docId` | `CUSTOMER` | آپلود چندتصویری (فقط مرحله مدارک) و حذف تصویر ردشده |
| **وب‌هوک‌ها** | `POST /api/v1/webhooks/payment/:gateway`, `POST /api/v1/webhooks/esign/:provider` | امضای HMAC / Verify | پردازش امن و Idempotent بازگشت درگاه و ایران‌ساین |
| **کاتالوگ و اطلاعات پایه** | `CRUD /api/v1/admin/master-data/:entity`, `CRUD /api/v1/admin/vehicles`, `POST /api/v1/admin/vehicles/:id/specs/import`, `GET /api/v1/admin/vehicles/:id/specs/export` | `master_data:write` / `catalog:write` | مدیریت پویا + دانلود مجدد آخرین اکسل مشخصات فنی |
| **فروش و وایت‌لیست** | `CRUD /api/v1/admin/circulars`, `CRUD /api/v1/admin/sales-programs` | `sales_program:write` | مدیریت بخشنامه، برنامه فروش و پرداخت مرحله‌ای |
| | `POST /api/v1/admin/whitelist/import-preview`, `POST /api/v1/admin/whitelist/import-commit` | `whitelist:write` | پیش‌نمایش اعتبارسنجی اکسل و ثبت بدون تکرار |
| **مالی و حسابداری** | `GET /api/v1/admin/payments/reconciliation-queue` | `payment:reconcile` | صف اختصاصی کارتابل حسابداری |
| | `POST /api/v1/admin/payments/:id/approve`, `POST /api/v1/admin/payments/:id/reject` | `payment:reconcile` | تأیید/رد بانکی + تریگر خودکار Outbox قرارداد |
| | `POST /api/v1/admin/sales-cases/:id/invoice/calculate`, `POST /api/v1/admin/sales-cases/:id/invoice/issue` | `invoice:issue` | محاسبه سود/مالیات/بیمه/شماره‌گذاری و صدور PDF فاکتور |
| **قرارداد دیجیتال** | `CRUD /api/v1/admin/contract-templates`, `GET /api/v1/admin/contracts`, `POST /api/v1/admin/contracts/:id/manual-signed-upload`, `GET /api/v1/admin/contracts/quota` | `contract:manage` | کنترل نسخه، مانیتورینگ سهمیه و آپلود جایگزین Sandbox |
| **گمرک، کاردکس و شاسی** | `CRUD /api/v1/admin/numbering-rules`, `CRUD /api/v1/admin/customs-offices`, `POST /api/v1/admin/customs-offices/:id/declarations`, `CRUD /api/v1/admin/rahvar-kardex`, `CRUD /api/v1/admin/plate-centers` | `customs:write` | زیرساخت کامل گمرک و راهور |
| | `GET /api/v1/admin/chassis/template.xlsx`, `POST /api/v1/admin/chassis/import`, `POST /api/v1/admin/chassis/:id/pdi`, `POST /api/v1/admin/chassis/:id/attach-customs`, `POST /api/v1/admin/chassis/:id/issue-kardex`, `POST /api/v1/admin/chassis/:id/approve` | `chassis:write` | اکسل پویا با Dropdown + چک‌لیست ۴مرحله‌ای |
| **پرونده فروش و تحویل** | `GET /api/v1/admin/sales-cases`, `GET /api/v1/admin/sales-cases/:id` | `sales_case:read` | فیلتر و صفحه‌بندی پرسرعت |
| | `POST /api/v1/admin/sales-cases/:id/documents/:docId/review` | `case_doc:review` | تأیید/رد مستقل هر مدرک + SMS خودکار |
| | `POST /api/v1/admin/sales-cases/:id/assign-chassis`, `POST /api/v1/admin/sales-cases/:id/plating`, `POST /api/v1/admin/sales-cases/:id/deliver` | `sales_case:write` | تخصیص شاسی، ثبت پلاک/برگ سبز و تحویل |
| | `POST /api/v1/admin/sales-cases/:id/rollback`, `POST /api/v1/admin/sales-cases/:id/cancel` | `sales_case:rollback` / `cancel` | بازگشت مرحله و ابطال دوگانه با ارجاع مالی |
| | `GET /api/v1/admin/sales-cases/:id/kardex.pdf?variant=technical\|personal\|full` | `sales_case:read` | تولید PDF سه‌حالته کاردکس |
| **سازمانی و گزارش‌ها** | `POST /api/v1/admin/reports/export` (غیرهمزمان), `GET /api/v1/admin/jobs/:id`, `GET /api/v1/admin/audit-logs`, `CRUD /api/v1/admin/tickets`, `GET /api/v1/admin/recycle-bin`, `POST /api/v1/admin/recycle-bin/:entity/:id/restore` | مجوز متناظر | گزارش وزارت صمت/اتونوین، ممیزی، تیکتینگ و سطل بازیافت |
