# FlameMatch - Tinder Clone Web App

A full-stack Tinder-like dating web application built with Django and React.

## Tech Stack

- **Backend**: Django 6, Django REST Framework, JWT Authentication (SimpleJWT), SQLite
- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, React Router v6
- **AI**: Groq API (Llama 3.3) for generating dummy user profiles
- **Images**: randomuser.me API for profile photos

## Features

- User registration and login with JWT authentication
- Profile creation and editing (name, age, bio, interests, photos)
- Swipe right (like) / left (dislike) with smooth drag animations
- Mutual likes automatically create matches
- Real-time-like chat with matched users (polling-based)
- AI-generated dummy user profiles (30 realistic profiles)
- Tinder-inspired UI with gradient colors and card animations
- Responsive design (desktop and mobile)

## Project Structure

```
Project - D/
├── backend/                # Django REST API
│   ├── accounts/           # Auth + Profile management
│   ├── matching/           # Swipe + Match logic
│   ├── chat/               # Messaging system
│   ├── scripts/            # Dummy user generator
│   └── manage.py
├── frontend/               # React + Vite SPA
│   ├── src/
│   │   ├── api/            # Axios config
│   │   ├── context/        # Auth context
│   │   ├── pages/          # Login, Register, Home, Matches, Chat
│   │   └── components/     # SwipeCard, Navbar, etc.
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Set up environment variables
# Edit .env file and add your GROQ_API_KEY (optional, for AI-generated users)

# Run database migrations
python manage.py migrate

# Create admin user (optional)
python manage.py createsuperuser

# Generate dummy users (requires GROQ_API_KEY in .env, or uses fallback data)
python scripts/generate_dummy_users.py

# Start the backend server
python manage.py runserver
```

Backend runs at: http://127.0.0.1:8000

### 2. Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install Node dependencies
npm install

# Start the dev server
npm run dev
```

Frontend runs at: http://localhost:5173

### 3. Using the App

1. Open http://localhost:5173 in your browser
2. Click "Sign Up" to create a new account
3. Set up your profile (name, age, bio, interests)
4. Start swiping on the home screen
5. When you get a match, visit the Matches page to chat

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register/ | Register new user |
| POST | /api/auth/login/ | Get JWT tokens |
| POST | /api/auth/token/refresh/ | Refresh access token |
| GET | /api/auth/me/ | Get current user info |
| GET/POST/PUT | /api/auth/profile/ | Manage own profile |
| GET | /api/auth/profile/:id/ | View another user's profile |
| GET | /api/matching/discover/ | Get unswiped profiles |
| POST | /api/matching/swipe/ | Swipe on a user |
| GET | /api/matching/matches/ | List all matches |
| GET/POST | /api/chat/:match_id/messages/ | Get/send messages |

## Architecture

### Backend
- **accounts app**: Handles user registration, JWT authentication, and profile CRUD operations. Profile model extends Django's User model via OneToOneField.
- **matching app**: Manages the swipe logic and match detection. When two users mutually like each other, a Match record is automatically created.
- **chat app**: Provides polling-based messaging between matched users. Messages are fetched every 3 seconds from the frontend.

### Frontend
- **AuthContext**: Manages JWT tokens, user state, login/logout/register functions
- **SwipeCard**: Draggable card component using Framer Motion with LIKE/NOPE stamp overlays
- **Home page**: Fetches discover feed, handles swipe actions, shows match popup
- **Chat page**: Polls for messages every 3 seconds, supports sending text messages

## Generating Dummy Users

The app includes a script to generate 30 realistic dummy profiles:

**With Groq API** (recommended):
1. Get a free API key from https://console.groq.com
2. Add it to `backend/.env`: `GROQ_API_KEY=your-key-here`
3. Run: `python scripts/generate_dummy_users.py`

**Without Groq API** (fallback):
- The script includes 30 hardcoded fallback profiles that will be used if no API key is set

## Admin Panel

Access the Django admin at http://127.0.0.1:8000/admin/ to manage users, profiles, matches, and messages.
