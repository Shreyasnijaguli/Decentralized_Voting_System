import express from 'express';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import prisma from '../db';
import { sendOTP } from '../utils/email';
import jwt from 'jsonwebtoken';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'REPLACE_WITH_STRONG_RANDOM_64_CHAR_STRING';

// Schemas
const SignupSchema = z.object({
  loginId: z.string().min(4).max(32),
  email: z.string().email(),
  password: z.string().min(8),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const ResetPasswordSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
  newPassword: z.string().min(8),
});

// Helper: Hash OTP
const hashOTP = (otp: string) => crypto.createHash('sha256').update(otp).digest('hex');

// Helper: Generate and Save OTP
async function generateAndSendOTP(email: string, type: 'signup' | 'login' | 'reset') {
  const otp = crypto.randomInt(100000, 999999).toString();
  const hashedOtp = hashOTP(otp);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  // Invalidate previous OTPs of the same type for this email
  await prisma.oTP.deleteMany({ where: { email, type } });

  await prisma.oTP.create({
    data: {
      email,
      code: hashedOtp,
      type,
      expiresAt,
    }
  });

  await sendOTP(email, otp, type);
  return otp;
}

// 1. Signup Request
router.post('/send-otp', async (req, res) => {
  try {
    const data = SignupSchema.parse(req.body);
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: data.email }, { loginId: data.loginId }] },
    });

    if (existing) {
      if (existing.isVerified) {
        return res.status(400).json({ error: 'User already exists and is verified.' });
      }
      // If user exists but unverified, update their password and ID, then resend OTP
      const hashedPw = await bcrypt.hash(data.password, 12);
      await prisma.user.update({
        where: { id: existing.id },
        data: { loginId: data.loginId, password: hashedPw }
      });
    } else {
      // Create unverified user
      const hashedPw = await bcrypt.hash(data.password, 12);
      await prisma.user.create({
        data: {
          loginId: data.loginId,
          email: data.email,
          password: hashedPw,
          isVerified: false,
        },
      });
    }

    await generateAndSendOTP(data.email, 'signup');
    res.json({ message: 'OTP sent for signup.' });
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Invalid input.', details: e.issues });
    console.error(e);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 2. Signup/Login/Reset OTP Verification
async function verifyOTP(email: string, code: string, type: 'signup' | 'login' | 'reset') {
  const hashedCode = hashOTP(code);
  const otpRecord = await prisma.oTP.findFirst({
    where: { email, type },
    orderBy: { createdAt: 'desc' },
  });

  if (!otpRecord) throw new Error('No OTP record found.');
  if (otpRecord.expiresAt < new Date()) {
    await prisma.oTP.delete({ where: { id: otpRecord.id } });
    throw new Error('OTP expired.');
  }
  
  if (otpRecord.attempts >= 3) {
    await prisma.oTP.delete({ where: { id: otpRecord.id } });
    throw new Error('Too many failed attempts. Please request a new OTP.');
  }

  if (otpRecord.code !== hashedCode) {
    await prisma.oTP.update({
      where: { id: otpRecord.id },
      data: { attempts: { increment: 1 } }
    });
    throw new Error(`Invalid OTP. ${2 - otpRecord.attempts} attempts remaining.`);
  }

  // Success: delete the OTP record
  await prisma.oTP.delete({ where: { id: otpRecord.id } });
  return true;
}

// 3. Signup Verify
router.post('/verify-otp', async (req, res) => {
  const { email, code } = req.body;
  try {
    await verifyOTP(email, code, 'signup');
    await prisma.user.update({
      where: { email },
      data: { isVerified: true }
    });
    res.json({ message: 'Account verified successfully.' });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// 4. Login Request
router.post('/login', async (req, res) => {
  try {
    const data = LoginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    
    if (!user || !user.isVerified) return res.status(401).json({ error: 'Invalid credentials or unverified account.' });
    
    const valid = await bcrypt.compare(data.password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials.' });

    await generateAndSendOTP(data.email, 'login');
    res.json({ message: 'OTP sent for login.', requiresOTP: true });
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Invalid input.', details: e.issues });
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 5. Login Verify
router.post('/login-verify', async (req, res) => {
  const { email, code } = req.body;
  try {
    await verifyOTP(email, code, 'login');
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '15m' });
    res.json({ token, loginId: user.loginId, hasVoted: user.hasVoted, userId: user.id, role: user.role });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// 6. Resend OTP
router.post('/resend-otp', async (req, res) => {
  const { email, type } = req.body;
  if (!email || !['signup', 'login', 'reset'].includes(type)) {
    return res.status(400).json({ error: 'Invalid request parameters.' });
  }

  try {
    // Basic backend rate limiting check (optional: check last OTP createdAt)
    const lastOtp = await prisma.oTP.findFirst({
      where: { email, type },
      orderBy: { createdAt: 'desc' }
    });
    
    if (lastOtp && (Date.now() - new Date(lastOtp.createdAt).getTime()) < 30000) {
      return res.status(429).json({ error: 'Please wait before requesting a new OTP.' });
    }

    await generateAndSendOTP(email, type);
    res.json({ message: 'A new OTP has been sent.' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to resend OTP.' });
  }
});

// 7. Forgot Password Request
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required.' });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // To prevent email enumeration, we still return success but don't send anything
    return res.json({ message: 'If this email exists, an OTP has been sent.' });
  }

  try {
    await generateAndSendOTP(email, 'reset');
    res.json({ message: 'If this email exists, an OTP has been sent.' });
  } catch (e) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// 8. Reset Password (Verify + Update)
router.post('/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = ResetPasswordSchema.parse(req.body);
    await verifyOTP(email, code, 'reset');
    
    const hashedPw = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { email },
      data: { password: hashedPw }
    });

    res.json({ message: 'Password reset successfully. You can now log in.' });
  } catch (e: any) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Invalid input.', details: e.issues });
    res.status(400).json({ error: e.message });
  }
});

// 9. Get current user
import { requireAuth } from '../middleware/auth';
router.get('/me', requireAuth, async (req: any, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, loginId: true, email: true, hasVoted: true, role: true }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

