# GrabSub Backend (Node.js + Express) — Step 1 to 5

Ye backend GrabSub frontend ke saath connect hone ke liye taiyaar hai. Abhi tak
**auth (register/login/JWT)** kaam kar raha hai — real download features (yt-dlp)
aur payments abhi baaki hain, roadmap neeche hai.

## Chalane ka tareeqa

```bash
cd backend
cp .env.example .env      # phir .env me JWT_SECRET badal dein
npm install
npm run dev                # http://localhost:5000 pe chalega
```

Test karne ke liye:

```bash
curl http://localhost:5000/api/health
```

## Ab tak kya bana hai

- `POST /api/auth/register` — { name, email, password } → account bana kar token deta hai
- `POST /api/auth/login` — { email, password } → token deta hai
- `GET /api/auth/me` — logged-in user ki details (Authorization: Bearer <token> chahiye)
- Database ek simple `data.json` file hai (pure JS, koi native/C++ build tools nahi chahiye —
  Windows par bhi bina Visual Studio ke chalta hai). Server pehli baar chalne par khud ban jati hai.
- CORS sirf aapke frontend URL (`.env` me `CLIENT_URL`) ko allow karta hai

## Folder structure

```
backend/
  src/
    config/db.js          → JSON-file storage (read/write helpers)
    models/User.js         → database queries
    controllers/authController.js → register/login/me logic
    middleware/requireAuth.js     → JWT check for protected routes
    routes/auth.js         → /api/auth/* endpoints
    server.js              → app entry point
```

## Frontend ko connect karna (Step 4)

`App.jsx` me `Login` aur `Register` components abhi `onAuth(email)` fake call
karte hain. Unhe replace karein:

```js
async function handleLogin(email, password) {
  const res = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);

  localStorage.setItem("token", data.token);
  onAuth(data.user.email); // existing app state update
}
```

Future protected requests me token bhejna:

```js
fetch("http://localhost:5000/api/auth/me", {
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});
```

## Aage kya karna hai (roadmap)

1. ✅ Project setup
2. ✅ Database + User model
3. ✅ Auth API (register/login/JWT)
4. ⬜ Frontend forms ko upar wale fetch calls se connect karna
5. ✅ Protected route middleware (example ready: `/api/auth/me`)
6. ⬜ Real video/subtitle download — server pe `yt-dlp` install karke
   `/api/media/fetch` route banana (link → real subtitle/video data)
7. ⬜ Payments — Stripe Checkout + webhook se `users.plan` update karna
8. ⬜ Deploy — Render/Railway pe backend, aur frontend ka API base URL update karna

Jab aap ready hon, agla step (4, 6, 7, ya 8) bata dein — us par kaam shuru kar
dunga.
