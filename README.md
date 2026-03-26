# Contact Manager — MERN Stack Application

A full-stack **Contact Management Web App** built with the MERN stack (MongoDB, Express.js, React, Node.js), demonstrating CRUD operations, JWT authentication, and deployment on Vercel.

## 🚀 Features

- **User Authentication** — Register & Login with JWT tokens and bcrypt password hashing
- **CRUD Operations** — Create, Read, Update, Delete contacts
- **Search & Filter** — Real-time search across name, email, phone
- **Input Validation** — Both client-side and server-side validation
- **Responsive UI** — Works on desktop & mobile
- **Demo Credentials** — Pre-seeded demo account for easy testing

## 🛠 Tech Stack

| Layer      | Technology          |
|------------|---------------------|
| Frontend   | React 19, Vite, React Router |
| Backend    | Node.js, Express.js |
| Database   | MongoDB Atlas, Mongoose |
| Auth       | JSON Web Tokens (JWT), bcryptjs |
| Deployment | Vercel (Serverless Functions) |

## 📁 Project Structure

```
├── api/                    # Backend (Express Serverless API)
│   ├── index.js            # Entry point, DB connection, middleware
│   ├── middleware/auth.js   # JWT authentication middleware
│   ├── models/
│   │   ├── User.js         # User schema (email, password)
│   │   └── Contact.js      # Contact schema (name, email, phone, address)
│   └── routes/
│       ├── auth.js         # POST /register, POST /login, GET /me
│       └── contacts.js     # GET, POST, PUT, DELETE /api/contacts
├── src/                    # Frontend (React SPA)
│   ├── App.jsx             # Router & auth state management
│   ├── index.css           # Global CSS design system
│   └── components/
│       ├── Login.jsx       # Login page with demo credentials
│       ├── Register.jsx    # Registration with confirm password
│       └── Dashboard.jsx   # Contact CRUD, search, stats
├── vercel.json             # Vercel routing configuration
└── package.json            # Frontend dependencies & scripts
```

## 🔌 API Endpoints

| Method | Endpoint            | Auth | Description           |
|--------|---------------------|------|-----------------------|
| POST   | `/api/auth/register`| No   | Register new user     |
| POST   | `/api/auth/login`   | No   | Login & get JWT token |
| GET    | `/api/auth/me`      | Yes  | Get current user      |
| GET    | `/api/contacts`     | Yes  | List all contacts     |
| POST   | `/api/contacts`     | Yes  | Create a contact      |
| PUT    | `/api/contacts/:id` | Yes  | Update a contact      |
| DELETE | `/api/contacts/:id` | Yes  | Delete a contact      |

## 🔑 Demo Credentials

```
Email:    demo@example.com
Password: password123
```

## ⚙️ Local Development

```bash
# 1. Clone the repository
git clone https://github.com/reallvaibhav/contact-manager-mern.git
cd contact-manager-mern

# 2. Install frontend dependencies
npm install

# 3. Install API dependencies
cd api && npm install && cd ..

# 4. Create .env file in root
echo 'MONGO_URI="your_mongodb_atlas_uri"' > .env
echo 'JWT_SECRET="your_secret_key"' >> .env

# 5. Start the backend
node api/index.js

# 6. In another terminal, start the frontend
npm run dev
```

## 🌐 Deployment (Vercel)

1. Push this repo to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. Add Environment Variables: `MONGO_URI` and `JWT_SECRET`
4. Deploy — Vercel auto-detects Vite frontend + Express serverless API

---

Built with ❤️ using the MERN Stack
