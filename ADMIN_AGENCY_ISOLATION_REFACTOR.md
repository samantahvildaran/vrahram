# VRAHRAM — Final Admin / Agency Isolation Refactor

قبل از هر تغییری این دو فایل را کامل بخوان:

```text
PROJECT_PROGRESS.md
DEPLOYMENT.md
```

سیستم VRAHRAM در حال حاضر تقریباً کامل پیاده‌سازی شده است.

این یک پروژه جدید یا مرحله بازسازی Backend نیست.

**هیچ Feature موجودی را از صفر نساز.**

هدف این Session فقط:

> تفکیک معماری Admin و Agency در Frontend Route و Backend API بدون شکستن قابلیت‌های موجود.

---

# وضعیت فعلی که باید حفظ شود

این موارد قبلاً پیاده‌سازی و تست شده‌اند و نباید Rebuild شوند:

```text
Authentication / Sanctum
RBAC
Roles
Permissions
Super Admin bypass
Agency isolation
Products
Categories
Agencies
Agency Users
Customers

Production Batches
Serial Generation
Secure Verification Tokens
QR Generation
QR Print

Verification
Verification Logs
Suspicious Detection
Rate Limiting

Customer App
Customer Authentication
QR Scanner
Manual Verification

Support
Support Messages

MeliPayamak integration

Notifications

Dashboard
Reports
Settings
Audit Logs

Database Queue
PWA
Security Headers
Persian Validation Errors
```

Backend test suite فعلی باید بعد از Refactor همچنان PASS باشد.

---

# تصمیم معماری جدید و نهایی

ما همچنان فقط یک Panel داریم:

```text
vrahram-panel
```

اما دو Context مستقل خواهیم داشت:

```text
/admin/*
/agency/*
```

Backend نیز باید دقیقاً همین تفکیک را داشته باشد:

```text
/api/admin/*
/api/agency/*
/api/app/*
```

`/api/app/*` مربوط به Customer App است و تا جای ممکن نباید تغییر کند.

---

# نکته بسیار مهم

هدف این تغییر صرفاً زیبایی URL نیست.

هدف:

```text
Admin Context
≠
Agency Context
```

است.

حتی اگر Permission مشابهی داشته باشند، Data Scope آنها متفاوت است.

مثلاً:

```text
serials.view
```

برای Admin:

```text
مشاهده سریال‌های مجاز در سطح سیستم
```

برای Agency:

```text
مشاهده فقط سریال‌های همان نمایندگی
```

Permission هرگز جایگزین Agency Scope نمی‌شود.

---

# Frontend Route Architecture

## Admin Routes

تمام صفحات مدیریتی اصلی به `/admin/*` منتقل شوند.

ساختار هدف:

```text
/admin/dashboard

/admin/products
/admin/products/list
/admin/products/new
/admin/products/:id/edit

/admin/products/categories
/admin/products/categories/list
/admin/products/categories/new
/admin/products/categories/:id/edit

/admin/agencies
/admin/agencies/list
/admin/agencies/new
/admin/agencies/:id/edit
/admin/agencies/:id/users

/admin/customers
/admin/customers/list
/admin/customers/:id

/admin/production/batches
/admin/production/batches/new
/admin/production/batches/:id

/admin/production/serials
/admin/production/generate
/admin/production/print

/admin/verifications
/admin/verifications/suspicious

/admin/support
/admin/support/:id

/admin/reports/production
/admin/reports/verifications
/admin/reports/agencies

/admin/access/users
/admin/access/roles
/admin/access/permissions

/admin/settings/general
/admin/settings/sms
/admin/settings/security
/admin/settings/activity-logs
```

لازم نیست دقیقاً Folder Structure را مطابق URL بسازی اگر معماری فعلی تمیزتر است.

اما Route عمومی نهایی باید Namespace داشته باشد.

---

# Agency Routes

برای نمایندگی Routeهای مستقل ایجاد کن:

```text
/agency/dashboard

/agency/products

/agency/production/batches
/agency/production/serials
/agency/production/print

/agency/verifications
/agency/verifications/suspicious

/agency/profile
/agency/users

/agency/customers

/agency/support
/agency/support/:id

/agency/reports
```

Agency نباید وارد Routeهای `/admin/*` شود حتی اگر URL را دستی وارد کند.

---

# Login Redirect

Login مشترک فعلی حفظ شود.

بعد از Login:

```text
super_admin
→ /admin/dashboard

admin
→ /admin/dashboard

agency
→ /agency/dashboard
```

برای Support:

Context مناسب معماری موجود را تعیین کن.

اگر Support یک Panel Operator سیستمی است:

```text
support
→ /admin/support
```

