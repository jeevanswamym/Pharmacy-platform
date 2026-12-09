# Pharmacy Inventory & Customer Search Platform

A complete full-stack pharmacy management platform built with **NestJS** (backend) and **Flutter** (frontend) that runs as both a **Web App** and **Android APK** from a single codebase.

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌────────────────────┐
│   Flutter App   │────▶│   NestJS API     │────▶│  PostgreSQL + Redis│
│  (Web + Android)│     │   (REST + JWT)   │     │  (TypeORM)         │
└─────────────────┘     └──────────────────┘     └────────────────────┘
                              │
                              ▼
                      ┌──────────────────┐
                      │   Integrations   │
                      │ Google Maps, FCM,│
                      │ AWS S3 (optional)│
                      └──────────────────┘
```

## 🎨 Design System — Two Themes

### Theme 1: Glacier Mint (Customer Side)
| Property | Value |
|----------|-------|
| Primary | `#6EE7B7` (mint green) |
| Primary Dark | `#10B981` |
| Secondary | `#D4F1F4` (icy blue) |
| Accent (CTA) | `#0EA5A4` (deep teal) |
| Background | `#F0FDFA` (pale mint) |
| Surface | `#FFFFFF` |
| Text Primary | `#0F172A` |
| Text Muted | `#64748B` |
| Error | `#EF4444` |
| Success | `#22C55E` |
| Border Radius | 16px |
| Font | Inter |

**Used for:** Customer login, medicine search, availability, nearby pharmacies map, pharmacy detail

---

### Theme 2: Warm Porcelain (Pharmacist Side)
| Property | Value |
|----------|-------|
| Primary | `#E8D5C4` (porcelain cream) |
| Primary Dark | `#C89B7B` (warm tan) |
| Secondary | `#FBF7F0` (warm ivory) |
| Accent (CTA) | `#B87333` (copper) |
| Background | `#FDF9F4` |
| Surface | `#FFFFFF` |
| Text Primary | `#3E2C23` |
| Text Muted | `#8B6F5E` |
| Error | `#D9776A` |
| Success | `#7BAE7F` |
| Warning | `#E0A458` |
| Border Radius | 14px |
| Font | Inter |

**Used for:** Pharmacist login, dashboard, stock management, expiry monitor, low stock alerts, stock update form

---

## 📦 Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Flutter 3.x (Dart) — Web + Android |
| **Backend** | Node.js 20 + NestJS 10 |
| **Database** | PostgreSQL 15 + TypeORM |
| **Caching** | Redis 7 |
| **Maps** | Google Maps API |
| **Notifications** | Firebase Cloud Messaging (FCM) |
| **File Storage** | AWS S3 (optional) |
| **Auth** | JWT (access tokens) + bcrypt |
| **Containerization** | Docker + Docker Compose |

---

## 🗄️ Database Schema

### Tables (7 total)

| Table | Description |
|-------|-------------|
| `customers` | Customer accounts (id, full_name, email, phone, password_hash, created_at) |
| `pharmacists` | Pharmacist accounts with pharmacy linkage (id, pharmacy_id, full_name, license_number, email, password_hash, role) |
| `pharmacies` | Pharmacy locations with geospatial data (id, name, address, latitude, longitude, phone, is_active) — **index on (latitude, longitude)** |
| `medicines` | Medicine catalog (id, brand_name, generic_name, manufacturer, form, strength, requires_rx) |
| `inventory` | Pharmacy-medicine stock (id, pharmacy_id, medicine_id, quantity_on_hand, low_stock_threshold) — **unique on (pharmacy_id, medicine_id)** |
| `batches` | Medicine batches with expiry (id, inventory_id, batch_number, quantity, expiry_date, created_at) — **index on expiry_date** |
| `stock_alerts` | Alerts for low stock & expiry (id, pharmacy_id, inventory_id, alert_type CHECK IN ('LOW_STOCK','EXPIRY'), message, is_resolved, created_at) |

---

## 🔌 API Routes

### Customer (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/customer/login` | Customer login |
| POST | `/api/auth/customer/register` | Customer registration |
| GET | `/api/medicines/search?q={query}` | Search medicines (min 2 chars) |
| GET | `/api/pharmacies/nearby?lat={lat}&lng={lng}&radius={km}&medicineId={id}` | Find nearby pharmacies with optional medicine filter |
| GET | `/api/pharmacies/{id}/stock?medicineId={id}` | Get pharmacy stock for a medicine |

