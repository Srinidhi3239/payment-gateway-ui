# SecurePay Gateway — Payment Gateway UI

A React + TypeScript payment gateway simulator built without any third-party payment SDKs. Demonstrates real-time form validation, live card preview, full payment lifecycle management, retry limits with idempotency, timeout handling via `AbortController`, and `localStorage`-persisted transaction history.

## Tech Stack
- **React 18+ / TypeScript** (strict typing, no `any`)
- **Vite**
- **Tailwind CSS**
- **Zustand** (global state + `persist` middleware)
- **Lucide React** (icons)

## Features
- **Live Card Preview:** Updates in real time with cardholder name, formatted card number, expiry (`MM/YY`), and detected card badge (Visa / Mastercard / Amex).
- **Real-Time Validation:** Per-field validation on change/blur with `aria-describedby` error links. Auto-formats card numbers with spaces every 4 digits, rejects past expiry dates, supports 3-digit CVV (4 digits for Amex), and includes an INR/USD currency selector. Submit stays disabled until valid.
- **Payment Lifecycle:** Distinct screens for `idle`, `processing`, `success`, `failed`, and `timeout` with automatic focus management.
- **Mock Gateway Simulation:** Randomized outcomes inside `src/services/mockGateway.ts` (~60% success, ~25% failed, ~15% timeout after 8s).
- **Timeout Handling:** Frontend cancels requests after 6 seconds using `AbortController`.
- **Retries & Idempotency:** Generates a unique ID using `crypto.randomUUID()` before the first attempt and reuses it across up to 3 attempts so history never contains duplicates.
- **Transaction History:** Persisted across page refreshes using `localStorage`, with a clickable details modal.

## Setup Instructions
git clone <your-repo-url>
cd payment-gateway-ui
npm install
npm run dev

To build for production:
npm run build

## State Management Choice
I chose **Zustand** over Redux Toolkit because it requires minimal boilerplate, integrates cleanly with TypeScript, and provides built-in `persist` middleware to sync transaction history directly to `localStorage`.

## Assumptions Made
- The mock gateway runs entirely on the frontend with randomized outcomes and simulated network delays.
- Card validation checks prefix and digit length rather than running a Luhn checksum algorithm.

## Live Links
* **Live Application:** https://payment-gateway-ui-red.vercel.app
* **GitHub Repository:** https://github.com/Srinidhi3239/payment-gateway-ui