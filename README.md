# Aurex Motors — Online Car Dealer Website

A full-stack dealership website for a Software Engineering project. Customers browse new and pre-owned cars, use an EMI calculator,
book test drives and send enquiries or offers. Sales Managers run inventory and requests; Administrators manage users, catalogue data and site content.

> **All data is fictional.** The dealership, vehicles, prices and contact details are demo data. There is **no real database**:
> the backend keeps everything in memory and refills it with demo data every time it starts.

## Technology stack
| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, Tailwind CSS — dark, "moody" design with a brass accent |
| Backend | Node.js + Express REST API (simple MVC folders) |
| Database | **Fictional in-memory database** (`backend/data/db.js` + `seed.js`) — no MongoDB, nothing to install |
| Auth | Simple cookie sessions (random token kept in memory), role checks on the server. No JWT |
| Images | Illustrated vehicle placeholders by default; real photos optional. Manager uploads go to `backend/uploads/vehicles` |

## Quick start (simplest: HTML website + backend)
The backend also serves `frontend/index.html`, a single-file website (no Next.js, no build step).
```bash
cd backend
npm install
npm start
```
Then open **http://localhost:5000**. That's it. It covers browsing, filters, car details, EMI calculator, test drives, enquiries, login/register, account and a staff panel (approve test drives, update enquiries).

## Optional: Next.js frontend
The `frontend/` folder is also a full Next.js app with the extra dashboards (inventory and admin tools).
Requirements: Node.js 18.11+ only.
```bash
npm run install:all            # installs root, backend and frontend packages
cp frontend/.env.example frontend/.env.local
npm run dev                    # starts API (5000) and Next.js website (3000)
```
Open http://localhost:3000. API health check: http://localhost:5000/api/health

Stop and start the backend to **reset** all bookings, enquiries and edits back to the demo data.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Administrator | admin@aurex.demo | Admin@1234 |
| Sales Manager | manager@aurex.demo | Manager@1234 |
| Customer | customer@aurex.demo | Customer@1234 |

## Folder structure
```
backend/  server.js app.js · data/ (db.js + seed.js = the fictional database) · controllers/ · routes/ · middleware/ · services/ · uploads/
frontend/ app/ (pages) · components/ · lib/api.js · hooks/ · public/vehicles/<slug>/ (optional photos)
```

## Main behaviours
- **Browse/search:** filters for text, manufacturer, condition, body type, fuel, transmission, price and year, with sorting and paging.
- **Public visibility:** only Available / Reserved / Sold listings are public; Unpublished and Archived are staff-only.
- **Test drives:** need a signed-in user, follow the slot rules in `backend/config/bookingRules.js` (closed Sundays, 1–60 days ahead),
  start as **Pending** and are not confirmed until a Sales Manager approves. Only *Available* cars can be booked; duplicate slots are rejected.
- **Enquiries/offers:** offers on *Sold* cars are rejected. Success is shown only after the server confirms the save.
- **Inventory:** removing a listing archives it; publishing needs at least one photograph; staff changes go to the audit log.
- **EMI:** `EMI = P·r·(1+r)^n / ((1+r)^n − 1)` with `r = annual rate / 12 / 100`; down payment, tenure and rate are editable.
- **Roles:** Customer < Sales Manager (inventory and requests) < Administrator (users, catalogue, site content), enforced in Express middleware.

## Vehicle photographs (optional)
Each seeded vehicle looks for `frontend/public/vehicles/<slug>/1.jpg, 2.jpg, 3.jpg` (folders already exist; see `frontend/IMAGE_CHECKLIST.md`).
If a file is missing the site shows a dark illustrated silhouette matched to the body type — nothing looks broken.

## Known limitations (kept simple on purpose)
- Data and sessions live in memory and reset when the backend restarts.
- Demo passwords are stored as plain text in the fictional database; use a real database and hashing before going live.
- No online purchase, payments, loan approval, email or SMS notifications.
