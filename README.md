# 🌿 LifeOS – Personal Execution System

> *"You do not rise to the level of your goals; you fall to the level of your systems."*  
> — James Clear, *Atomic Habits*

**LifeOS** is not just another productivity app. It is a **unified personal operating system** that integrates tasks, habits, expenses, reminders, notes, and focus sessions into a single, intelligent workflow. Built on proven behavioral psychology (Atomic Habits, Eisenhower Matrix, Power of Subconscious Mind) and modern web technologies, LifeOS helps you **track what you should do, what you did, and how you live** — all in one calm, bouncy, and beautiful interface.

<img width="1342" height="645" alt="image" src="https://github.com/user-attachments/assets/96f219ef-53e9-445e-924c-57d12a1ffd7b" />


---

## 📌 Table of Contents

- [✨ Why LifeOS?](#-why-lifeos)
- [🚀 Features](#-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [🏗️ Architecture](#️-architecture)
- [📦 Getting Started](#-getting-started)
- [🔧 Environment Variables](#-environment-variables)
- [🚢 Deployment on Vercel](#-deployment-on-vercel)
- [📁 Project Structure](#-project-structure)
- [👥 Team Roles](#-team-roles)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

---

## ✨ Why LifeOS?

Most productivity tools treat you like a machine – track more, do more, optimize more. They ignore **why** you fail to stick with habits, **why** you procrastinate, and **why** you feel drained despite checking off todos.

LifeOS is built differently. It combines:

- **Atomic Habits** – make it obvious, attractive, easy, satisfying.
- **Eisenhower + Time‑Cost Matrix** – prioritise what truly matters.
- **Rich Dad Poor Dad** – treat time and energy as assets.
- **Power of Subconscious Mind** – affirmations, visualisation, identity shifts.

The result is a **living system** that forgives missed days, celebrates small wins, and gently nudges you toward becoming the person you want to be – whether that’s a disciplined student, a calm parent, or a focused entrepreneur.

---

## 🚀 Features

### 🧠 Habits Module (The Heart of LifeOS)
- **Atomic Habits Wizard** – 4‑step guided creation (cue → craving → response → reward)
- **Identity Anchor** – “I am a reader” – every log votes for your future self
- **Tiny Version** – 2‑minute rule for every habit
- **Streak & Badges** – Rising Star, Consistent, Unstoppable, Q2 Master, Tiny Habit Champion
- **Eisenhower Matrix** – Drag‑and‑drop habits into 4 quadrants (Urgent/Important)
- **Confetti Celebrations** – burst of joy on every completion
- **Daily Atomic Tip** – rotating wisdom from James Clear’s library

<img width="1092" height="2327" alt="localhost_3000_dashboard_habits" src="https://github.com/user-attachments/assets/1c72354a-162d-4629-8e41-5c2e18c7f01c" />


### ✅ Tasks Module (Strategic Clarity)
- **Priority** – Low / Medium / High with visual badges
- **Recurring Tasks** – Daily, weekly, custom rules
- **Google Calendar Two‑Way Sync** – create, update, delete events from tasks (bidirectional)
- **Overdue Detection** – gentle alerts with escalation
- **Filters** – All / High Impact / Important / Can Wait
- **Smart Focus** – highlights the most urgent + important task

<img width="1092" height="1760" alt="localhost_3000_dashboard_habits (1)" src="https://github.com/user-attachments/assets/e915fc69-cd37-4561-9023-4ea3d96eed6a" />


### 💰 Expenses Module (Financial Awareness)
- **Income / Expense** – with categories (Food, Transport, Shopping, etc.)
- **Payment Methods** – Cash, Bank, UPI
- **Auto Balance** – real‑time net position
- **Charts** – monthly bar chart (income vs expense) + category pie chart
- **CSV Export** – one‑click download of all transactions
- **This Month Snapshot** – income, spending, top category

<img width="1092" height="987" alt="localhost_3000_dashboard_habits (2)" src="https://github.com/user-attachments/assets/db18909a-2873-4ecc-a7ce-86843957e321" />


### ⏰ Reminders Module (Adaptive Nudges)
- **Vibe‑Based Messages** – messages change based on user’s current mood (Beast / Chill / Low Energy)
- **Escalation** – push → email after 3 ignored reminders
- **Web Push Notifications** – fully configurable with VAPID
- **Cron‑Driven** – checks every 5 minutes for due reminders
- **Completion Tracking** – mark reminders as done, stop further notifications

<img width="1092" height="833" alt="localhost_3000_dashboard_habits (3)" src="https://github.com/user-attachments/assets/8aa95afc-83e8-411e-b552-73d126e27a47" />


### 📝 Notes Module (Reflective Journal)
- **Rich Text Editor** – powered by TipTap (bold, italic, lists, headings)
- **Two Font Styles** – Handwritten (Caveat) / Classic (Merriweather)
- **Paper Theme** – realistic notebook lines and margin
- **Pinning & Search** – keep important notes accessible
- **Auto‑Save** – debounced server sync

<img width="1107" height="644" alt="localhost_3000_dashboard_habits (4)" src="https://github.com/user-attachments/assets/2b50320b-1187-464b-8927-6bc15da802b3" />


### 🧘 Focus Module (Immersive Timer)
- **Pomodoro‑Style Timer** – 15 / 25 / 45 minutes
- **Ambient Backgrounds** – 7 nature videos (forest, ocean, stars)
- **Fullscreen Mode** – distraction‑free immersion
- **Auto‑Fullscreen** – optional parameter for deep focus

<img width="1107" height="644" alt="localhost_3000_dashboard_habits (5)" src="https://github.com/user-attachments/assets/1370b201-116d-4372-bdaf-1261394e9bd3" />


### 🎨 Unified Dashboard (Bento Grid)
- **Today’s Tasks** – pending items
- **Today’s Priority Habit** – Q2 habit (important, not urgent)
- **Expense Snapshot** – balance + recent spending
- **Upcoming Reminders** – next due alerts
- **Motivational Quote** – live from ZenQuotes API
- **Vibe Toggle** – switches reminder tone across all modules

---

## 🛠️ Tech Stack

| Category | Technology | Why |
|----------|------------|-----|
| **Framework** | Next.js 15 (App Router) | Server components, API routes, edge-ready |
| **Language** | TypeScript (strict mode) | Type safety, maintainability |
| **Styling** | Tailwind CSS v4 + shadcn/ui | Utility-first, mint/peach theme, accessible components |
| **Animations** | Framer Motion + canvas‑confetti | Spring physics, bouncy micro‑interactions |
| **Database** | MongoDB Atlas + Mongoose | Flexible schema, global deployment |
| **Authentication** | Auth.js v5 (NextAuth) | Google OAuth + credentials, JWT sessions |
| **Calendar Sync** | Google Calendar API (raw fetch) | Full CRUD, webhooks, incremental sync |
| **Push Notifications** | Web Push API + `web-push` | VAPID‑secured, service worker |
| **Charts** | Recharts | Responsive, animated, accessible |
| **Rich Text** | TipTap (headless editor) | Realistic paper feel, extensions |
| **Drag & Drop** | dnd‑kit | Touch‑friendly, sortable, customisable |
| **Cron Jobs** | Vercel Cron Jobs | Serverless scheduled functions |
| **Deployment** | Vercel | Edge network, automatic HTTPS, CI/CD |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Client (Browser)                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐ │
│  │  Dashboard   │ │   Habits     │ │   Tasks / Expenses   │ │
│  │  (Bento)     │ │  (Wizard)    │ │  (CRUD + Charts)     │ │
│  └──────────────┘ └──────────────┘ └──────────────────────┘ │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐ │
│  │  Reminders   │ │    Notes     │ │      Focus           │ │
│  │  (Push/Email)│ │  (TipTap)    │ │  (Timer + Video)     │ │
│  └──────────────┘ └──────────────┘ └──────────────────────┘ │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP / WebSocket (push)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                     Next.js App Router                       │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐ │
│  │  Server      │ │  API Routes  │ │   Server Actions     │ │
│  │  Components  │ │  /api/*      │ │   (mutations)        │ │
│  └──────────────┘ └──────────────┘ └──────────────────────┘ │
└──────────────┬───────────────┬───────────────┬──────────────┘
               │               │               │
               ▼               ▼               ▼
        ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
        │   MongoDB   │ │   Google    │ │   Web Push  │
        │   Atlas     │ │  Calendar   │ │   Service   │
        └─────────────┘ └─────────────┘ └─────────────┘
```

**Key flows:**
- **Habit logging** → optimistic UI update → server action → streak/badge recalculation → revalidate cache
- **Calendar sync** → OAuth → webhook subscription → incremental fetch → upsert tasks
- **Reminders** → cron job every 5 min → query due reminders → generate vibe message → push/email → update repeatCount

---

## 📦 Getting Started

### Prerequisites
- Node.js 20+
- MongoDB Atlas account (or local MongoDB)
- Google Cloud project with Calendar API enabled
- (Optional) VAPID keys for push notifications

### 1. Clone the repository

```bash
git clone https://github.com/Stavan1234/lifeOS.git
cd lifeOS
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
MONGODB_URI=mongodb+srv://...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
NEXT_PUBLIC_VAPID_PUBLIC_KEY=...
CRON_SECRET=...
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll see the sign-in page.

### 5. (Optional) Seed dummy data

To test habits, expenses, or tasks, you can run the provided seed scripts (if you have them). Or manually add via UI.

---

## 🔧 Environment Variables (Full Reference)

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | ✅ | MongoDB Atlas connection string |
| `NEXTAUTH_SECRET` | ✅ | Random string (openssl rand -base64 32) |
| `NEXTAUTH_URL` | ✅ | Production or dev URL (no trailing slash) |
| `GOOGLE_CLIENT_ID` | ✅ | From Google Cloud Console (OAuth 2.0) |
| `GOOGLE_CLIENT_SECRET` | ✅ | From Google Cloud Console |
| `VAPID_PUBLIC_KEY` | ⚠️ for push | Generated by `web-push generate-vapid-keys` |
| `VAPID_PRIVATE_KEY` | ⚠️ for push | Same command |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | ⚠️ for push | Same as public key (client‑side) |
| `CRON_SECRET` | ⚠️ for cron | Random string (used in Authorization header) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | ⚠️ for push | Your email (for web-push `mailto`) |

---


## 📁 Project Structure

```
lifeos/
├── app/
│   ├── (dashboard)/           # authenticated pages
│   │   ├── dashboard/         # main dashboard
│   │   ├── habits/            # habits module
│   │   ├── tasks/             # tasks module
│   │   ├── expenses/          # expenses module
│   │   ├── reminders/         # reminders module
│   │   ├── notes/             # notes module
│   │   └── focus/             # focus timer
│   ├── api/                   # API routes (auth, habits, tasks, etc.)
│   ├── auth/                  # sign‑in page
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── layout/                # Sidebar, InteractiveBackground
│   ├── shared/                # VibeToggle, IdentityPreview, SplashScreen
│   ├── habits/                # HabitsClient, EisenhowerMatrix, CreateHabitModal
│   ├── tasks/                 # TaskCard, AddTaskModal
│   ├── expenses/              # ExpenseForm, ExpenseList, charts
│   ├── notes/                 # PaperEditor
│   └── ui/                    # shadcn/ui primitives
├── lib/
│   ├── actions/               # server actions (habitActions, noteActions, etc.)
│   ├── db/                    # MongoDB connection + models
│   ├── google/                # Calendar sync helpers
│   ├── constants/             # tips, badgeIcons
│   ├── push.ts                # Web Push utilities
│   ├── notifications.ts       # email + push abstraction
│   └── messageGenerator.ts    # vibe‑based reminder messages
├── hooks/                     # usePushNotifications
├── public/                    # static assets (logo, videos, sw.js)
├── auth.ts                    # NextAuth configuration
├── middleware.ts              # route protection
├── next.config.ts
├── package.json
└── README.md
```

---

## 👥 Team Roles

| Role | Responsibility | Key Deliverables |
|------|----------------|------------------|
| **Backend Architect** | MongoDB models, API routes, Auth.js, cron jobs | All API endpoints, data validation |
| **Frontend Engineer** | Dashboard UI, bento grid, animations, Tailwind | Responsive web app, smooth interactions |
| **Integration Lead** | Google Calendar sync, Web Push, service worker | External connections, push notifications |
| **Productivity Psychologist** | Habit wizard, identity preview, badge system, reminder escalation | The “smart” behavioural engine |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-idea`).
3. Commit your changes (`git commit -m 'Add amazing idea'`).
4. Push to the branch (`git push origin feature/amazing-idea`).
5. Open a Pull Request.

### Coding conventions

- Use TypeScript strict mode.
- Use `'use client'` only for interactive components.
- All API routes must check authentication via `auth()`.
- Use `revalidatePath` after mutations that affect server components.
- Format code with Prettier (no config needed, defaults are fine).


---

## 🙏 Acknowledgements

- **James Clear** – *Atomic Habits* (the backbone of our habit system)
- **Stephen R. Covey** – *The 7 Habits of Highly Effective People* (Eisenhower matrix)
- **Robert Kiyosaki** – *Rich Dad Poor Dad* (asset/liability mindset for time)
- **Joseph Murphy** – *The Power of Your Subconscious Mind* (affirmations & visualisation)
- **Ankur Warikoo** – *Take Charge of Your Time* (time‑cost matrix extension)
- **shadcn/ui** – beautiful, accessible components
- **Vercel** – effortless deployment and cron jobs
- **MongoDB** – scalable, developer‑friendly database

---

## 🌟 Final Words

LifeOS is not a finished product – it's a **living system** that will grow with you. Every feature is designed to reduce friction, celebrate progress, and align your daily actions with your deepest identity. Whether you're a student, a professional, or a parent, LifeOS will help you **execute what matters**, **track what you value**, and **become who you want to be**.

> *“Small daily steps compound into extraordinary outcomes. LifeOS is your witness, your coach, and your quiet nudge.”*

**Start your journey today.** [Sign in](https://lifeos.vercel.app) or clone the repo and build your own.

---

*Made with 💚 by the LifeOS team – for everyone who wants to live intentionally.*
