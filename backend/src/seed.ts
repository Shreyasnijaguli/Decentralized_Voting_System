import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Create Admin
  const adminPassword = await bcrypt.hash('admin123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@transparentvote.com' },
    update: {},
    create: {
      loginId: 'admin',
      email: 'admin@transparentvote.com',
      password: adminPassword,
      role: 'admin',
      isVerified: true,
    },
  });

  // 2. Create Dummy Candidates (Already approved)
  const candidates = [
    {
      name: 'Vikram Singh',
      party: 'Progressive Alliance',
      description: 'Visionary leader with 20 years of experience in urban planning and economic reform.',
      area: 'Mumbai North',
      image: '/candidates/c1.png',
      isApproved: true,
    },
    {
      name: 'Anjali Sharma',
      party: 'Green Earth Party',
      description: 'Dedicated environmentalist focused on sustainable energy and local community health.',
      area: 'Pune Central',
      image: '/candidates/c2.png',
      isApproved: true,
    },
    {
      name: 'Meera Deshmukh',
      party: 'Justice & Equality Forum',
      description: 'Champion of human rights and educational equality for all citizens.',
      area: 'Nagpur East',
      image: '/candidates/c3.png',
      isApproved: true,
    },
    {
      name: 'Rohan Mehta',
      party: 'Tech Innovation Front',
      description: 'Entrepreneur bringing digital solutions to government transparency and efficiency.',
      area: 'Bangalore West',
      image: '/candidates/c4.png',
      isApproved: true,
    },
    {
      name: 'Justice (Retd.) Arvind K.',
      party: 'Constitutional Guard',
      description: 'Committed to upholding the rule of law and ensuring judicial accountability.',
      area: 'Delhi South',
      image: '/candidates/c5.png',
      isApproved: true,
    },
  ];

  for (const c of candidates) {
    await prisma.candidate.create({ data: c });
  }

  // 3. Create a pending candidate for admin approval testing
  await prisma.candidate.create({
    data: {
      name: 'Rahul Khanna',
      party: 'Independent',
      description: 'A young independent candidate focusing on local infrastructure.',
      area: 'Mumbai South',
      image: '',
      isApproved: false,
    }
  });

  // 4. Create Dummy Users and Votes
  const userPassword = await bcrypt.hash('password123', 12);
  const createdCandidates = await prisma.candidate.findMany({ where: { isApproved: true } });

  for (let i = 1; i <= 20; i++) {
    const email = `user${i}@example.com`;
    const user = await prisma.user.create({
      data: {
        loginId: `user${i}`,
        email,
        password: userPassword,
        role: 'user',
        isVerified: true,
        hasVoted: true,
      }
    });

    // Randomly vote for a candidate
    const randomCandidate = createdCandidates[Math.floor(Math.random() * createdCandidates.length)];
    await prisma.vote.create({
      data: {
        userId: user.id,
        candidateId: randomCandidate.id,
        hashedVote: `dummy_hash_${i}`, // In production this would be a real hash
      }
    });
  }

  console.log('✅ Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
