import { env } from './env.js';
import { createApp } from './app.js';
import { runMigrations } from './db/migrate.js';

async function main() {
  await runMigrations();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error('Startup failed:', err);
  process.exitCode = 1;
});
