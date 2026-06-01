# 🗳️ Decentralized Voting System

A professional, blockchain-backed voting platform designed for secure, transparent, and immutable election processes. This system leverages the Ethereum blockchain to ensure every vote is tamper-proof and verifiable, while maintaining a modern, high-performance user experience.

---

## 📖 Description
The **Decentralized Voting System** is a full-stack application that solves the problem of trust in traditional voting systems. By combining a centralized backend for user management with a decentralized Ethereum smart contract for vote storage, it provides a "best of both worlds" approach: speed and ease of use with cryptographic security.

---

## 🚀 Key Features
- **Blockchain Immutability**: Every vote is recorded on the Ethereum (Sepolia) blockchain.
- **One-Person-One-Vote**: Strict enforcement via database-level locks and blockchain-level address mapping.
- **Secure Authentication**: Passwordless login using hashed OTPs (SHA-256) and JWT-based session management.
- **Real-time Live Updates**: Instant vote count updates across all clients via WebSockets (`Socket.io`).
- **Anonymity & Privacy**: Voter identities are decoupled from their votes using cryptographic hashing (`keccak256`).
- **Admin Dashboard**: Comprehensive control panel to manage candidates, monitor status, and freeze/unfreeze voting.

---

## 🛠️ Tech Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Socket.io-client, Ethers.js |
| **Backend** | Node.js, Express, Prisma (SQLite/PostgreSQL), Zod, JWT, Bcrypt |
| **Blockchain** | Solidity, Hardhat, Ethers.js (v6) |
| **Database** | SQLite (Development), PostgreSQL (Production) |

---

## 📁 Folder Structure
```plaintext
Smart_Voting_System/
├── backend/
│   ├── contracts/             # Solidity Smart Contracts (TransparentVote.sol)
│   ├── prisma/                # Database schema and migrations
│   ├── src/
│   │   ├── middleware/        # JWT & Rate Limiters
│   │   ├── routes/            # Auth, Candidates, Admin & Voting APIs
│   │   ├── utils/             # Blockchain providers & Hashing tools
│   │   └── server.ts          # Express Server entry point
│   └── package.json           # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/        # UI Components (Dashboards, Modals)
│   │   ├── contexts/          # State Management
│   │   └── pages/             # Page Layouts
│   └── vite.config.ts         # Vite configuration
└── README.md                  # Project Documentation
```

---

## ⚙️ Installation & Setup

### 1. Clone the Project
```bash
git clone https://github.com/Shreyasnijaguli/Decentralized_Voting_System.git
cd Decentralized_Voting_System
```

### 2. Backend Setup
1. Navigate to the backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Configure `.env` (Use `.env.example` as a template):
   - `DATABASE_URL`, `JWT_SECRET`, `ALCHEMY_API_KEY`, `PRIVATE_KEY`
4. Initialize Database: `npx prisma db push`
5. Deploy Contract: `npx hardhat run scripts/deploy.ts --network sepolia`

### 3. Frontend Setup
1. Navigate to the frontend directory: `cd ../frontend`
2. Install dependencies: `npm install`
3. Configure `.env`:
   - `VITE_API_BASE_URL=http://localhost:5000/api`
   - `VITE_SOCKET_URL=http://localhost:5000`

---

## 🏃 How to Run
### Start Backend
```bash
cd backend
npm run start
```
### Start Frontend
```bash
cd frontend
npm run dev
```

---

## 🔌 API Endpoints (Selected)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Request OTP for registration |
| `POST` | `/api/auth/verify-otp` | Verify OTP and create account |
| `POST` | `/api/auth/login` | Initiate login via OTP |
| `POST` | `/api/auth/login-verify` | Verify login and receive JWT |
| `GET` | `/api/candidates` | Fetch all active candidates |
| `POST` | `/api/vote` | Cast a vote (Blockchain transaction) |

---

## 🔮 Future Improvements
- **Zero-Knowledge Proofs (ZKP)**: Enhance voter privacy using Circom/SnarkJS.
- **Multi-Election Support**: Allow multiple simultaneous polls/elections.
- **Mobile Application**: Cross-platform mobile client using React Native.
- **Biometric Integration**: Add FaceID/Fingerprint support for high-stakes voting.

---

## ⚖️ License
Distributed under the MIT License. See `LICENSE` for more information..
