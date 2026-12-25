# AARNA. — Turning Passion into Profits

Official web platform for **AARNA**, the student-led creative studio and freelancing collective at **Vignana Bharathi Institute of Technology (VBIT), Ghatkesar, Hyderabad**.

Built with **React 19**, **Vite 8**, **Tailwind CSS v4**, **Framer Motion**, **GSAP + ScrollTrigger**, and a **zero-dependency Python + SQLite backend** for club applications, freelance pitches, and the admin inbox.

---

## ✨ Overview

AARNA connects students across technical and non-technical backgrounds—designers, developers, video editors, writers, marketers, and organizers—to collaborate on real-world projects and turn their skills into thriving opportunities.

### Pages & Highlights

| Route | Section | Key Features |
| :--- | :--- | :--- |
| `#home` | **Home** | Editorial collage hero with 6 interactive wing/event polaroids, animated highlighter quote, **What is AARNA / Mission & Vision**, **How We Work** scroll-driven narrative (`Problem → Solve → Profit`), **Our Journey** 5-chapter sticky card deck, **Achievements** animated metrics (`1,200+` attendees, `₹50K+` funding, `4.0 ★` benchmark, `185,645+` reach), **Inside the Archive**, **VBIT Overview**, **Social Circle** (cascading IG cards on desktop + smartphone mockup on mobile), and interactive **Campus Map**. |
| `#team` | **Team** | **45 members across 10 sections** (Faculty Coordinator, Core Team, and 8 Portfolio Wings). Features realistic hanging membership ID cards with red/blue/red woven lanyards, metallic clasps, GSAP ScrollTrigger drop-in bounce + scroll-velocity pendulum physics, vertical mobile layout, wing filter bar, full-window member profile modal, and cohort group photo. |
| `#events` | **Events** | Filterable showcase (`All`, `Conducted`, `Upcoming`) featuring **Skill Quest** (auto-scrolling slideshow & kinetic reel) and **Ishanya** (custom HTML5 glimpse video player), plus an interactive upcoming calendar timeline with detail modals. |
| `#portfolios` | **Portfolios** | Obsidian Ink showcase of **8 freelancing tracks & wings** with category filters, deliverable chips, detail modals, and direct collaboration pitch forms. |
| `#gallery` | **Gallery** | Continuous dual-lane autonomous filmstrip paired with a responsive scroll-zoom **Community Wall** and full-screen keyboard-accessible lightbox. |
| `/admin` (`#admin`) | **Admin Inbox** | Token-authenticated dashboard backed by `backend/app.py` to view, filter, search, mark read/unread, and delete club applications and contact/pitch submissions. |

---

## 🛠 Tech Stack

### Frontend
- **Framework:** React `19.3` + Vite `8.4` (with React Compiler via Babel)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with Cotton-Paper (`#FCFCFA`) & Obsidian Ink (`#0E0E10`) palette and `Plus Jakarta Sans`, `Instrument Serif`, and `Caveat` typography
- **Motion & Physics:**
  - **Framer Motion** for page reveals, spring transitions, sticky card decks, and scroll-linked parallax
  - **GSAP + ScrollTrigger** for Team lanyard card drop-in bounce, pendulum sway, and scroll-velocity rotational physics
