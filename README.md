<div align="center">

<img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white"/>
<img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/>
<img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
<img src="https://img.shields.io/badge/Gemini_AI-Powered-4285F4?style=for-the-badge&logo=google&logoColor=white"/>
<img src="https://img.shields.io/badge/Blockchain-Verified-16A34A?style=for-the-badge&logo=ethereum&logoColor=white"/>

<br/><br/>

# 🌿 SupplyChain Guardians

### *Immutable Supply Chain Carbon Protocol*

**A production-grade blockchain-powered platform for tracking, auditing, and verifying carbon emissions across industrial supply chains — with real-time AI analysis and per-batch carbon footprint calculations.**

</div>

---

## 📸 Preview

![SupplyChain Guardians — Hero Section](./public/screenshot-1-hero.png)

> *The SupplyChain Guardians landing page showing the 5 industry domain cards, live blockchain stats bar, and the System Node Gateway for admin access.*

---

## ✨ Features

### 🔗 Blockchain Ledger

![Immutable Ledger](./public/screenshot-4-ledger.png)

- **Immutable block chain** — every actor's submission is hashed, chained, and cryptographically verified
- **Multi-chain state** — separate chains per industry category and batch ID, persisted in `localStorage`
- **Tamper detection** — each block validates its `previousHash` on load
- **Public verification** — share a URL (`?calc=BATCH-ID`) to let anyone verify a batch without logging in

### 🧑‍💼 Roles & Data Entry

![Authority Entry](./public/screenshot-2-roles.png)

| Code | Domain | Roles |
|------|--------|-------|
| 100 | 🔥 Roasting & Thermal Processing | 7 roles |
| 200 | 🧪 Mixing & Blending | 7 roles |
| 300 | 🧬 Fermentation & Culturing | 7 roles |
| 400 | ⚗️ Extraction & Refining | 7 roles |
| 500 | 📦 Assembly & Packaging | 7 roles |

![Node Entry Form](./public/screenshot-3-entry.png)

### 🧮 Carbon Calculator
- **Per-batch emission breakdown** by source (electricity, transport, packaging, solvents, waste)
- **Stage-by-stage accordion** with expandable source details and efficiency ratings
- **Cumulative carbon waterfall** chart with hotspot detection
- **Offset plan** — trees needed, solar kWh equivalent, carbon credits at market rate
- **Real-world benchmarks** — compare your batch against flights, driving, streaming, beef production

### 📊 Analytics (EcoViz)

![Chain Analytics](./public/screenshot-5-analytics.png)

- **Composed chart:** Sustainability vs. trust integrity matrix
- **Area chart:** Cumulative carbon accretion trend
- **Bar chart:** Carbon intensity by stage Breakdown
- Fully interactive with custom tooltips

### 🤖 AI Auditor (FullScreen LLM)
- Powered by **Google Gemini AI**
- Full-screen AI audit terminal with real-time ledger access
- Capabilities: Anomaly Detection, CO₂e Optimization, Fraud Verification, Process Hardening, Trust Analysis
- Expandable to true fullscreen browser mode

### 💬 EcoAssistant Chatbot
- Context-aware AI chatbot with role + category awareness
- Animated typing dots, message timestamps, clear chat button
- Suggested quick-questions for new users
- Unread badge on the floating action button

### 🏅 Certificate Generation

![Carbon Integrity Certificate](./public/screenshot-6-certificate.png)

- Immutable lifecycle certificate per batch with full chain metadata
- Certification Ledger grid view for all completed batches
- Chain ID, cumulative CO₂e, verified nodes, and trust score per certificate

### 🛡️ Admin Dashboard

![System Oversight](./public/screenshot-7-admin.png)

- Restricted access via `admin@scg.com` / `admin123`
- System oversight: total CO₂ impact, active journeys, average trust, active domains
- Chain Registry table with batch progress bars, trust badges, and archive actions
- Mosaic of all 5 industry process images in the header

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Framework** | React 19 + TypeScript 5.8 |
| **Build Tool** | Vite 6 |
| **Styling** | Vanilla CSS (design tokens, glassmorphism) |
| **Charts** | Recharts 3 |
| **Icons** | Lucide React |
| **AI Engine** | Google Gemini AI (`@google/genai`) |
| **Persistence** | `localStorage` (green_ledger_v3) |
| **Fonts** | Plus Jakarta Sans · JetBrains Mono (Google Fonts) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- A Google Gemini API key

### Installation

```bash

# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🗂️ Project Structure

```
Blockchain/
├── components/
│   ├── ActorForm.tsx          # Role-specific data entry form
│   ├── AdminDashboard.tsx     # System oversight for admins
│   ├── CarbonCalculator.tsx   # Per-batch emission calculator
│   ├── Certificate.tsx        # Immutable lifecycle certificate
│   ├── CertificatesTable.tsx  # Grid view of all certificates
│   ├── ChainVisualizer.tsx    # Visual blockchain explorer
│   ├── Chatbot.tsx            # Floating EcoAssistant AI chat
│   ├── EcoViz.tsx             # Analytics charts dashboard
│   ├── FullScreenLLM.tsx      # Full-screen AI audit terminal
│   ├── LoginPage.tsx          # Hero, category picker, role auth
│   └── PublicVerifier.tsx     # Public batch verification page
├── services/
│   ├── blockchainService.ts   # Block creation & hashing
│   └── geminiService.ts       # Gemini AI integration
├── App.tsx                    # Root component & routing
├── types.ts                   # TypeScript interfaces
├── index.html                 # Global CSS design system
└── vite.config.ts             # Vite configuration
```

---

## 🔐 Authentication

![System Gateway](./public/screenshot-8-gateway.png)

| Role | Credentials | Access |
|------|-------------|--------|
| **Admin** | `admin@scg.com` / `admin123` | Full system oversight, delete batches |
| **Operator** | Any email/password | Category-specific data entry |

> ℹ️ Operator authentication is simulated — any valid email + password format will work.

---

## 🌱 Carbon Calculation Methodology

Emissions are calculated using field-level emission factors:

| Input Field | Factor | Unit |
|-------------|--------|------|
| Energy (kWh) | 0.45 kg CO₂e | per kWh |
| Transport distance | 0.21 kg CO₂e | per km |
| Raw material weight | 0.03 kg CO₂e | per kg |
| Plastic/packaging | 0.06 kg CO₂e | per g |
| Solvent volume | 0.08 kg CO₂e | per L |
| Waste treated | 0.12 kg CO₂e | per L |

**Offset equivalents:**
- 🌳 1 tree absorbs ~21 kg CO₂e per year
- ⚡ 1 kg CO₂e = ~0.62 kWh renewable energy
- 💚 Carbon credits at $12/tonne market rate

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is part of the **1M1B (1 Million for 1 Billion)** initiative — building sustainable technology for a greener planet.

---

<div align="center">

**Built with 💚 for a sustainable future**

*SupplyChain Guardians — Making every emission accountable, every chain transparent.*

</div>
