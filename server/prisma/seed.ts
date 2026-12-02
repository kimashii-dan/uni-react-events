import { PrismaClient, type Category, type City, type Prisma } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const venues: Record<City, string[]> = {
  Almaty: ['Almaty Arena', 'Palace of the Republic', 'Kazakhconcert Hall', 'Esentai Mall Atrium', 'Medeu Ice Rink', 'Astana Hub Almaty'],
  Astana: ['Barys Arena', 'Astana Opera', 'Expo Congress Center', 'Palace of Peace and Accord', 'Astana Hub', 'Khan Shatyr'],
  Shymkent: ['Shymkent Arena', 'Shymkent Drama Theatre', 'Kazygurt Hall', 'Mega Planet Shymkent'],
  Karaganda: ['Karaganda Philharmonic', 'Shakhtyor Stadium', 'Karaganda Tech Park', 'Cultural Center of Miners'],
  Aktobe: ['Aktobe Central Stadium', 'Aktobe Drama Theatre', 'Keruen City Hall', 'Aktobe Business Center'],
  Atyrau: ['Atyrau Arena', 'Atyrau Drama Theatre', 'Renaissance Atyrau Hall', 'Atyrau Riverside Park'],
};

const titles: Record<Category, string[]> = {
  concert: ['Live in Concert', 'Symphony Night', 'Jazz Evening', 'Rock Night', 'Acoustic Session', 'Dombra Tales'],
  conference: ['Tech Summit', 'Fintech Forum', 'Digital Kazakhstan Conference', 'AI & Data Conference', 'Startup Forum'],
  workshop: ['Photography Workshop', 'React Bootcamp', 'Pottery Masterclass', 'UX Design Sprint', 'Cooking Masterclass'],
  sport: ['City Marathon', 'Football Cup', 'Boxing Night', 'Hockey Derby', 'Cycling Race'],
  theatre: ['Abai Drama', 'Hamlet', 'Comedy Night', 'Ballet Gala', 'Kyz Zhibek Opera'],
  festival: ['Steppe Music Festival', 'Food Festival', 'Nauryz Festival', 'Film Festival', 'Street Art Festival'],
  meetup: ['JavaScript Meetup', 'Product Managers Meetup', 'Founders Breakfast', 'Data Science Meetup', 'Designers Meetup'],
  exhibition: ['Contemporary Art Exhibition', 'Photo Exhibition', 'Great Steppe History Expo', 'Auto Show', 'Design Week Expo'],
};

const categories = Object.keys(titles) as Category[];
const cities = Object.keys(venues) as City[];
const day = 24 * 60 * 60 * 1000;

function buildEvent(i: number): Prisma.EventCreateManyInput {
  const category = faker.helpers.arrayElement(categories);
  const city = faker.helpers.arrayElement(cities);
  const format = faker.number.int({ min: 1, max: 10 }) <= 2 ? 'online' : 'offline';
  const past = i % 7 === 0;
  const date = past
    ? new Date(Date.now() - faker.number.int({ min: 1, max: 60 }) * day)
    : new Date(Date.now() + faker.number.int({ min: 1, max: 180 }) * day);
  date.setUTCHours(faker.helpers.arrayElement([4, 6, 9, 11, 13, 14]), faker.helpers.arrayElement([0, 30]), 0, 0);
  const capacity = faker.helpers.arrayElement([30, 50, 80, 100, 150, 200, 300, 500, 1000]);
  let seatsTaken = faker.number.int({ min: 0, max: Math.floor(capacity * 0.8) });
  if (i % 20 === 3) seatsTaken = capacity;
  else if (i % 7 === 2) seatsTaken = capacity - faker.number.int({ min: 1, max: 3 });
  return {
    title: `${faker.helpers.arrayElement(titles[category])}: ${faker.helpers.arrayElement([city, faker.date.month(), faker.word.adjective()])}`.replace(/\b\w/g, (c) => c.toUpperCase()),
    description: faker.lorem.paragraphs(2),
    category,
    city,
    venue: format === 'online' ? 'Online' : faker.helpers.arrayElement(venues[city]),
    format,
    startsAt: date,
    durationHours: faker.number.int({ min: 1, max: 8 }),
    price: faker.helpers.arrayElement([0, 0, 2000, 3500, 5000, 7500, 10000, 15000, 25000, 40000]),
    capacity,
    seatsTaken,
    ageLimit: faker.helpers.arrayElement([0, 12, 16, 18]),
    organizer: faker.company.name(),
    imageUrl: '',
  };
}

async function main() {
  if ((await prisma.event.count()) > 0) {
    console.log('Events already seeded, skipping');
    return;
  }
  faker.seed(42);
  const data = Array.from({ length: 120 }, (_, i) => buildEvent(i));
  await prisma.event.createMany({ data });
  await prisma.$executeRaw`UPDATE "Event" SET "imageUrl" = 'https://picsum.photos/seed/' || id || '/800/450'`;
  console.log(`Seeded ${data.length} events`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