Permissionهایش همچنان محدود بمانند.

---

# Route Guards

صرفاً Sidebar را مخفی نکن.

Frontend Route Guard هم باید Context را بررسی کند.

مثلاً:

```text
/admin/*
```

فقط برای:

```text
super_admin
admin
support در Routeهای مجاز
```

و:

```text
/agency/*
```

فقط برای Agency Context.

اگر Agency مستقیم وارد:

```text
/admin/products
```

شد:

نباید Page Render شود.

به Route مناسب Redirect یا Access Denied شود.

---

# Sidebar

Sidebar فعلی دو ستونه VRAHRAM حفظ شود.

Component را Duplicate نکن مگر دلیل فنی واضح وجود داشته باشد.

بهتر است Config جدا داشته باشیم:

```ts
adminCategories
agencyCategories
```

---

# Admin Sidebar

همان منوهای مدیریتی فعلی:

```text
داشبورد

محصولات
├── لیست محصولات
├── افزودن محصول
└── دسته‌بندی‌ها

تولید و سریال
├── سری‌های تولید
├── سریال‌ها
├── تولید سریال و QR
└── خروجی چاپ

استعلام‌ها
├── همه استعلام‌ها
└── موارد مشکوک

نمایندگی‌ها
├── لیست نمایندگی‌ها
├── افزودن نمایندگی
└── کاربران نمایندگی

مشتریان

پشتیبانی

گزارش‌ها

مدیریت دسترسی
├── کاربران پنل
├── نقش‌ها
└── سطوح دسترسی

تنظیمات
├── تنظیمات عمومی
├── تنظیمات پیامک
├── تنظیمات امنیت
└── لاگ فعالیت‌ها
```

Permission Filtering فعلی حفظ شود.

---

# Agency Sidebar

Agency Sidebar:

```text
داشبورد

محصولات
└── لیست محصولات

تولید و سریال
├── سری‌های تولید
├── سریال‌ها
└── خروجی چاپ

استعلام‌ها
├── همه استعلام‌ها
└── موارد مشکوک

نمایندگی من
├── اطلاعات نمایندگی
└── کاربران نمایندگی

مشتریان

پشتیبانی

گزارش‌ها
```

هر Menu همچنان Permission Check داشته باشد.

---

# Backend API Namespace

Routeهای مدیریتی جدید باید زیر:

```text
/api/admin/*
```

باشند.

Routeهای نمایندگی:

```text
/api/agency/*
```

و Customer App:

```text
/api/app/*
```

---

# Admin API

ساختار هدف:

```text
/api/admin/dashboard

/api/admin/products
/api/admin/categories

/api/admin/agencies
/api/admin/agencies/{agency}/users

/api/admin/customers

/api/admin/batches
/api/admin/serials
/api/admin/serial-generation
/api/admin/qr-export

/api/admin/verifications
/api/admin/verifications/suspicious

/api/admin/support

/api/admin/reports/production
/api/admin/reports/verifications
/api/admin/reports/agencies

/api/admin/users
/api/admin/roles
/api/admin/permissions

/api/admin/settings
/api/admin/audit-logs
```

Admin همچنان Permissionهای فعلی را رعایت کند.

Super Admin bypass فعلی را خراب نکن.

---

# Agency API

ساختار هدف:

```text
/api/agency/dashboard

/api/agency/profile

/api/agency/products

/api/agency/batches
/api/agency/serials
/api/agency/qr-export

/api/agency/verifications
/api/agency/verifications/suspicious

/api/agency/users

/api/agency/customers

/api/agency/support

/api/agency/reports
```

---

# CRITICAL — Agency Scope

هیچ `/api/agency/*` Endpoint نباید Agency ID را برای تعیین Scope از Client بگیرد.

ممنوع:

```text
GET /api/agency/serials?agency_id=5
```

ممنوع:

```text
GET /api/agency/agencies/5/serials
```

ممنوع:

```json
{
  "agency_id": 5
}
```

برای تعیین Scope.

Agency جاری فقط باید از Authenticated User مشخص شود:

```php
$request->user()->agency_id
```

---

# Agency Query Rule

تمام Queryهای Agency باید Server-Side Scoped باشند.

مفهومی:

```php
$agencyId = $request->user()->agency_id;

Serial::query()
    ->where('agency_id', $agencyId);
```

همین اصل برای:

```text
Batches
Serials
Verification Logs
Customers
Agency Users
Support Requests
Reports
Dashboard Aggregates
```

رعایت شود.

---

# Cross-Agency Leakage

این مورد حیاتی است.

سیستم فعلی قبلاً Agency Isolation دارد.

