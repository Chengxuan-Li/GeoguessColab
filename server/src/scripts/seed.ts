import { PrismaClient } from '@prisma/client';
import { generateSessionKey } from '@geoguesscolab/shared';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample questions
  const questions = [
    {
      imageUrl: '/images/sample1.jpg',
      answerLat: 40.7128,
      answerLng: -74.0060,
      title: 'New York City',
      hint: 'The Big Apple',
      active: true,
      orderIndex: 0,
    },
    {
      imageUrl: '/images/sample2.jpg',
      answerLat: 51.5074,
      answerLng: -0.1278,
      title: 'London',
      hint: 'Capital of England',
      active: true,
      orderIndex: 1,
    },
    {
      imageUrl: '/images/sample3.jpg',
      answerLat: 35.6762,
      answerLng: 139.6503,
      title: 'Tokyo',
      hint: 'Capital of Japan',
      active: true,
      orderIndex: 2,
    },
  ];

  for (const question of questions) {
    await prisma.question.upsert({
      where: { id: `sample-${question.orderIndex}` },
      update: question,
      create: {
        id: `sample-${question.orderIndex}`,
        ...question,
      },
    });
  }

  console.log(`✅ Created ${questions.length} sample questions`);

  // Create a sample session
  const sessionKey = generateSessionKey();
  const session = await prisma.session.create({
    data: {
      key: sessionKey,
      status: 'LOBBY',
      currentRoundIndex: 0,
      settings: {
        create: {
          roundsTotal: 3,
          roundDurationSec: 60,
          selectionMode: 'random',
          allowReguess: true,
        },
      },
    },
  });

  console.log(`✅ Created sample session: ${sessionKey}`);

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
