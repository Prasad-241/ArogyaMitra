# ArogyaMitra 🏋️‍♀️

**AI-Driven Workout Planning, Nutrition Guidance, and Health Coaching Platform**

ArogyaMitra is a full-stack wellness platform powered by Groq's LLaMA-3.3-70B model that delivers personalized workout plans, nutrition guidance, health assessments, and real-time AI coaching through **AROMI**, your intelligent wellness companion.

---

## 🏗️ Architecture

```
React (Frontend) → AI Agents Layer → Python/FastAPI (Backend) → SQLite/Supabase
                                          ↓
                              Groq AI | YouTube | Spoonacular | Google Calendar
```

---

## 📁 Project Structure

```
ArogyaMitra/
├── backend/
│   ├── main.py                          # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
│       ├── api/v1/
│       │   ├── router.py                # API router aggregator
│       │   └── endpoints/
│       │       ├── auth.py              # Register, login, JWT
│       │       ├── users.py             # Profile, dashboard stats
│       │       ├── workouts.py          # Generate & track workouts
│       │       ├── nutrition.py         # Generate meal plans
│       │       ├── health.py            # Health assessments
│       │       ├── progress.py          # Progress logging & analytics
│       │       ├── aromi.py             # AROMI AI coach chat
│       │       ├── calendar.py          # Google Calendar sync
│       │       └── charity.py           # Gamification & donations
│       ├── core/
│       │   ├── config.py                # Pydantic settings
│       │   └── security.py             # JWT, password hashing
│       ├── db/
│       │   └── database.py             # SQLAlchemy engine & session
│       ├── models/                      # SQLAlchemy ORM models
│       │   ├── user.py
│       │   ├── workout.py
│       │   ├── nutrition.py
│       │   ├── health.py
│       │   ├── progress.py
│       │   └── charity.py
│       ├── schemas/                     # Pydantic request/response schemas
│       │   ├── user.py
│       │   ├── workout.py
│       │   ├── nutrition.py
│       │   └── health.py
│       └── services/                    # Business logic & AI integrations
│           ├── groq_service.py          # LLaMA-3.3-70B integration
│           ├── youtube_service.py       # YouTube Data API
│           ├── spoonacular_service.py   # Recipe & nutrition API
│           └── calendar_service.py     # Google Calendar API
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx                     # React entry
│       ├── App.jsx                      # Router & auth gates
│       ├── index.css                    # Tailwind + custom styles
│       ├── api/
│       │   ├── client.js               # Axios with JWT interceptors
│       │   └── services.js             # All API service functions
│       ├── store/
│       │   ├── authStore.js            # Zustand auth store
│       │   └── appStore.js             # Zustand app data store
│       ├── components/
│       │   ├── layout/
│       │   │   └── AppLayout.jsx       # Sidebar layout
│       │   └── aromi/
│       │       └── AROMIFloat.jsx      # Floating AI chat widget
│       └── pages/
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── Dashboard.jsx
│           ├── WorkoutPage.jsx
│           ├── NutritionPage.jsx
│           ├── HealthPage.jsx
│           ├── ProgressPage.jsx
│           ├── ProfilePage.jsx
│           └── CharityPage.jsx
```

---

## 🚀 Setup & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- Groq API key (free at [console.groq.com](https://console.groq.com))

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your API keys:
#   GROQ_API_KEY=gsk_...
#   YOUTUBE_API_KEY=AIza... (optional)
#   SPOONACULAR_API_KEY=... (optional)

# Run server
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API docs: http://localhost:8000/docs

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# VITE_API_URL=http://localhost:8000/api/v1

# Run dev server
npm run dev
```

Frontend runs at: http://localhost:5173

---

## 🔑 API Keys Required

| Service | Required | Purpose |
|---------|----------|---------|
| **Groq** | ✅ Yes | AI workout/meal plans, AROMI coach |
| **YouTube Data API v3** | Optional | Exercise demo videos |
| **Spoonacular** | Optional | Recipe details & nutrition |
| **Google OAuth** | Optional | Calendar sync |

---

## 🌟 Features

### Epic 1: Environment & Setup ✅
- Virtual environment with all dependencies
- Structured backend/frontend architecture
- Environment variable configuration

### Epic 2: Backend API ✅
- JWT authentication (register/login)
- Modular FastAPI routers
- SQLAlchemy models for all entities
- Service layer for AI and external APIs

### Epic 3: AI Integration ✅
- **Groq LLaMA-3.3-70B** for workout/meal generation
- **YouTube API** for exercise videos
- **Spoonacular** for recipe details
- **Google Calendar** for workout scheduling
- **AROMI** adaptive AI coaching

### Epic 4: Frontend ✅
- Responsive React dashboard
- Workout, nutrition, health, progress pages
- AROMI floating chat assistant
- Zustand state management

### Epic 5: Testing ✅
- Backend API tests with pytest
- Test fixtures with SQLite

---

## 🧪 Running Tests

```bash
cd backend
pytest tests/ -v
```

---

## 🏋️ Key Scenarios

**Scenario 1 – Personalized Workout:**
User selects "Weight Loss", "Home", 30 min → generates 7-day plan with warmup, exercises, YouTube links, and daily tips.

**Scenario 2 – AI Nutrition:**
User with peanut+lactose allergy requests 1800-cal vegetarian → 7-day Indian cuisine meal plan with macros.

**Scenario 3 – AROMI Adaptive Coaching:**
User says "I am traveling for 4 days" → AROMI replaces gym workouts with travel-friendly exercises, suggests local meal alternatives.

---

## 💰 Charity Gamification

- Earn **10 points** per completed workout
- 100 points = ₹1 donation
- Donate to verified Indian charities (Akshaya Patra, CRY, HelpAge India, GiveIndia)
- Track donation history and milestones
