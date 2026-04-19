# VoteChain — Decentralized University Voting System

A production-ready blockchain voting DApp built with React 18, ethers.js, and Ethereum smart contracts.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Blockchain | Ethereum (Sepolia Testnet) |
| Wallet | MetaMask + ethers.js v6 |
| Auth | JWT via Axios |
| Styling | Pure CSS (inline, dark theme) |
| Fonts | Syne + JetBrains Mono |

---

## Project Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Home.jsx           ← Landing page
│   │   ├── Login.jsx          ← JWT authentication
│   │   ├── Register.jsx       ← Student + wallet registration
│   │   ├── Vote.jsx           ← Blockchain voting interface
│   │   ├── Results.jsx        ← Live results from contract
│   │   └── AdminDashboard.jsx ← Election management panel
│   ├── components/
│   │   ├── Navbar.jsx         ← Responsive navigation
│   │   ├── WalletConnect.jsx  ← MetaMask connect button
│   │   ├── CandidateCard.jsx  ← Candidate display card
│   │   └── ProtectedRoute.jsx ← Auth-gated routing
│   ├── context/
│   │   ├── AuthContext.jsx    ← JWT auth state
│   │   └── WalletContext.jsx  ← Wallet/network state
│   ├── services/
│   │   ├── api.js             ← Axios API layer
│   │   ├── wallet.js          ← MetaMask utilities
│   │   └── contract.js        ← ethers.js contract calls
│   ├── abi/
│   │   └── VotingABI.js       ← Smart contract ABI
│   ├── App.jsx                ← Routes + providers
│   └── main.jsx               ← React 18 entry
├── Voting.sol                 ← Solidity smart contract
├── index.html
├── package.json
└── vite.config.js
```

---

## Setup Instructions

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Deploy the Smart Contract
1. Open [Remix IDE](https://remix.ethereum.org)
2. Create `Voting.sol` and paste the contract code
3. Compile with Solidity `^0.8.19`
4. Connect MetaMask to **Sepolia Testnet**
5. Deploy the contract
6. Copy the deployed contract address

### 3. Configure Contract Address
Open `src/services/contract.js` and update:
```js
export const CONTRACT_ADDRESS = '0xYOUR_DEPLOYED_CONTRACT_ADDRESS';
```

### 4. Set Backend API URL (Optional)
Create `.env` in the frontend root:
```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Run Development Server
```bash
npm run dev
# Opens at http://localhost:3000
```

---

## Backend API Contract

The frontend expects these endpoints:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register student |
| POST | `/api/auth/login` | Login → returns JWT |
| GET | `/api/auth/profile` | Get current user |
| POST | `/api/auth/verify-voter` | Check eligibility |
| GET | `/api/candidates` | List candidates |
| POST | `/api/candidates` | Add candidate (admin) |
| POST | `/api/votes/record` | Record vote in DB |
| GET | `/api/votes/status` | Check if user voted |
| GET | `/api/admin/voters` | List all voters |
| GET | `/api/admin/stats` | Election statistics |
| POST | `/api/admin/election-status` | Start/stop election |

---

## Smart Contract Functions

| Function | Type | Description |
|---|---|---|
| `getCandidates()` | view | Returns all candidates |
| `castVote(id)` | transaction | Cast vote (MetaMask) |
| `hasVoted(address)` | view | Check if voted |
| `electionActive` | state | Election status |
| `addCandidate(...)` | admin | Add new candidate |
| `startElection()` | admin | Start the election |
| `endElection()` | admin | End the election |
| `getWinner()` | view | Get winner (post-election) |

---

## Features

- **MetaMask Integration** — Connect wallet, detect network, handle account changes
- **Voter Verification** — Backend JWT + on-chain duplicate vote prevention
- **Vote Transaction** — MetaMask popup for signing blockchain transaction
- **Live Results** — Real-time vote counts from smart contract (auto-refresh 30s)
- **Admin Dashboard** — Manage candidates, start/end election, voter stats
- **Protected Routes** — Auth-gated pages with role-based access (admin)
- **Dark Theme UI** — Glassmorphism, neon accents, Syne + JetBrains Mono fonts
- **Responsive** — Mobile-friendly layout

---

## Demo Credentials (for development)

| Role | University ID | Password |
|---|---|---|
| Student | `CS21B001` | `demo123` |
| Admin | `ADMIN001` | `admin123` |

---

## Network Configuration

The app is configured for **Sepolia Testnet** (`chainId: 0xaa36a7`).

Get free Sepolia ETH: [sepoliafaucet.com](https://sepoliafaucet.com)

---

## Build for Production

```bash
npm run build
# Output: dist/
```
