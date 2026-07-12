# 🌳 EcoSphere ESG Management Platform

Welcome to **EcoSphere**, an enterprise-grade ESG (Environmental, Social, and Governance) management platform built for the **Odoo Hackathon 2026**. 

EcoSphere provides organizations with a unified, visually rich, and highly interactive intelligence hub to track sustainability goals, carbon footprints, corporate social responsibility (CSR) programs, compliance audits, and gamified sustainability challenges.

---

## 🚀 Key Features & Modules

### 1. 📊 Dashboard (Executive Overview)
- **Sustainability KPI Cards**: Real-time summaries of carbon indices, volunteer hours, and compliance rates.
- **Carbon Trends**: Interactive line/area charts visualizing weekly emissions data.
- **Goal Completion Triggers**: Fast circular progress visualization showing the completion status of key ESG initiatives.

### 2. 🌲 Environmental Stewardship
- **Emission Factors**: Reference database to log factors for fuel, electricity, travel, and logistics.
- **Product ESG Profiles**: Catalog detailing product SKUs, carbon footprints, water usage estimates, and recyclability percentages.
- **Carbon Transactions**: Ledger recording emission logs, carbon offsets, and credit purchases.
- **Environmental Goals**: Goal tracker specifying targets, departments, deadlines, and status updates.

### 3. 👥 Social Responsibility
- **CSR Activities**: Campaigns calendar (e.g. tree plantations, blood donation, beach cleanups) with volunteer counters.
- **Employee Participation**: Audit log to view, edit, approve, or reject employee CSR submissions.
- **Diversity Dashboard**: Interactive bar and pie charts visualizing age brackets, gender distribution, and ethnic representation across departments.

### 4. ⚖️ Governance & Compliance
- **Policies**: Repository of organizational policies with automated employee signature and acknowledgement tracking.
- **Audits Registry**: Log tracking compliance audits, assigned auditors, findings summaries, and statuses.
- **Compliance Issues**: Issue reporting system to document, categorize, prioritize, and resolve compliance vulnerabilities.

### 5. 🎮 ESG Gamification
- **Challenges**: Time-bound eco-challenges (e.g. "Bike to Work Week", "Zero Paper Month") with XP rewards.
- **User Achievements**: Individual employee stats detailing rankings, badges unlocked, and XP points.
- **Rewards Shop**: Catalog where employees can redeem accumulated XP points for eco-friendly prizes.

### 6. 📈 ESG Analytics Reports
- **Custom Report Builder**: Parametric report engine allowing filtration by department, category, and date ranges.
- **One-Click File Exports**: Instant server-side generation and client-side downloads for **CSV**, **PDF**, and **Excel (XLSX)** formats.

### 7. ⚙️ System Settings
- **Divisions List**: Registry mapping organizational departments and employee headcounts.
- **Automation Rules**: Toggles for automated utility invoice fetching and emission coefficient overrides.
- **Alert Toggles**: Notification preference configurations for compliance warnings and goal updates.

---

## 🎨 Design & UI/UX Highlights

EcoSphere features a cinematic, nature-inspired design crafted to provide a premium user experience:
- **Dual Aesthetic Experience**: A cinematic dark-mode login interface overlaying a slow-looping natural backdrop transition, shifting into a clean, high-contrast, eco-inspired **Light Theme** (`#FAFCFA` / `#F5F9F5`) post-login to prioritize administrative readability.
- **Typography Hierarchy**: High-contrast, bold headings (ranging from `72px` heroes to `24px` section titles) optimized for comfort on laptop and desktop screens.
- **Frosted Glassmorphism**: Cards and panels styled with semi-translucent backdrops and thin green borders to stand out cleanly on light backgrounds.
- **Centered Modal Form System**: Every create, edit, upload, and update action is structured into a uniform centered modal layout featuring two-column grids, searchable selects, custom calendar date pickers, and drag-and-drop file uploaders.

---

## 🛠️ Technology Stack

- **Frontend**: 
  - Next.js 14+ (App Router)
  - TypeScript
  - Tailwind CSS
  - Framer Motion (for animations and modal transitions)
  - Recharts (for charts and data visualization)
  - React Hook Form + Zod (for type-safe modal forms)
  - Axios (for API communication)
- **Backend**:
  - Express.js (Node.js REST API server)
  - Prisma ORM (Database query engine)
  - SQLite (Local database)
  - PDFKit & ExcelJS (Server-side file generation engines)
  - JWT (JSON Web Tokens authentication)

---

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Mahi11Patel/odoo_26.git
cd odoo_26
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
# Database file location (Absolute path is recommended for SQLite compatibility)
DATABASE_URL="file:c:/Users/mahis/OneDrive/odoo_eco/src/prisma/dev.db"

# JWT Authentication secrets
JWT_SECRET="ecosphere_access_token_secret_key_12345"
JWT_REFRESH_SECRET="ecosphere_refresh_token_secret_key_67890"

# CORS configuration
FRONTEND_ORIGIN="http://localhost:3000"
PORT=8000
```

### 3. Initialize the Database
Generate the Prisma client, push the SQLite schema, and seed the database with mock records:
```bash
# Push schema and create tables
npx prisma db push --schema=src/prisma/schema.prisma

# Generate Prisma Client
npx prisma generate --schema=src/prisma/schema.prisma

# Seed initial ESG and user data
npm run seed
```

### 4. Running the Platform

You can run both the frontend Next.js server and the backend Express API concurrently, or start them individually:

#### Run Concurrently (Recommended)
```bash
npm run dev
```
* Runs the frontend on [http://localhost:3000](http://localhost:3000) and the backend on [http://localhost:8000](http://localhost:8000).

#### Run Individually
* **Start Backend API Server**:
  ```bash
  npm run dev:backend
  ```
* **Start Frontend Dev Server**:
  ```bash
  npm run dev:frontend
  ```

---

## 🔑 Demo Credentials

To access the platform, log in with the following default credentials:
- **Email**: `test@example.com`
- **Password**: `admin`
- **Fallback Verification Bypass**: The API client handles JWT token verification. If a network interruption occurs, a persistent client mock token (`mock-jwt-token-xyz-12345`) is automatically utilized to preserve layout state.

---

## 📈 File Export Service API Reference

The backend exposes the following file export endpoints:
- **Environmental Goals**: `GET /api/environmental/goals/export?format=[csv|pdf|xlsx]`
- **Audits Registry**: `GET /api/governance/audits/export?format=[csv|pdf|xlsx]`
- **Custom ESG Reports**: `POST /api/reports/custom/export?format=[csv|pdf|xlsx]`

*Note: Access tokens must be supplied in the `Authorization` request header as a `Bearer` token.*