### Pharmacist (JWT Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/pharmacist/login` | Pharmacist login |
| POST | `/api/auth/pharmacist/register` | Register pharmacist (ADMIN only) |
| GET | `/api/auth/pharmacist/me` | Get current pharmacist profile |
| GET | `/api/pharmacist/inventory` | Get pharmacy inventory with batches |
| POST | `/api/pharmacist/inventory/batch` | Add new batch |
| PATCH | `/api/pharmacist/inventory/batch/{id}` | Update batch |
| GET | `/api/pharmacist/alerts?type={EXPIRY\|LOW_STOCK}&resolved={true\|false}` | Get alerts |
| GET | `/api/pharmacist/alerts/summary` | Get unresolved alert counts |
| PATCH | `/api/pharmacist/alerts/{id}/resolve` | Resolve alert |
| GET | `/api/pharmacist/inventory/expiry/check?days={30}` | Trigger expiry check |

---

## ⚙️ Business Logic

### Expiry Monitoring (Daily Cron @ Midnight)
```sql
SELECT * FROM batches 
WHERE expiry_date <= CURRENT_DATE + 30 
AND quantity > 0;
```
→ Creates `stock_alerts` with `alert_type = 'EXPIRY'`

### Low Stock Alerts (Triggered on Inventory Update)
```sql
IF inventory.quantity_on_hand < inventory.low_stock_threshold THEN
  INSERT INTO stock_alerts (alert_type = 'LOW_STOCK');
END IF;
```

### Availability Check
Only returns pharmacies where `inventory.quantity_on_hand > 0` for the searched medicine.

### Nearby Search
Uses **Haversine formula** with latitude/longitude index for efficient geospatial queries.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 20+** and **npm**
- **Flutter 3.19+** (with Dart 3.3+)
- **Docker** and **Docker Compose**
- **PostgreSQL 15** (or use Docker)
- **Redis 7** (or use Docker)

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Edit .env with your configuration

# Start PostgreSQL + Redis via Docker
docker-compose up -d postgres redis

# Run migrations
npm run migration:run

# Seed database with test data
npm run seed

# Start development server
npm run start:dev
```

Backend runs at `http://localhost:3000`
Swagger docs at `http://localhost:3000/api/docs`

### 2. Frontend Setup

```bash
cd frontend

# Get dependencies
flutter pub get

# Run on Chrome (Web)
flutter run -d chrome

# Run on Android (requires device/emulator)
flutter run -d android
```

### 3. Full Stack with Docker Compose

```bash
# From project root
docker-compose up --build
```

This starts:
- PostgreSQL on port 5432
- Redis on port 6379
- Backend on port 3000

---

## 🔧 Configuration

### Backend Environment Variables (`.env`)

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=pharmacy_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Google Maps API
GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# Firebase Cloud Messaging
FCM_SERVER_KEY=your-fcm-server-key

# AWS S3 (Optional)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
AWS_S3_BUCKET=

# App
PORT=3000
NODE_ENV=development
```

### Frontend API Base URL
Edit `lib/core/api/api_client.dart`:
```dart
static const String baseUrl = 'http://localhost:3000/api';
// For Android emulator, use: http://10.0.2.2:3000/api
// For physical device, use your machine's LAN IP
```

---

## 📱 Build & Deploy

### Flutter Web (Firebase Hosting / Vercel / Netlify)

```bash
cd frontend

# Build for web
flutter build web --release

# Output in build/web/
# Deploy build/web/ to your hosting provider
```

**Firebase Hosting:**
```bash
firebase init hosting
# Public directory: build/web
firebase deploy
```

**Vercel:**
```bash
vercel --prod build/web
```

### Android APK

```bash
cd frontend

# Build release APK
flutter build apk --release

# Output: build/app/outputs/flutter-apk/app-release.apk
```

### Android App Bundle (Play Store)

```bash
flutter build appbundle --release
# Output: build/app/outputs/bundle/release/app-release.aab
```

### Backend Docker Production

```bash
cd backend

# Build image
docker build -t pharmacy-backend .

# Run with production env
docker run -d \
  -p 3000:3000 \
  -e DATABASE_HOST=your-db-host \
  -e DATABASE_PASSWORD=your-db-password \
  -e JWT_SECRET=your-production-secret \
  -e NODE_ENV=production \
  pharmacy-backend
