# ThinkBoard

A full-stack **MERN** notes app with user accounts. Sign up, log in, and create, edit and delete your own private notes. If you forget your password, reset it with a one-time code sent to your email.

### 🔗 Live demo: **[thinkboard-mwze.onrender.com](https://thinkboard-mwze.onrender.com)**

> Hosted on Render's free plan. If the app has been idle, the first visit can take up to a minute while the server wakes up.


## Features

- **User accounts:** sign up, log in and log out, with sessions that last 7 days
- **Private notes:** every note belongs to one user; nobody else can read, edit or delete it
- **Create, read, update, delete** notes
- **Forgot password:** a 6-digit code is emailed to you, valid for 10 minutes
- **Protected pages:** logged-out visitors are sent to the login page, then returned to the page they wanted after logging in
- **Rate limiting:** stops spam and brute-force password guessing
- **Responsive UI** with toast notifications

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS 4, daisyUI 5, axios, react-hot-toast, lucide-react |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas with Mongoose |
| Auth | JSON Web Tokens in httpOnly cookies, bcryptjs password hashing |
| Rate limiting | Upstash Redis (`@upstash/ratelimit`) |
| Email | Brevo transactional email API |
| Hosting | Render (one web service serves both the API and the built React app) |

## How it works

```
Browser (React)
   │  axios, withCredentials: true  → the "jwt" cookie is sent automatically
   ▼
Express server ──────────────────────────────────────────────
   │  /api/auth/*   → rate limit (5 per 15 min) → auth controller
   │  /api/notes/*  → rate limit (10 per min) → protect → notes controller
   │  /*            → serves frontend/dist (the built React app)
   ▼
MongoDB Atlas (users, notes)    Upstash Redis (rate limits)    Brevo (OTP emails)
```

- **Login:** the server checks the password against its bcrypt hash, then sets a signed JWT in an **httpOnly** cookie that JavaScript cannot read.
- **Every notes request:** the `protect` middleware verifies the cookie, loads the user, and the controller only touches notes where `user` matches the logged-in user.
- **Password reset:** the server stores only a **hash** of the 6-digit code, with an expiry time and a limit of 5 wrong guesses. The code works once.

## Security

- Passwords hashed with bcrypt and never returned by the API (`select: false`)
- JWT stored in an httpOnly, `sameSite: strict` cookie, marked `secure` in production
- The same reply for registered and unregistered emails on "forgot password", so the app can't be used to check who has an account
- OTP codes generated with `crypto.randomInt`, stored hashed, valid for 10 minutes, at most 5 attempts
- Stricter rate limit on all auth routes (5 requests per 15 minutes per IP)
- Accessing another user's note returns `404`, so it doesn't reveal that the note exists
- All secrets live in environment variables; `.env` is never committed

## API reference

All routes are prefixed with `/api`.

### Auth: `/api/auth`

| Method | Route | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/signup` | – | `name`, `email`, `password` | Create an account and log in |
| POST | `/login` | – | `email`, `password` | Log in (sets the cookie) |
| POST | `/logout` | – | – | Clear the cookie |
| GET | `/me` | ✅ | – | The current user |
| POST | `/forgot-password` | – | `email` | Email a 6-digit reset code |
| POST | `/reset-password` | – | `email`, `otp`, `newPassword` | Set a new password using the code |

### Notes: `/api/notes` (all require login)

| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/` | – | All of your notes, newest first |
| GET | `/:id` | – | One note |
| POST | `/` | `title`, `content` | Create a note |
| PUT | `/:id` | `title`, `content` | Update a note |
| DELETE | `/:id` | – | Delete a note |

## Run it locally

**You need:** Node.js 22, a MongoDB Atlas database, an Upstash Redis database and a Brevo account (for reset emails).

### 1. Clone and install

```bash
git clone https://github.com/astitwarv/thinkboard-note-creation-app.git
cd thinkboard-note-creation-app
npm install --prefix backend
npm install --prefix frontend
```

### 2. Create `backend/.env`

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
UPSTASH_REDIS_REST_URL=your_upstash_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_token
JWT_SECRET=a_long_random_string
BREVO_API_KEY=your_brevo_api_key
EMAIL_FROM=your_verified_sender@example.com
```

Generate a strong `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Start both servers (two terminals)

```bash
# terminal 1: API on http://localhost:5001
npm run dev --prefix backend

# terminal 2: React app on http://localhost:5173
npm run dev --prefix frontend
```

Open **http://localhost:5173**.

## Deploy on Render

1. Create a **Web Service** from this repository.
2. **Build command:** `npm run build`
   **Start command:** `npm run start`
3. Add environment variables: everything from `backend/.env` except `PORT`, plus `NODE_ENV=production` and `NODE_VERSION=22`.

In production, Express serves the built React app from `frontend/dist`, so the frontend and API share one URL and no CORS setup is needed.

## Project structure

```
thinkboard/
├── package.json             # root build/start scripts used by Render
├── backend/
│   └── src/
│       ├── server.js        # Express app, middleware order, static files in production
│       ├── config/          # MongoDB connection, Upstash rate limiters
│       ├── models/          # User, Note
│       ├── Controller/      # auth and notes logic
│       ├── routes/          # /api/auth, /api/notes
│       ├── middleware/      # protect (JWT check), rateLimiter
│       └── lib/             # token (cookie helpers), email (Brevo)
└── frontend/
    └── src/
        ├── App.jsx          # routes (public and protected)
        ├── lib/axios.js     # API client with cookies enabled
        ├── context/         # AuthContext: who is logged in
        ├── components/      # NavBar, ProtectedRoute, NoteCard, …
        └── pages/           # Home, Create, NoteDetail, Login, Signup, ForgotPassword
```

## Author

**Astitwa Raj** · [GitHub @astitwarv](https://github.com/astitwarv)

Built from scratch as a full-stack learning project.
