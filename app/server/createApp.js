import express from 'express';
import cors from 'cors';
import router from './routes.js';
import { initFirebase } from './firebase.js';
import { initTelegram } from './telegram.js';
import { startReminderScheduler } from './reminderScheduler.js';

let bootstrapped = false;

function bootstrap() {
  if (bootstrapped) return;

  try {
    initFirebase();
  } catch (err) {
    console.error('[firebase] bootstrap failed:', err.message);
  }

  const onVercel = process.env.VERCEL === '1';
  try {
    initTelegram({ serverless: onVercel });
  } catch (err) {
    console.error('[telegram] bootstrap failed:', err.message);
  }

  if (!onVercel) {
    try {
      startReminderScheduler();
    } catch (err) {
      console.error('[reminders] bootstrap failed:', err.message);
    }
  }

  bootstrapped = true;
}

export function createApp() {
  bootstrap();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(router);

  return app;
}
