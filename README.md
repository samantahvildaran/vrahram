# VRAHRAM

VRAHRAM is a product-authenticity, sales, and agency-management system. It has three main parts: a Laravel API, an admin and agency panel, and a customer app for browsing products, placing orders, and verifying QR codes.

## Features

### Customer app (`vrahram-app`)

- Home page, product list, and product details
- Cart, checkout, and Mellat payment gateway
- Agency list on an Iran map
- Authenticity check by QR scan or serial number
- Customer registration and sign-in, profile, verification history, orders, notifications, and support
- About and contact pages
- Installable PWA

### Admin and agency panel (`vrahram-panel`)

- Admin dashboard and agency-scoped dashboard
- Product, category, feature, and workshop management
- Agency and agency-user management
- Customer and order management
- Production batches, serial generation, QR printing, and serial status changes
- Verification reports and suspicious cases
- Support, reports, roles, and permissions
- General, SMS, security, and payment settings
- Server-side agency data isolation

### Backend (`vrahram-backend`)

- Laravel REST API with Sanctum
- Roles and granular permissions
- Serial and QR token generation
- Database queue for batch serial generation
- MeliPayamak SMS for OTP
- Verification logs and suspicious-check detection

## Tech stack

| Layer | Technology |
| --- | --- |
| Customer app | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Panel | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Backend | PHP 8.3+, Laravel 13, Sanctum |
| Database | MySQL |
| SMS | MeliPayamak |
| Payments | Mellat payment gateway |

## Repository layout

```text
vrahram/
  vrahram-app/         Customer app, local port 5173
  vrahram-panel/       Admin and agency panel, local port 5174
  vrahram-backend/     Laravel API
  DEPLOYMENT.md        Deployment notes
  FINAL_RELEASE.md     Release notes
```

## Requirements

- Node.js 22 or newer
- PHP 8.3 or newer
- Composer 2
- MySQL 8 or newer
- A MeliPayamak account for live SMS
- A Mellat terminal for live payments

## Local setup

### 1. Backend

```bash
cd vrahram-backend
cp .env.example .env
composer install
php artisan key:generate
```

On Windows, use `copy` instead of `cp`.

Set these values in `vrahram-backend/.env`:

- MySQL connection
- Customer app and panel URLs
- Super Admin password in `VRAHRAM_SUPER_ADMIN_PASSWORD`
- MeliPayamak credentials, if needed

Then:

```bash
php artisan migrate --seed
php artisan serve
```

The API starts at `http://localhost:8000` by default.

Panel sign-in uses the Super Admin username. The default username is in `.env.example`. Set the password only in `.env`.

For serial generation in a real environment, also run the queue worker:

```bash
php artisan queue:work database --sleep=2 --tries=3 --timeout=120
```

### 2. Customer app

```bash
cd vrahram-app
cp .env.example .env
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

### 3. Panel

```bash
cd vrahram-panel
cp .env.example .env
npm install
npm run dev
```

The panel runs at `http://localhost:5174`.

## Environment variables

### Backend

| Variable | Purpose |
| --- | --- |
| `APP_URL` | Public API URL |
| `VRAHRAM_CUSTOMER_URL` | Customer app URL |
| `VRAHRAM_PANEL_URL` | Panel URL |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins |
| `DB_*` | MySQL connection |
| `VRAHRAM_SUPER_ADMIN_USERNAME` | Super Admin username |
| `VRAHRAM_SUPER_ADMIN_PASSWORD` | Super Admin password |
| `VRAHRAM_SUPER_ADMIN_MOBILE` | Super Admin mobile number |
| `MELIPAYAMAK_TEST_MODE` | SMS test mode |
| `MELIPAYAMAK_USERNAME` | MeliPayamak username |
| `MELIPAYAMAK_PASSWORD` | MeliPayamak password |
| `MELIPAYAMAK_OTP_PATTERN` | OTP pattern code |
| `VRAHRAM_BATCH_GENERATION_ASYNC` | Asynchronous serial generation |

### Frontends

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API URL, usually `http://localhost:8000/api` locally |
| `VITE_API_MEDIA_URL` | Media URL, if needed |

Keep real values only in `.env`.

## Main routes

### Customer app

| Route | Page |
| --- | --- |
| `/` | Home |
| `/products` | Products |
| `/cart` | Cart |
| `/verify` | Authenticity check |
| `/scanner` | QR scanner |
| `/agencies` | Agencies |
| `/auth` | Sign in and registration |
| `/orders` | Orders |
| `/support` | Support |

### Admin panel

| Route | Page |
| --- | --- |
| `/admin/dashboard` | Dashboard |
| `/admin/products/list` | Products |
| `/admin/agencies/list` | Agencies |
| `/admin/production/batches` | Production batches |
| `/admin/production/serials` | Serials |
| `/admin/production/print` | QR printing |
| `/admin/orders` | Orders |
| `/admin/verifications` | Verifications |
| `/admin/settings/payment` | Payment settings |

Agency users are sent to `/agency/...` after sign-in and can see only that agency's data.

## API

Public examples:

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/login/send-otp` | Send a panel sign-in code |
| POST | `/api/verify/token` | Verify a QR token |
| POST | `/api/verify/serial` | Verify a serial number |
| GET | `/api/app/products` | Customer product list |
| POST | `/api/app/login` | Customer sign-in |
| POST | `/api/payments/mellat/callback` | Mellat payment callback |

Admin routes use the `/api/admin` prefix. Agency routes use the `/api/agency` prefix. The full list is in `vrahram-backend/routes/api.php`.

Protected requests require:

```http
Authorization: Bearer <token>
Accept: application/json
```

## Production build

Backend:

```bash
cd vrahram-backend
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan db:seed --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
```

The document root must point to `vrahram-backend/public`.

Customer app and panel:

```bash
npm ci
npm run build
```

Each frontend build is written to that project's `dist` folder. React routes need a fallback to `index.html`.

Deployment, queue, backup, and release notes are in `DEPLOYMENT.md`.

## Tests

```bash
cd vrahram-backend
php artisan test
```

Frontends:

```bash
npm run lint
npm run build
```

## Security

- Do not commit `.env` files or database dumps.
- Keep the Super Admin, SMS, and payment credentials on the server only.
- Change the Super Admin password after installation.
- Set `APP_DEBUG=false` and enable HTTPS in production.
- Store database backups outside the main server.
