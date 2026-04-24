import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { io } from '../server';

const router = Router();

// Middleware to ensure all admin routes are authenticated and have admin role
router.use(requireAuth);
router.use(requireAdmin);

// POST /api/admin/freeze
router.post('/freeze', (req, res) => {
  const { freeze } = req.body;
  if (typeof freeze !== 'boolean') {
    return res.status(400).json({ error: 'Invalid input. "freeze" must be a boolean.' });
  }

  // In a real application, you might want to save this state in the DB or a memory store.
  // We're simulating this via Socket.io for the prototype.
  io.emit('voting_status', { active: !freeze });
  res.json({ message: freeze ? 'Voting frozen.' : 'Voting resumed.' });
});

export default router;
