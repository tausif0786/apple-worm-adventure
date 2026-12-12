# 🐛 Apple Worm Adventure

### A Puzzle-Based Adventure Game

Apple Worm Adventure is a browser-based puzzle adventure game where players control a worm, collect apples, overcome obstacles, solve challenging puzzles, and reach the portal to complete levels.

The project combines interactive gameplay with player accounts, progress tracking, rewards, virtual currency, and leaderboard features.

🌐 **Live Demo:** https://apple-worm-adventure-steel.vercel.app/

💻 **GitHub Repository:** https://github.com/tausif0786/apple-worm-adventure.git

---

## ✨ Features

### 🎮 Gameplay

- Puzzle-based worm movement mechanics.
- Apple collection and worm growth.
- Obstacles and level challenges.
- Portal-based level completion.
- Keyboard-based controls.
- Sound and music settings.
- Hints and gameplay assistance.

### 🌍 Level System

- 50-level progression system.
- 5 world chapters.
- Level selection and progress tracking.

### 👤 Player System

- User registration and login.
- Secure authentication using JWT.
- Player progress management.
- Player statistics and dashboard.
- Achievements and badges.

### 🪙 Economy & Rewards

- Virtual coin balance.
- Wallet and transaction history.
- Daily and quest rewards.
- Unlockable worm skins.
- Reward options such as revive, extra moves, double score, and double coins.

### 🏆 Leaderboard

- Global leaderboard.
- Player ranking and score tracking.

### 🛠️ Admin & Security

- Admin dashboard.
- Economy and reward management.
- API security using Helmet and rate limiting.
- Password hashing using bcrypt.
- Input validation using Zod.

---

## 🧰 Tech Stack

| Technology   | Purpose             |
| ------------ | ------------------- |
| React        | Frontend UI         |
| Vite         | Frontend build tool |
| Tailwind CSS | Styling             |
| Node.js      | Backend runtime     |
| Express.js   | REST API            |
| MongoDB      | Database            |
| Mongoose     | Database modeling   |
| JWT          | Authentication      |
| bcryptjs     | Password hashing    |
| Zod          | Input validation    |
| Vercel       | Deployment          |

---

## 📁 Project Structure

```text
apple-worm-adventure/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── game/
│   │   ├── App.jsx
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/tausif0786/apple-worm-adventure.git
cd apple-worm-adventure
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
GAME_NAME=Apple Worm Adventure
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_GAME_NAME=Apple Worm Adventure
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

---

## 🔌 API Routes

The backend provides the following API route groups:

| Route              | Purpose                 |
| ------------------ | ----------------------- |
| `/api/auth`        | Authentication          |
| `/api/progress`    | Player progress         |
| `/api/levels`      | Level management        |
| `/api/games`       | Game-related operations |
| `/api/leaderboard` | Leaderboard             |
| `/api/economy`     | Virtual economy         |
| `/api/rewards`     | Rewards                 |
| `/api/admin`       | Admin operations        |
| `/api/health`      | API health check        |

---

## 🎯 How to Play

1. Open Apple Worm Adventure.
2. Log in or create an account if required.
3. Select an available level.
4. Control the worm using the keyboard.
5. Collect apples and navigate obstacles.
6. Solve the puzzle and reach the portal.
7. Complete levels and progress through the adventure.

---

## 🔐 Security

- JWT-based authentication.
- Password hashing.
- Environment-based configuration.
- API request rate limiting.
- HTTP security headers.
- Input validation.

**Important:** Never commit `.env` files, database credentials, JWT secrets, or other sensitive information to GitHub.

---

## 🚀 Build for Production

Frontend build:

```bash
npm run build
```

Run this command from the `client` directory.

---

## 🤝 Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request.

---

## 📄 License

No open-source license has been specified for this project yet.

---

## 👨‍💻 Developer

**Tausif Aman**

GitHub: https://github.com/tausif0786

---

⭐ If you like this project, consider giving it a star on GitHub!
