import { Router } from 'express';
import prisma from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { z } from 'zod';

const router = Router();

router.use(requireAuth);

// GET /api/candidates
router.get('/', async (_req, res) => {
  try {
    const candidates = await prisma.candidate.findMany({ 
      where: { isApproved: true },
      orderBy: { id: 'asc' } 
    });
    res.json(candidates);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
});

// GET /api/candidates/pending (Admin Only)
router.get('/pending', requireAdmin, async (_req, res) => {
  try {
    const candidates = await prisma.candidate.findMany({ 
      where: { isApproved: false },
      orderBy: { createdAt: 'desc' } 
    });
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pending candidates' });
  }
});

const CandidateSchema = z.object({
  name: z.string().min(1),
  party: z.string().min(1),
  area: z.string().min(1),
  description: z.string().optional(),
  image: z.string().optional(),
});

// POST /api/candidates (Propose a candidate)
router.post('/', async (req, res) => {
  try {
    const data = CandidateSchema.parse(req.body);
    // All proposals start as unapproved
    const candidate = await prisma.candidate.create({
      data: {
        name: data.name,
        party: data.party,
        area: data.area,
        description: data.description || '',
        image: data.image || '',
        isApproved: false, 
      },
    });
    res.status(201).json({ message: 'Candidate proposed successfully. Waiting for admin approval.', candidate });
  } catch (e: any) {
    if (e instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input.', details: e.issues });
    }
    console.error(e);
    res.status(500).json({ error: 'Failed to propose candidate' });
  }
});

// PATCH /api/candidates/:id/approve (Admin Only)
router.patch('/:id/approve', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.candidate.update({
      where: { id },
      data: { isApproved: true }
    });
    res.json({ message: 'Candidate approved successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve candidate' });
  }
});

// DELETE /api/candidates/:id (Admin Only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    await prisma.candidate.delete({ where: { id } });
    res.json({ message: 'Candidate removed.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete candidate' });
  }
});


export default router;
