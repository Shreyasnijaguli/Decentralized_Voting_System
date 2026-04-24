import crypto from 'crypto';

// Generate a SHA-256 hash with a random salt.
// Returns both the hash and the salt (salt can be stored if needed).
export function hashVote(payload: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(payload + salt).digest('hex');
  return { hash, salt };
}
