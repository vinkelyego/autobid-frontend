# AutoBid — Japanese Vehicle Importation & Auction Platform

> **"From auction rooms to your doorstep, stay in control."**
> You decide. AutoBid facilitates.

AutoBid connects vehicle buyers directly with Japanese auction houses (USS Tokyo, TAA Chubu, CAA Gifu, USS Yokohama), Japanese exporters, shipping lines, customs clearance agents, and end-to-end delivery logistics in Kenya.

---

## 🚀 Quick Start (Running Locally)

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18 or higher)
- npm or bun

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build
```bash
npm run build
npm run preview
```

---

## 🎨 AutoBid Design & Colour System

- **Deep Navy (`#0B1220`)** — Primary brand authority, headers, high-importance action anchors, logo typography.
- **Teal (`#0F9D8A`)** — Active operational elements, secondary buttons, interactive tabs, inspect links.
- **Amber (`#F59E0B` / `#FEF3C7`)** — Auction events, live bid status, outbid alerts, user action requirements.
- **Green (`#16A34A` / `#DCFCE7`)** — Verified documents, KYC compliance, released escrow payments, won auctions.
- **Grey (`#F3F7F7`)** — Clean neutral card surfaces, dividers, disabled states, milestone step separation.

---

## 📁 Project Structure

```
├── index.html                # HTML entry point
├── metadata.json             # App metadata & capabilities
├── package.json              # Project dependencies & scripts
├── vite.config.ts            # Vite build configuration
├── tsconfig.json             # TypeScript compiler config
└── src/
    ├── main.tsx              # React DOM mounting
    ├── App.tsx               # Main layout & router orchestration
    ├── index.css             # Tailwind CSS & global styles
    ├── types/
    │   └── index.ts          # Complete domain models & type definitions
    ├── context/
    │   └── TransactionContext.tsx # Central state management (bids, escrow, documents, notifications)
    ├── data/
    │   └── mockData.ts       # Realistic USS lots, transactions, and evidence trails
    ├── assets/
    │   └── images/           # Official logo & vehicle auction photography
    └── components/
        ├── common/
        │   ├── Header.tsx                 # Navigation header with role switcher & notifications
        │   ├── BottomNav.tsx              # Mobile navigation bar
        │   ├── AutoBidLogo.tsx            # Brand logo vector & image lockup
        │   ├── IntelligentContinueCard.tsx# Priority banner for actions & live auctions
        │   ├── KRACalculatorModal.tsx     # Landed cost duty & tax breakdown calculator
        │   ├── DocumentViewerModal.tsx    # Inspection modal for verified evidence records
        │   └── EvidenceUploadModal.tsx    # Upload modal for exporters/shipping/clearing agents
        ├── customer/
        │   ├── ExploreView.tsx            # Vehicle search & Japan auction catalog
        │   ├── AuctionsView.tsx           # Live, upcoming, active, and won bids
        │   ├── AuctionWorkspaceModal.tsx  # Floor bidding modal, live countdown, and proxy limits
        │   ├── MyAutoBidView.tsx          # Action Centre, Escrow Ledger, Evidence Trail & Watchlist
        │   ├── JourneyView.tsx            # 7-phase import timeline (Bidding to Nairobi Delivery)
        │   └── AccountView.tsx            # KYC verification, KRA PIN, destination address
        └── roles/
            ├── AuctionRoomDashboard.tsx   # USS floor manager view
            ├── ExporterDashboard.tsx      # Japan exporter yard inspection & certificate filing
            ├── ShippingAgentDashboard.tsx # Ro-Ro vessel manifests & Bill of Lading filing
            ├── ClearingAgentDashboard.tsx # Mombasa Port customs clearance & C17B filing
            └── AutoBidTeamDashboard.tsx   # Escrow release & compliance approval desk
```

---

## 🔒 Escrow & Milestone Architecture

AutoBid operates on a 5-Stage Protected Escrow model:
1. **Stage 1: 20% Initial Bid Deposit** (Held in escrow until auction gavel strikes)
2. **Stage 2: 35% CIF Purchase & Export Release** (Released upon verified JEVIC & Export Certificate)
3. **Stage 3: 25% Ocean Freight Release** (Released upon verified Bill of Lading & vessel departure)
4. **Stage 4: 15% Mombasa Customs & KRA Duty** (Released upon official Entry C17B assessment)
5. **Stage 5: 5% Final Nairobi Doorstep Release** (Released upon physical handover & customer PIN signoff)
