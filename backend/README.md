# VoteChain — Backend API

Secure Node.js/Express REST API for the Decentralized University Voting System.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js ≥ 18 |
| Framework | Express.js 4 |
| Database | MongoDB + Mongoose 8 |
| Auth | JWT (jsonwebtoken) |
| Passwords | bcryptjs (12 salt rounds) |
| Blockchain | ethers.js v6 |
| Security | Helmet, CORS, express-rate-limit |
| Validation | express-validator |

---

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js                 ← MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     ← Register, Login, Profile
│   │   ├── voteController.js     ← Vote status, record vote
│   │   ├── candidateController.js← Candidate CRUD
│   │   └── adminController.js    ← Stats, election control
│   ├── middleware/
│   │   ├── authMiddleware.js     ← JWT protect()
│   │   ├── roleMiddleware.js     ← adminOnly, requireVerified
│   │   └── errorMiddleware.js    ← Global error handler
│   ├── models/
│   │   ├── User.js               ← Student/Admin schema
│   │   ├── Candidate.js          ← Candidate schema
│   │   └── Election.js           ← Election state schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── voteRoutes.js
│   │   ├── candidateRoutes.js
│   │   ├── adminRoutes.js
│   │   └── resultRoutes.js
│   ├── services/
│   │   ├── blockchain.js         ← ethers.js provider init
│   │   └── contract.js           ← Smart contract calls
│   ├── app.js                    ← Express app config
│   ├── server.js                 ← Entry point
│   └── seed.js                   ← Demo data seeder
├── .env.example
└── package.json
```

---

## Quick Start

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your values
```

Minimum required `.env` values:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/votechain
JWT_SECRET=your_32_char_minimum_secret_key_here
RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
CONTRACT_ADDRESS=0xYOUR_DEPLOYED_CONTRACT
FRONTEND_URL=http://localhost:3000
```

### 3. Seed demo data (optional)
```bash
npm run seed
```

### 4. Start the server
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`

---

## API Reference

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register new student |
| POST | `/api/auth/login` | — | Login → JWT token |
| GET | `/api/auth/profile` | JWT | Get current user |
| PUT | `/api/auth/profile` | JWT | Update profile |
| POST | `/api/auth/verify-voter` | JWT | Check voting eligibility |

**Register request body:**
```json
{
  "name": "Arjun Sharma",
  "universityId": "CS21B001",
  "email": "arjun@student.edu",
  "password": "password123",
  "department": "Computer Science",
  "walletAddress": "0x..."
}
```

**Login request body:**
```json
{ "universityId": "CS21B001", "password": "password123" }
```

**Login response:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "user": { "_id": "...", "name": "...", "role": "student", "hasVoted": false }
}
```

---

### Vote Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/vote/status` | JWT | Check if user can vote |
| POST | `/api/vote/confirm` | JWT | Record vote after blockchain TX |
| POST | `/api/votes/record` | JWT | Alias for confirm (frontend) |

**Confirm vote request:**
```json
{
  "txHash": "0xabc123...",
  "candidateId": 1,
  "voterAddress": "0x..."
}
```

---

### Candidate Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/candidates` | — | List all candidates |
| GET | `/api/candidates/:id` | — | Single candidate |
| POST | `/api/candidates` | Admin | Add candidate |
| DELETE | `/api/candidates/:id` | Admin | Remove candidate |

---

### Admin Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/stats` | Admin | Dashboard statistics |
| GET | `/api/admin/voters` | Admin | All registered voters |
| POST | `/api/admin/start-election` | Admin | Start election |
| POST | `/api/admin/stop-election` | Admin | End election |
| POST | `/api/admin/election-status` | Admin | Set status |
| PUT | `/api/admin/voters/:id/verify` | Admin | Verify a voter |
| GET | `/api/admin/blockchain-status` | Admin | Chain connectivity |

---

### Results Endpoint

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/results` | — | Live vote counts from blockchain |
| GET | `/api/results?refresh=true` | — | Force cache refresh |

---

## Authentication Flow

```
Frontend                          Backend
   │                                 │
   │── POST /api/auth/login ────────▶│
   │                                 │ Verify universityId + bcrypt(password)
   │                                 │ Sign JWT { id: user._id }
   │◀── { token, user } ────────────│
   │                                 │
   │── GET /api/vote/status ─────────│
   │   Authorization: Bearer <token> │
   │                                 │ jwt.verify(token)
   │                                 │ User.findById(decoded.id)
   │◀── { isEligible, hasVoted } ───│
```

---

## Security Features

- **bcryptjs** — 12 salt rounds for password hashing
- **JWT** — signed with `HS256`, configurable expiry
- **Helmet** — sets security HTTP headers
- **CORS** — whitelist-based origin control
- **Rate limiting** — 100 req/15min global, 20 req/15min on auth
- **Input validation** — express-validator on all POST/PUT routes
- **Role-based access** — student vs admin middleware guards
- **Duplicate vote prevention** — DB flag + on-chain verification
- **Password excluded** — `select: false` on User.password field

---

## Demo Credentials

| Role | University ID | Password |
|---|---|---|
| Admin | `ADMIN001` | `admin123` |
| Student | `CS21B001` | `demo123` |
| Student (unverified) | `IT21B005` | `demo123` |

---

## Blockchain Integration Notes

The backend uses ethers.js to:
1. **Read** vote counts and election status from the smart contract
2. **Verify** transaction hashes submitted by the frontend
3. **Write** (start/end election, add candidates) via admin private key signer

If `RPC_URL` or `CONTRACT_ADDRESS` are not set, all blockchain features degrade gracefully to MongoDB-only mode.

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | HTTP port (default: 5000) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | JWT signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | No | Token expiry (default: 7d) |
| `RPC_URL` | No | Ethereum JSON-RPC URL |
| `CONTRACT_ADDRESS` | No | Deployed Voting.sol address |
| `ADMIN_PRIVATE_KEY` | No | Admin wallet key for TX signing |
| `FRONTEND_URL` | No | CORS allowed origin |