- **Linting:** ESLint `10` (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

### Backend (Optional / Contact & Admin)
- **Runtime:** Python 3 standard library (`http.server`, `sqlite3`, `hashlib`, `hmac`, `secrets`) — zero external `pip` dependencies
- **Database:** Local SQLite (`backend/aarna_backend.db`)

---

## 📁 Project Structure

```text
aarnawebsite/
├── public/
│   ├── aarna-logo.png
│   ├── aarna-favicon.png
│   ├── gallery/                 # Gallery filmstrip & community wall photos
│   ├── photos/                  # Home hero, journey, archive & VBIT campus photos
│   └── present_ternure26-27/    # Cohort 2026–27 team portraits & group photo
├── src/
│   ├── components/
│   │   ├── Footer.jsx           # Organized footer with nav, social & mail links
│   │   ├── Modals.jsx           # Apply, Connect/Pitch, Wing, Event, Recap & Lightbox modals
│   │   ├── Navbar.jsx           # Adaptive light/dark floating capsule & mobile drawer
│   │   └── motion/              # Preloader, InkReveal, ScrollInkThread, FloatingArtStage, MagneticBrushButton
│   ├── data/
│   │   ├── aarnaData.js         # Club wings, freelance tracks, slides, past/upcoming events
│   │   ├── artAssets.js         # Art asset slot definitions
│   │   ├── eventsData.js        # Events page configuration
│   │   ├── galleryPhotos.js     # Gallery strip & wall photo datasets
│   │   ├── homePhotos.js        # Hero, journey, archive & campus photo config
│   │   └── teamData.js          # 10 sections / 45 member profiles & photos
│   ├── pages/
│   │   ├── admin/               # AdminPage.jsx (inbox & stats dashboard)
│   │   ├── events/              # EventsPage.jsx, SkillQuestCard.jsx, IshanyaVideoCard.jsx
│   │   ├── gallery/             # GalleryPage.jsx
│   │   ├── home/                # HomePage.jsx & modular sections (Achievements, CampusMap, HowWeWork, PassionDeck, SocialCircle)
│   │   ├── portfolios/          # PortfoliosPage.jsx
│   │   └── team/                # TeamPage.jsx, TeamSectionCard.jsx, LanyardBadge.jsx, TeamPage.css
│   ├── App.jsx                  # Hash router, scroll progress beam, modals & page orchestration
│   ├── index.css                # Tailwind v4 theme tokens & shared utility styles
│   └── main.jsx                 # React entry point
├── backend/
│   ├── app.py                   # Python HTTP + SQLite API server
│   └── README.md                # Backend endpoint documentation
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

### 1. Frontend Setup

```bash
git clone https://github.com/aarnatechnical/aarnawebsite.git
cd aarnawebsite
npm install
npm run dev
```

The Vite dev server will start locally (default: `http://localhost:5173`).

### 2. Build & Lint

```bash
npm run lint
npm run build
npm run preview
```

### 3. Backend Setup (Optional — for Contact Forms & `/admin`)

The frontend works standalone as a static site; to persist applications/pitches and use the `/admin` inbox:

```bash
cd backend
python app.py
```

By default, the backend listens on `http://localhost:5000`. See [backend/README.md](./backend/README.md) for API endpoints.

#### Environment Variables

| Variable | Side | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | Frontend | `http://localhost:5000` | Base URL for `/api/contact` and `/api/admin/*` requests |
| `PORT` | Backend | `5000` | HTTP server port |
| `ADMIN_USER` | Backend | `admin` | Default admin username seeded on first run |
| `ADMIN_PASSWORD` | Backend | `aarna2026` | Default admin password seeded on first run |

---

## 🎨 Customizing Content & Media

- **Home photos & links:** Edit `src/data/homePhotos.js` and add images under `public/photos/`.
- **Team roster & portraits:** Edit `src/data/teamData.js` and place portraits inside `public/present_ternure26-27/`.
- **Events & freelance tracks:** Edit `src/data/eventsData.js` and `src/data/aarnaData.js`.
- **Gallery images:** Edit `src/data/galleryPhotos.js` and place images under `public/gallery/`.

---

## 🌐 Deployment

The frontend builds to static files in `dist/` and can be deployed directly to **Vercel**, **Netlify**, or any static host:

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

---

## 📬 Connect with AARNA

- **Official VBIT Page:** [vbithyd.ac.in/aarna](https://vbithyd.ac.in/aarna/)
- **Instagram:** [@aarna.vbit](https://www.instagram.com/aarna.vbit/)
- **LinkedIn:** [AARNA VBIT](https://www.linkedin.com/company/aarna-vbit/)
- **Technical Team Email:** [aarnatechnicalteam@gmail.com](mailto:aarnatechnicalteam@gmail.com)
"# aarna" 
