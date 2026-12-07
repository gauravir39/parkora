# PARKORA — Peer-to-Peer Parking Rental Marketplace

> **Official Tagline:** *Park smarter. Live freely.*  
> **Brand Identity:** Premium cinematic automotive marketplace connecting car owners with unused residential apartment parking bays.

---

## 1. Project Overview

Parkora is a full-stack parking rental marketplace that unlocks gated residential parking capacity. Car owners looking for temporary, secure parking can search for spots, choose hourly/daily/weekly/monthly durations, submit booking requests, and complete demo payments. Apartment owners can list their unused parking spaces, set custom rates, manage availability, review booking requests with approval authority, and track demo earnings.

---

## 2. Technology Stack

- **Frontend:** React 18 with Vite, Tailwind CSS, Space Grotesk (headings) & Manrope (body text).
- **Backend:** Node.js & Express.js.
- **Database:** MySQL 8.0+ with dual-mode zero-config fallback to SQLite for immediate testing.
- **Animations & Motion:** GSAP 3, HTML5 Canvas API, Lenis Smooth Scroll.
- **Maps:** Leaflet & OpenStreetMap with custom price-badge markers.
- **Real-Time Notifications:** Socket.IO for live instant dashboard alerts.
- **Authentication:** JWT (JSON Web Tokens) & bcrypt password hashing.
- **Simulated Payment Gateway:** Demo UPI (QR code & VPA), Demo Debit/Credit Card, Demo Net Banking with printable permit receipts.
- **Icons:** Lucide React.

---

## 3. Demo Credentials

For quick evaluation, Parkora includes pre-seeded user accounts and one-click quick-fill buttons on the Sign In page:

| Role | Email | Password | Pre-seeded Features |
|---|---|---|---|
| **Car Owner** | `carowner@parkora.com` | `password123` | Active & historical bookings, vehicle profile, permits |
| **Apartment Owner** | `spaceowner@parkora.com` | `password123` | Listed basement/covered bays, pending requests, demo earnings |
| **Alternative Host** | `vikram@parkora.com` | `password123` | Mumbai Bandra & BKC executive bays |

---

## 4. Getting Started & Installation

### Prerequisites
- Node.js (v18.0.0 or higher recommended, tested on Node v22)
- npm

### Quick Start (Run Frontend & Backend Concurrently)

1. **Install dependencies:**
   ```bash
   # From root directory:
   npm run install:all
   ```

2. **Start the API Server (Port 5001):**
   ```bash
   cd backend
   npm run dev
   ```

3. **Start the Frontend Application (Port 5173):**
   ```bash
   cd frontend
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 5. Database Architecture & Setup

### Database Schema
The database schema is defined in [`backend/database/schema.sql`](file:///Users/gauraviroy/Desktop/Website/backend/database/schema.sql) and seed data in [`backend/database/seed.sql`](file:///Users/gauraviroy/Desktop/Website/backend/database/seed.sql).

Tables include:
- `users`: Driver and apartment owner accounts, roles, hashed passwords.
- `parking_spaces`: Residential parking listings, coordinates, facilities, image URLs.
- `parking_rates`: Hourly, daily, weekly, monthly rates set by owners.
- `parking_availability`: Day/hour availability schedule and blocked flags.
- `bookings`: Booking requests, vehicle registration, fictional DL ref, schedule, status.
- `transactions`: Unique transaction reference, payment method, payment status, receipts.
- `notifications`: Real-time notifications for bookings and approvals.
- `enquiries`: Contact inquiries from car owners and apartment owners.

### Dual-Engine Database Support (MySQL + SQLite)
- **Zero-Config Default (SQLite):** If MySQL is not running or credentials are not configured, Parkora **automatically initializes an embedded relational database** (`backend/database/parkora.db`) with complete schema tables and fictional seed data. You can clone and run immediately with zero setup!
- **Using MySQL:**
  1. Create a MySQL database:
     ```sql
     CREATE DATABASE parkora_db;
     ```
  2. Import schema & seed data:
     ```bash
     mysql -u root -p parkora_db < backend/database/schema.sql
     mysql -u root -p parkora_db < backend/database/seed.sql
     ```
  3. Create `backend/.env` file:
     ```env
     PORT=5001
     DB_CLIENT=mysql
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_mysql_password
     DB_NAME=parkora_db
     JWT_SECRET=your_custom_jwt_secret_key_2026
     ```

---

## 6. Video & Photorealistic Hero Asset Customization

The cinematic hero background uses an HTML5 `<video>` element with muted, autoplay loop and fallback poster.

- **Current Video Footage:** Curated high-definition footage of an executive sedan entering a residential garage.
- **Replacing with Local MP4:**
  1. Place your MP4 file in `frontend/public/hero-garage.mp4`.
  2. In `frontend/src/components/HeroSection.jsx`, update the `<source>` tag:
     ```jsx
     <source src="/hero-garage.mp4" type="video/mp4" />
     ```
  3. Update `poster="/hero-poster.jpg"` if using a custom poster.

---

## 7. Complete Booking & Payment Workflow

1. **Discovery:** Car owner navigates to `Find Parking`, filters by locality (e.g. Indiranagar, Whitefield, Bandra), duration type, and selects a spot on the interactive Leaflet map.
2. **Request:** Submits booking details (fictional car reg number, car model, duration, start/end dates).
3. **Real-Time Notification:** Socket.IO dispatches a live alert to the apartment owner's dashboard (`user_<ownerId>`).
4. **Approval Gate:** The host reviews the driver and vehicle credentials in the Host Console and clicks **Approve Spot** (or declines with a reason).
5. **Simulated Payment:** Car owner receives an instant notification, views the approved booking in their dashboard, and clicks **Proceed to Demo Payment**.
6. **Checkout & Permit Generation:** The driver pays via Demo UPI, Card, or Net Banking (with an optional toggle to simulate bank failures). On success, celebratory confetti fires and a unique digital permit & printable receipt is generated with `window.print()` styling.

---

## 8. College Project Verification Checklist

- [x] Responsive on desktop, tablet, and mobile.
- [x] Opening particle logo animation with geometric 'P' monogram on Canvas + GSAP.
- [x] SessionStorage check & skip-intro button + Replay Intro button in Navbar.
- [x] Full-screen cinematic hero with exact required headlines and copy.
- [x] Interactive Leaflet OpenStreetMap with custom price-badge pins.
- [x] Role-based authentication (Car Owner vs Apartment Owner).
- [x] Host console with total spaces, available spaces, occupied, pending, earnings.
- [x] Real-time Socket.io notifications.
- [x] Demo payment gateway (UPI, Card, Net Banking) with printable receipt.
- [x] Overlap prevention and owner permission declaration.

© 2026 Parkora Technologies Inc. All rights reserved.
