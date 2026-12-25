import { connectDatabase } from '../config/db';
import { seedMongoIfEmpty } from '../services/dataStore';

async function main() {
  const mode = await connectDatabase();
  if (mode === 'mongodb') {
    await seedMongoIfEmpty();
    console.log('✅ Seed complete.');
  } else {
    console.log('ℹ️  Running in memory mode — seed loads automatically on startup.');
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