Refactor جدید نباید آن را ضعیف کند.

حتماً Testهای زیر وجود داشته باشند:

```text
Agency A
Agency B
```

Agency A نباید بتواند Resource متعلق به Agency B را از هیچ‌کدام از APIهای زیر بگیرد:

```text
Batch
Serial
Verification
Customer
Agency User
Support Request
Dashboard aggregate
Report
```

برای Resource خارج از Scope ترجیحاً:

```text
404
```

برگردان.

وجود Resource متعلق به Agency دیگر را Leak نکن.

---

# Important: Business Logic Duplication ممنوع

Controller می‌تواند جدا باشد:

```text
Admin\SerialController
Agency\SerialController
```

اما Business Logic را Duplicate نکن.

استفاده کن از:

```text
SerialService
BatchService
VerificationService
ProductService
SupportService
ReportService
```

یا Serviceهای فعلی پروژه.

مثال:

```text
Admin SerialController
        ↓
    SerialService
        ↑
Agency SerialController
```

Admin و Agency فقط:

```text
Authorization
Scope
Request Validation
Response Shape
```

متفاوت دارند.

---

# API Responses

لازم نیست Admin و Agency Response دقیقاً یکسان باشد.

Agency فقط اطلاعات لازم خودش را دریافت کند.

اطلاعات داخلی مثل:

```text
internal security metadata
audit metadata
system-level agency information
sensitive configuration
internal operator information
```

بی‌دلیل وارد Agency API نشود.

---

# Existing Verification Engine

Verification Engine فعلی را Rebuild نکن.

موارد زیر باید دست‌نخورده بماند:

```text
Secure Token
Token Hash Lookup
Token Ciphertext
QR
Verification Log
Suspicious Detection
Rate Limit
Anti Enumeration
Serial Lifecycle
Batch Lifecycle
```

Public Customer verification route نیز نباید به Admin/Agency Scope وابسته شود.

---

# Existing Customer App

`vrahram-app` در این Session موضوع Refactor نیست مگر اینکه Route/API تغییر Admin/Agency روی آن اثر مستقیم داشته باشد.

این موارد را خراب نکن:

```text
QR Scanner
Manual Verification
Customer Login
Profile
Verification History
Support
Notifications
PWA
```

---

# Queue

ساختار Queue فعلی حفظ شود.

طبق معماری موجود:

```text
Local
→ Immediate generation permitted

Production
→ Database Queue
```

Production behavior را تغییر نده.

`VRAHRAM_BATCH_GENERATION_ASYNC=true`

باید همچنان معتبر باشد.

---

# Database

Database فعلی را Rebuild نکن.

Migrationهای فعلی اجرا شده‌اند.

این Session نباید Schema را بدون ضرورت تغییر دهد.

Tables فعلی:

```text
users

access_roles
access_permissions
access_role_user
access_permission_role

agencies
product_categories
products
vrahram_customers

production_batches
serials
verification_logs

support_requests
support_messages

sms_logs
notifications / customer notification state

audit_logs
settings

personal_access_tokens
jobs / queue-related tables where currently defined
```

اگر Migration جدید واقعاً لازم شد:

* destructive نباشد
* دلیلش را Document کن
* Fresh migration/test را بررسی کن

---

# Existing Tests

هیچ Test موجودی را صرفاً برای سبز شدن Build حذف نکن.

بعد از Refactor:

```text
php artisan test
```

باید PASS باشد.

Cross-agency tests را توسعه بده.

حداقل تست کن:

```text
Admin → Admin API
Agency → Agency API
Agency → Admin API = DENIED
Admin → Agency-only context where inappropriate = DENIED/NOT USED
Agency A → Agency B resource = DENIED
Super Admin → Admin API = ALLOWED
Support → only permitted Admin APIs
Unauthenticated → protected APIs = 401
```

---

# Frontend Verification

بعد از تغییر:

```text
cd vrahram-panel
npm run build
```

باید PASS باشد.

اگر Routeهای قدیمی Frontend دیگر استفاده نمی‌شوند:

ابتدا Referenceها را پیدا کن.

سپس آنها را حذف یا Redirect کن.

Duplicate Route باقی نگذار.

---

# Backend Route Cleanup

پس از ایجاد:

```text
/api/admin/*
/api/agency/*
```

Routeهای موقت یا قدیمی با Business Purpose مشابه را بررسی کن.

مثلاً اگر:

```text
/api/vrahram/serials
```

هنوز وجود دارد و دیگر مصرف نمی‌شود:

* Referenceها را بررسی کن.
* Testها را Update کن.
* در صورت امن بودن حذفش کن.

دو API موازی برای یک Feature باقی نگذار.

