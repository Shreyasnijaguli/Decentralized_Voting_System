import 'dotenv/config';
import express from 'express';

import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { initBlockchain } from './utils/blockchain';

import authRouter from './routes/auth';
import voteRouter from './routes/vote';
import adminRouter from './routes/admin';
import candidateRouter from './routes/candidates';

const app = express();
const httpServer = createServer(app);
export const io = new Server(httpServer, { cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] } });

const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());

const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: 'Too many requests.' });
app.use('/api', apiLimiter);

// ─── Routers ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/vote', voteRouter);
app.use('/api/admin', adminRouter);
app.use('/api/candidates', candidateRouter);

// ─── Start Server ─────────────────────────────────────────────────────────────
httpServer.listen(PORT, async () => {
  console.log(`🗳 TransparentChain API running on port ${PORT}`);
  try {
    initBlockchain();
  } catch (e) {
    console.error('⚠️  Blockchain init failed:', e);
  }
});
