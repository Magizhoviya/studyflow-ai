# StudyFlow AI

> **Turn your study goals into structured daily progress.**  
> A full-stack MERN productivity and learning management platform enhanced with Google Gemini AI for personalized study planning, goal roadmaps, and interactive study assistance.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Objectives](#objectives)
- [Key Features](#key-features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Environment Variable Configuration](#environment-variable-configuration)
- [Running the Project Locally](#running-the-project-locally)
- [Security Highlights](#security-highlights)

---

## Project Overview

**StudyFlow AI** helps students bridge the gap between ambitious academic or career goals (such as placement preparation, learning a new tech stack, or mastering Data Structures & Algorithms) and consistent day-to-day execution.

Instead of managing scattered to-do lists and static timetables, users complete a guided onboarding flow and receive tailored subjects, starter tasks, AI-generated daily study blocks, milestone roadmaps, and real-time analytics—all backed by a RESTful Node.js/Express API and MongoDB persistence.

---

## Objectives

- **Personalize study execution:** Tailor subjects, tasks, and time-blocked schedules to each student's goal, skill level, study style, and available daily hours.
- **Turn goals into actionable steps:** Break high-level learning ambitions into structured milestones and tasks with one-click workspace import.
- **Promote consistency through visibility:** Track study streaks, productivity scores, syllabus topic mastery, and weekly study hours using interactive visualizations.
- **Ensure reliability with graceful AI fallbacks:** Use Google Gemini (`@google/generative-ai`) when configured, with automatic fallback mechanisms when no API key is provided or external AI calls are unavailable.

---

## Key Features

- **Guided Student Onboarding (`/onboarding`):** Captures learning goals, target subjects, skill level (`Beginner`, `Intermediate`, `Advanced`), study style, and daily study hours to seed an initial personalized curriculum.
- **Dynamic Dashboard (`/dashboard`):** Displays a live productivity score, key progress metrics, today's focus tasks, and AI-generated daily study insights.
- **AI Study Planner (`/ai-planner`):** Generates time-blocked study schedules based on user goals, deadlines, subjects, and availability, with batch actions to save items directly to **Tasks** or **Schedule**.
- **AI Goal Breakdown (`/tasks`):** Decomposes broad learning goals into structured roadmap milestones with one-click bulk task creation.
- **AI Study Assistant (`/ai-assistant`):** Interactive technical study copilot for concept explanations, problem-solving guidance, and practice drills.
- **Task Management (`/tasks`):** Full CRUD task tracking with search, status filtering, subject filtering, priority levels (`Low`, `Medium`, `High`, `Urgent`), due dates, and completion celebrations.
- **Subjects & Topic Mastery (`/subjects`):** Organize subjects with color/icon metadata, study hour counters, progress recalculation, and interactive topic checklists.
- **Weekly Schedule (`/schedule`):** 7-day study session planner with time slots, activity types, priority tags, and completion tracking.
- **Progress Analytics (`/progress`):** Visual charts powered by Recharts for weekly study hours, task status distribution, and subject completion progress.
- **Profile & Theme Settings (`/settings`):** Update learning preferences, regenerate starter curriculum, toggle Dark/Light mode, and manage optional Gemini API configuration.
- **JWT Authentication (`/login`, `/register`):** Secure account registration, login, and protected client/server routes.

---

## Technologies Used

### Frontend
- **React 18** (`react`, `react-dom`)
- **Vite 6** (`vite`, `@vitejs/plugin-react`)
- **React Router v6** (`react-router-dom`)
- **Recharts** (`recharts`) for analytics visualizations
- **Lucide React** (`lucide-react`) for icons
- **Canvas Confetti** (`canvas-confetti`) for milestone completion feedback
- **CSS Custom Properties** for Dark/Light theming and responsive layout

### Backend
- **Node.js** (ES Modules) & **Express.js** (`express`)
- **MongoDB** & **Mongoose** (`mongoose`)
- **JSON Web Tokens** (`jsonwebtoken`) & **bcryptjs** (`bcryptjs`) for authentication
- **Google Generative AI SDK** (`@google/generative-ai`) for Gemini AI integration
- **CORS**, **Morgan**, and **dotenv** for middleware and configuration

---

## Project Structure

```text
studyflow-ai/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ai/                 # AI Goal Breakdown modal
│   │   │   ├── layout/             # AppLayout, Navbar, Sidebar, ProtectedRoute
│   │   │   ├── schedule/           # Session modal
│   │   │   ├── subjects/           # Subject modal
│   │   │   ├── tasks/              # Task modal
│   │   │   └── ui/                 # Reusable UI primitives (Button, Input, Modal, StatCard, etc.)
│   │   ├── context/                # AuthContext, ThemeContext, ToastContext
│   │   ├── pages/                  # Landing, Login, Register, Onboarding, Dashboard, Tasks, Subjects, Schedule, Progress, AIPlanner, AIAssistant, Settings, NotFound
│   │   ├── services/               # Fetch API wrapper and domain services
│   │   ├── styles/                 # variables.css, components.css, index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js              # Dev server & /api proxy configuration
├── server/                         # Node.js + Express backend
│   ├── config/
│   │   └── db.js                   # MongoDB connection setup
│   ├── controllers/                # Auth, Task, Subject, Session, and AI controllers
│   ├── middleware/                 # JWT protection & error handling middleware
│   ├── models/                     # Mongoose schemas (User, Task, Subject, StudySession)
│   ├── routes/                     # Express route definitions
│   ├── services/
│   │   └── aiService.js            # Gemini AI integration & domain fallback engine
│   ├── .env.example                # Environment variable template
│   ├── package.json
│   └── server.js                   # Express app entry point
├── .gitignore
├── package.json                    # Root convenience scripts
└── README.md
```

---

## API Endpoints

All routes are mounted under `/api` (proxied automatically from the Vite dev server in development):

| Module | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **Health** | `/api/health` | `GET /` (Server health status) |
| **Auth & Profile** | `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `PUT /profile`, `POST /onboarding`, `POST /regenerate-curriculum`, `GET /dashboard` |
| **Tasks** | `/api/tasks` | `GET /`, `POST /`, `POST /bulk`, `GET /stats`, `PUT /:id`, `DELETE /:id` |
| **Subjects** | `/api/subjects` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`, `POST /:id/topics/:topicId/toggle` |
| **Sessions** | `/api/sessions` | `GET /`, `POST /`, `POST /bulk`, `PUT /:id`, `DELETE /:id` |
| **AI Services** | `/api/ai` | `POST /study-plan`, `POST /goal-breakdown`, `POST /assistant`, `GET /daily-insight` |

---

## Prerequisites

- **Node.js** `v18+` and **npm**
- **MongoDB** (local MongoDB instance or a MongoDB Atlas connection URI)
- **Google Gemini API Key** *(optional — built-in fallback logic operates if omitted)*

---

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd studyflow-ai
   ```

2. **Install dependencies for both server and client**
   ```bash
   npm run install:all
   ```
   *(Or install manually in each directory: `cd server && npm install` and `cd ../client && npm install`.)*

---

## Environment Variable Configuration

Create a `.env` file inside the `server/` directory based on `server/.env.example`:

```bash
cp server/.env.example server/.env
```

Update `server/.env` with your local configuration:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/studyflow
JWT_SECRET=replace_with_a_strong_random_secret
GEMINI_API_KEY=your_gemini_api_key_optional
CLIENT_URL=http://localhost:5173
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `PORT` | No | Port for the Express API server (defaults to `5000`) |
| `MONGO_URI` | Yes | MongoDB connection string (defaults to local `mongodb://127.0.0.1:27017/studyflow`) |
| `JWT_SECRET` | Yes | Secret key used to sign and verify JWT authentication tokens |
| `GEMINI_API_KEY` | No | Google Gemini API key for GenAI responses (optional; fallback engine runs if empty) |
| `CLIENT_URL` | No | Allowed frontend origin for CORS (defaults to `http://localhost:5173`) |

> **Note:** Never commit `server/.env` or any real API keys/secrets to version control.

---

## Running the Project Locally

Make sure MongoDB is running, then open two terminals from the project root:

**Terminal 1 — Start the Backend Server:**
```bash
npm run server
```
The API server runs at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

**Terminal 2 — Start the Frontend Dev Server:**
```bash
npm run client
```
Open **`http://localhost:5173`** in your browser. Vite proxies all `/api/*` requests to `http://localhost:5000`.

### Production Frontend Build
To build the React client for production:
```bash
npm run build:client
```

---

## Security Highlights

- Passwords hashed with `bcryptjs` prior to storage, and `passwordHash` excluded from API responses (`select: false` and `toJSON` sanitization).
- Protected API endpoints guarded by JWT verification middleware (`Authorization: Bearer <token>`).
- Per-user data isolation enforced across tasks, subjects, study sessions, and dashboard queries via `userId`.
- Environment secrets and `.env` files excluded from version control via `.gitignore`.