```

---

## 🧪 Test Accounts (After Seeding)

| Role | Email | Password |
|------|-------|----------|
| Customer | john@example.com | password123 |
| Customer | jane@example.com | password123 |
| Pharmacist (Admin) | alice@centralpharmacy.com | password123 |
| Pharmacist | bob@greenfieldpharmacy.com | password123 |
| Pharmacist | carol@sunrisepharmacy.com | password123 |

---

## 📁 Project Structure

### Backend (`/backend`)
```
src/
├── main.ts                    # App entry point
├── app.module.ts              # Root module
├── config/
│   └── data-source.ts         # TypeORM data source for migrations
├── database/
│   ├── migrations/
│   │   └── 1700000000000-InitialSchema.ts
│   └── seeds/
│       └── run-seeds.ts       # Seed script
├── modules/
│   ├── auth/                  # JWT auth (customer + pharmacist)
│   ├── medicines/             # Medicine search & management
│   ├── pharmacies/            # Pharmacy CRUD + nearby search
│   ├── inventory/             # Stock management + batches
│   └── alerts/                # Low stock & expiry alerts
└── common/                    # Guards, decorators, filters
```

### Frontend (`/frontend`)
```
lib/
├── main.dart                  # App entry with providers
├── core/
│   ├── api/
│   │   └── api_client.dart    # HTTP client with auth
│   ├── auth/
│   │   └── auth_provider.dart # Auth state management
│   └── theme/
│       ├── app_colors.dart    # Color constants for both themes
│       ├── glacier_mint_theme.dart      # ThemeData for customers
│       ├── warm_porcelain_theme.dart  # ThemeData for pharmacists
│       └── theme_controller.dart      # Role-based theme switcher
├── models/                    # Data models (Customer, Pharmacist, Pharmacy, Medicine, Inventory, Batch, StockAlert)
├── screens/
│   ├── auth/
│   │   ├── customer_login_screen.dart
│   │   └── pharmacist_login_screen.dart
│   ├── customer/              # Glacier Mint theme
│   │   ├── medicine_search_screen.dart
│   │   ├── availability_screen.dart
│   │   ├── nearby_pharmacies_map.dart
│   │   └── pharmacy_detail_screen.dart
│   └── pharmacist/            # Warm Porcelain theme
│       ├── dashboard_screen.dart
│       ├── stock_management_screen.dart
│       ├── expiry_monitor_screen.dart
│       ├── low_stock_alerts_screen.dart
│       └── stock_update_form.dart
└── widgets/                   # Reusable themed components
    ├── themed_card.dart
    ├── alert_badge.dart
    ├── primary_button.dart
    └── search_bar_field.dart
```

---

## 🔐 Security Considerations

- **Passwords**: Bcrypt hashed (cost factor 10)
- **JWT**: HS256 with configurable secret, 24h expiry
- **CORS**: Configured for development; restrict in production
- **Rate Limiting**: Add `@nestjs/throttler` for production
- **HTTPS**: Required for production (use reverse proxy like nginx)
- **Secrets**: Never commit `.env`; use Docker secrets or vault

---

## 🧪 Testing

### Backend
```bash
cd backend
npm run test        # Unit tests
npm run test:e2e    # E2E tests
npm run test:cov    # Coverage report
```

### Frontend
```bash
cd frontend
flutter test        # Unit/widget tests
flutter drive       # Integration tests
```

---

## 📝 Development Workflow

1. **Backend changes**: Modify NestJS modules, run `npm run migration:generate` for schema changes
2. **Frontend changes**: Hot reload works for both Web and Android
3. **Shared types**: Consider generating Dart models from OpenAPI spec (Swagger)
4. **Theme updates**: Modify `app_colors.dart` and theme files; all widgets use `Theme.of(context)`

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Migration fails | Ensure PostgreSQL is running; check `DATABASE_*` env vars |
| Flutter web CORS errors | Backend CORS allows all origins in dev; configure for prod |
| Android can't reach backend | Use `10.0.2.2` instead of `localhost` for emulator |
| Google Maps not showing | Verify `GOOGLE_MAPS_API_KEY` is set and Maps SDK enabled |
| FCM notifications not working | Check `FCM_SERVER_KEY` and device tokens |
| Theme not switching | Ensure `ThemeController` is provided at app root |

---

## 📄 License

MIT License — feel free to use for commercial or personal projects.

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📞 Support

For issues and questions:
- Open a GitHub issue
- Check existing issues for solutions
- Review the API docs at `/api/docs` when backend is running

---

**Built with ❤️ using NestJS + Flutter**