# 📚 Kitob — Book Exchange & Marketplace Platform

A premium full-stack **MERN** application where readers in Uzbekistan can **exchange, sell, rent and discover** books, connect by location, and build a reading community.

> Feels like **Goodreads + OLX + Airbnb**, but focused entirely on books.

---

## ✨ Tech Stack

**Frontend:** React + Vite · Tailwind CSS · Framer Motion · React Router · React-Leaflet
**Backend:** Node.js · Express · MongoDB + Mongoose · JWT auth · REST API

Design: deep-navy `#0F172A` + warm gold `#F59E0B`, glassmorphism cards, **dark mode**, smooth animations, fully responsive.

---

## 🚀 Quick Start (zero database setup)

You need only **Node.js 18+**. MongoDB is **optional** — if you don't set a `MONGO_URI`, the backend automatically spins up an **in-memory MongoDB** and seeds demo data on boot.

```bash
# from the kitob/ folder
npm run install:all      # installs backend + frontend deps

# then open TWO terminals:
npm run backend          # → http://localhost:5000  (API)
npm run frontend         # → http://localhost:5173  (app)
```

Open **http://localhost:5173**.

### Demo accounts
| Role  | Email             | Password   |
|-------|-------------------|------------|
| User  | `aziz@kitob.uz`   | `test123`  |
| Admin | `admin@kitob.uz`  | `admin123` |

(On the login page you can click the demo emails to auto-fill.)

---

## 🗄️ Using a real MongoDB (optional, for persistence)

In-memory data resets on every restart. To persist, use MongoDB Atlas (free) or a local mongod:

```bash
cd backend
cp .env.example .env      # then edit:
# MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/kitob
npm run seed              # (re)seed demo data into your DB
npm start
```

---

## 📁 Project structure

```
kitob/
├── backend/
│   ├── server.js            # Express app + bootstrap
│   ├── config/db.js         # Mongo connect (+ in-memory fallback)
│   ├── models/              # User, Book, Exchange, Message, Review, Notification
│   ├── middleware/auth.js   # JWT protect / admin / error handler
│   ├── routes/              # auth, books, users, exchanges, messages, misc(ai/admin/notifs)
│   └── seed.js              # demo users + books
└── frontend/
    ├── src/
    │   ├── context/         # Auth, Theme (dark mode), Toast
    │   ├── components/      # Navbar, Footer, BookCard, Modal, RatingStars, MiniMap, …
    │   ├── pages/           # Landing, Login, Register, Marketplace, BookDetail,
    │   │                    # AddBook, Profile, Exchanges, Chat, AIAssistant,
    │   │                    # Community, MapPage, Admin, NotFound
    │   └── lib/             # api (axios), helpers
    └── vite.config.js       # /api proxy → backend:5000
```

---

## 🧩 Features implemented

- **Landing** — hero with floating 3D books, how-it-works, popular books, categories, testimonials, CTA
- **Auth** — JWT register/login, profile image upload, city, social-login buttons (UI)
- **Marketplace** — search + filters (category, city, language, condition, type, sort), live results
- **Book detail** — cover, description, owner card, rating, **Leaflet map** (approximate location), exchange/buy/rent + wishlist
- **Add book** — full form + **ISBN scanner** auto-fill (demo DB) + image upload
- **Exchange system** — request → accept/reject → complete workflow, notifications
- **Chat** — messenger UI with conversations, live polling, location sharing
- **AI assistant** — chat interface with recommendation cards (rule-based backend)
- **Community** — book clubs, reading challenges, badges, discussions
- **Map** — all listings on an interactive Leaflet map
- **Profile** — stats, badges, tabs (My Books / Wishlist / Exchanges / Reviews), follow
- **Admin dashboard** — users/books/exchanges/revenue stats, recent activity
- **Extras** — wishlist, follow users, notifications, ratings & reviews, badges, dark mode

---

## 🔌 Key API endpoints

```
POST /api/auth/register · /login        GET /api/auth/me
GET  /api/books  (filters,search)       POST /api/books      GET /api/books/:id
GET  /api/users/:id                     POST /api/users/:id/follow · /review · /wishlist/:bookId
POST /api/exchanges                     GET/PUT /api/exchanges
GET/POST /api/messages                  GET /api/messages/conversations
POST /api/ai/recommend                  GET /api/notifications
GET  /api/admin/stats  (admin only)
```

---

Built as a startup-ready MVP. 🚀
