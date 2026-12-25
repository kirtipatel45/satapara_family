import app from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';
import { seedMongoIfEmpty } from './services/dataStore';

async function bootstrap() {
  const mode = await connectDatabase();
  if (mode === 'mongodb') {
    await seedMongoIfEmpty();
  }

  app.listen(env.port, () => {
    console.log('');
    console.log('====================================================');
    console.log('  SATAPARA PARIVAR – Kadva Patidar Family Network');
    console.log('  એક પરિવાર, એક ઓળખ, એક નેટવર્ક');
    console.log('====================================================');
    console.log(`  API Base   : http://localhost:${env.port}/api/v1`);
    console.log(`  Swagger UI : http://localhost:${env.port}/api/docs`);
    console.log(`  DB Mode    : ${mode === 'mongodb' ? 'MongoDB Atlas' : 'In-Memory Bilingual Seed Store'}`);
    console.log(`  OTP Mode   : ${env.otpMode}`);
    console.log('  Demo Admin : 9999999999 / Admin@123');
    console.log('  Demo Member: 9825011001 / Parivar@123');
    console.log('====================================================');
    console.log('');
  });
}

bootstrap().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
