import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const candidates = [
    {
      name: 'John Doe',
      party: 'Digital Democracy',
      description: 'Visionary leader for a digital future.',
      area: 'New York',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
      isApproved: true,
    },
    {
      name: 'Jane Smith',
      party: 'Green Progress',
      description: 'Sustainability and innovation for all.',
      area: 'California',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
      isApproved: true,
    },
    {
      name: 'Robert Brown',
      party: 'Unity Party',
      description: 'Bringing people together through technology.',
      area: 'Texas',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
      isApproved: true,
    },
  ];

  console.log('Seeding candidates...');

  for (const c of candidates) {
    await prisma.candidate.upsert({
      where: { id: candidates.indexOf(c) + 1 }, // Assuming IDs start at 1
      update: {},
      create: c,
    });
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
