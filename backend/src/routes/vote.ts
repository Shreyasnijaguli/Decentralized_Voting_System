import { Router } from 'express';
import { z } from 'zod';
import prisma from '../db';
import { requireAuth } from '../middleware/auth';
import { hashVote } from '../utils/hash';
import { submitVote } from '../utils/blockchain';
import { io } from '../server';

const router = Router();

// Input validation schema
const VoteSchema = z.object({
  candidateId: z.number().int().positive(),
});

// POST /api/vote - cast a vote
router.post('/', requireAuth, async (req, res) => {
  try {
    const { candidateId } = VoteSchema.parse(req.body);
    const userId = (req as any).userId;
    // Ensure user hasn't voted
    const existingVote = await prisma.vote.findUnique({ where: { userId } });
    if (existingVote) {
      return res.status(400).json({ error: 'User has already voted.' });
    }
    // Create a deterministic vote payload (could be just candidateId)
    const votePayload = `${userId}-${candidateId}`;
    const { hash, salt } = hashVote(votePayload);
    // Store off‑chain vote hash
    const voteRecord = await prisma.vote.create({
      data: {
        userId,
        candidateId,
        hashedVote: hash,
      },
    });
    // Submit to blockchain
    const txHash = await submitVote(candidateId, userId);
    // Update DB with blockchain transaction hash
    await prisma.vote.update({
      where: { id: voteRecord.id },
      data: { blockchainTxHash: txHash },
    });
    // Emit real‑time update
    io.emit('voteUpdate', { candidateId });
    res.json({ message: 'Vote recorded', txHash });
  } catch (e: any) {
    if (e instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input.', details: e.issues });
    }
    console.error(e);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/vote/results - public vote totals
router.get('/results', async (_req, res) => {
  try {
    const candidates = await prisma.candidate.findMany({
      select: { id: true, name: true, party: true },
    });
    const results = await Promise.all(
      candidates.map(async (c) => {
        const count = await prisma.vote.count({ where: { candidateId: c.id } });
        return { candidateId: c.id, name: c.name, party: c.party, votes: count };
      })
    );
    res.json({ results });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch results' });
  }
});

// GET /api/vote/my-vote - returns hashed vote for the authenticated user
router.get('/my-vote', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const vote = await prisma.vote.findUnique({ where: { userId } });
    if (!vote) return res.status(404).json({ error: 'No vote found for user.' });
    res.json({ candidateId: vote.candidateId, voteHash: vote.hashedVote });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to retrieve vote' });
  }
});

export default router;
