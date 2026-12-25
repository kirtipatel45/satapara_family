
# SATAPARA PARIVAR – Kadva Patidar Digital Family Network

> **“એક પરિવાર, એક ઓળખ, એક નેટવર્ક”** *(One Family, One Identity, One Network)*

A complete, bilingual (**Gujarati + English**) community platform uniting all four interconnected applications on a single REST API and database:

1. **Backend API (`backend/`)** — Node.js, Express.js, TypeScript, Mongoose (MongoDB Atlas + automatic zero-download in-memory seed fallback), JWT Auth, Mobile OTP, Zod Validation, Swagger Docs, Duplicate Detection, PDFKit export, Excel (`.xlsx`) import/export, Cloudinary & Firebase Cloud Messaging adapters.
2. **Public Website (`web/`)** — React 18, Vite, TypeScript, Tailwind CSS, Redux Toolkit, React Router, Axios, Lucide React. Includes **all 17 pages** + Member Family Portal, Digital Family Tree, Dark Mode, Gujarati/English toggle, WhatsApp integration, and printable Family PDF cards.
3. **Super Admin Dashboard (`admin/`)** — React 18, Vite, TypeScript, Tailwind CSS, Recharts analytics (Growth Trend, Families by Village, Blood Group Distribution, Gender Breakdown), Pending Approvals queue with automated duplicate warnings, Excel import/export, Villages Master, Directory & Content moderation, Push Broadcast console, and Audit Logs.
4. **Android Mobile App (`mobile/`)** — React Native, Expo, TypeScript, NativeWind, React Navigation (Bottom Tabs + Stack), Redux Toolkit, AsyncStorage, Expo Notifications (FCM-ready).

---

## Project Structure

```text
family apk/
├── backend/      # REST API + Swagger UI (http://localhost:5000)
├── web/          # Public Website (http://localhost:5173)
├── admin/        # Super Admin Dashboard (http://localhost:5174)
├── mobile/       # React Native + Expo Android App
├── package.json  # Root convenience scripts
└── .env.example
```

---

## Quick Start

### 1. Install Dependencies
```bash
npm run install:backend
npm run install:web
npm run install:admin
npm run install:mobile
```

### 2. Run Everything Locally (No MongoDB Setup Required for Dev!)
By default, if `MONGODB_URI` is left empty in `backend/.env`, the backend boots immediately with a built-in **bilingual Gujarati + English in-memory seed store** covering 10 Gujarat villages, multi-generation families, matrimonial profiles, businesses, scholarships, blood donors, news, events, and gallery items.

Open three terminals:
```bash
# Terminal 1 – Backend API (Port 5000)
npm run dev:backend

# Terminal 2 – Public Website (Port 5173)
npm run dev:web

# Terminal 3 – Super Admin Dashboard (Port 5174)
npm run dev:admin
```

For the Android Mobile App:
```bash
# Terminal 4 – Expo Dev Server
npm run dev:mobile
```
*(Android emulator uses `http://10.0.2.2:5000/api/v1` automatically; on a physical phone, set `EXPO_PUBLIC_API_BASE_URL` in `mobile/.env` to your machine's LAN IP.)*

---

## URLs & Demo Credentials

| App | URL | Demo Credentials |
|---|---|---|
| **Public Website** | http://localhost:5173 | Member: `9825011001` / `Parivar@123` |
| **Super Admin Dashboard** | http://localhost:5174 | Admin: `9999999999` / `Admin@123` |
| **REST API Base** | http://localhost:5000/api/v1 | — |
| **Swagger API Docs** | http://localhost:5000/api/docs | — |

> **Dev-Mode OTP:** When requesting an OTP on Login or Register, the backend logs the 6-digit OTP to the terminal and returns `devOtp` in the API response so you can test the full OTP verification flow immediately without paid SMS credits.

---

## Switching to Production (MongoDB Atlas, Cloudinary, Firebase)

Copy each app's `.env.example` to `.env`:
- **`backend/.env`**: Set `MONGODB_URI` to your MongoDB Atlas connection string (the backend automatically seeds realistic bilingual data if the database is empty), set `JWT_SECRET`, `OTP_MODE=production`, Cloudinary keys, and Firebase Admin credentials.
- **`web/.env`** & **`admin/.env`**: Set `VITE_API_BASE_URL` to your deployed API URL.
- **`mobile/.env`**: Set `EXPO_PUBLIC_API_BASE_URL` to your deployed API URL.

---

## Build Production Bundles
```bash
npm run build:all
```

---

## Key Features Implemented

- **All 17 Public Pages**: Home, About Satapara Parivar, Village Directory, Family Directory, Family Details, Member Profile, Digital Family Tree, Matrimonial Directory, Education & Career, Business Directory, Blood Donor Directory, Community News, Events (with live RSVP), Gallery (with lightbox), Contact Us, Login (Password + Mobile OTP), Registration (OTP + Pending Admin Approval) + **My Family Portal**.
- **Duplicate Prevention**: Automated compound checks on `(primaryPhone)` and `(headName + surname + village)` for families, plus `(phone)` and `(fullName + dob)` for members — exposed at `POST /api/v1/families/check-duplicate`, `POST /api/v1/members/check-duplicate`, Registration form, and Super Admin Approval Queue.
- **PDF & Excel Integration**: Printable branded Family PDF (`GET /api/v1/families/:familyId/export-pdf`), full Excel directory export (`GET /api/v1/admin/exports/families-excel`), and duplicate-aware Excel bulk import (`POST /api/v1/admin/imports/families-excel`).
- **WhatsApp Integration**: One-tap WhatsApp deep links across Family Details, Member Profiles, Matrimonial biodatas, Businesses, and emergency Blood Donor cards.
- **Bilingual + Dark Mode**: Instant Gujarati ↔ English toggle and light/dark theme persisted across reloads.
"# satapara_family" 