---

# Compatibility

اگر تغییر کامل Routeها باعث شکستن Frontend فعلی می‌شود:

Refactor را End-to-End انجام بده.

یعنی:

```text
Backend Route
Frontend API Client
Frontend Route
Tests
```

همه با هم Update شوند.

Compatibility Layer دائمی نساز.

Temporary redirect فقط اگر واقعاً برای Migration لازم است.

---

# Do Not Do

در این Session انجام نده:

```text
❌ بازنویسی Products
❌ بازنویسی Serial Generator
❌ بازنویسی QR
❌ بازنویسی Verification
❌ بازنویسی Customer App
❌ بازنویسی SMS
❌ طراحی Database جدید
❌ تعویض Laravel
❌ تعویض MySQL
❌ تعویض React/Vite
❌ تعویض IRANYekan
❌ اضافه کردن Redis بدون نیاز
❌ تغییر UI کلی پنل
```

این یک **Architecture Isolation Refactor** است، نه Feature Rewrite.

---

# Execution Order

به این ترتیب انجام بده:

```text
1. Read PROJECT_PROGRESS.md
2. Audit active frontend routes
3. Audit active backend API routes
4. Map current routes to Admin / Agency / App contexts
5. Implement backend namespaces
6. Implement Agency context enforcement
7. Update backend tests
8. Implement frontend namespaces
9. Implement login redirects
10. Split Sidebar configs
11. Update API clients
12. Remove obsolete duplicate routes
13. Run Laravel tests
14. Run Panel build
15. Review route:list
16. Update PROJECT_PROGRESS.md
17. STOP
```

---

# Definition of Done

فقط وقتی تمام موارد زیر واقعی PASS شدند کار را کامل اعلام کن:

```text
[ ] /admin/* frontend namespace exists
[ ] /agency/* frontend namespace exists

[ ] /api/admin/* backend namespace exists
[ ] /api/agency/* backend namespace exists

[ ] /api/app/* customer API remains functional

[ ] Admin login redirects correctly
[ ] Agency login redirects correctly
[ ] Support login redirects correctly

[ ] Admin Sidebar context works
[ ] Agency Sidebar context works

[ ] Agency cannot access /admin/*
[ ] Admin route guards work

[ ] Agency scope comes only from authenticated user
[ ] Request-supplied agency_id cannot broaden scope

[ ] Cross-agency Batch access blocked
[ ] Cross-agency Serial access blocked
[ ] Cross-agency Verification access blocked
[ ] Cross-agency Customer access blocked
[ ] Cross-agency User access blocked
[ ] Cross-agency Support access blocked
[ ] Cross-agency Reports blocked

[ ] Existing Serial/QR engine still works
[ ] Existing Customer App still works
[ ] Existing Queue architecture remains intact

[ ] php artisan test PASS
[ ] npm run build in vrahram-panel PASS
[ ] php artisan route:list reviewed

[ ] no duplicate obsolete API architecture remains
```

---

# PROJECT_PROGRESS.md

در پایان یک Section جدید اضافه کن:

```text
## Admin / Agency Isolation Refactor

[ ] Admin frontend namespace
[ ] Agency frontend namespace
[ ] Admin API namespace
[ ] Agency API namespace
[ ] Role/context route guards
[ ] Role-based login redirect
[ ] Admin Sidebar context
[ ] Agency Sidebar context
[ ] Agency server-side scope
[ ] Cross-agency tests
[ ] API client migration
[ ] Obsolete route cleanup
[ ] Laravel tests pass
[ ] Panel build passes
[ ] Route audit passes
```

فقط موارد تست‌شده را `[x]` کن.

---

# Agent Handoff

در انتها دقیقاً بنویس:

```text
## Completed

## Files Created

## Files Modified

## Files Deleted

## Frontend Routes Added

## Frontend Routes Removed

## Backend Routes Added

## Backend Routes Removed

## Tests Added / Updated

## Migration Changes
None / exact details

## php artisan test
PASS / FAIL
Tests:
Assertions:

## Panel Build
PASS / FAIL

## Known Issues

## NEXT AGENT START HERE
```

---

# Critical Final Instruction

سیستم فعلی Feature Complete است.

بنابراین اولویت اصلی:

```text
DO NOT BREAK EXISTING FUNCTIONALITY.
```

هر تغییری که باعث Regression شود باید قبل از پایان Session اصلاح شود.

Dev Serverها را اجرا نکن.

کاربر Dev Serverها را مدیریت می‌کند.

بعد از پایان Refactor، Test و Build و Update کردن `PROJECT_PROGRESS.md`:

**STOP.**

Feature جدیدی شروع نکن.
