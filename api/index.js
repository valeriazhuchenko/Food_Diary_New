import express from 'express';

function fallbackApp(err) {
  const app = express();
  app.use((req, res) => {
    res.status(500).json({
      error: err?.message || 'Server init failed',
      code: err?.code || null,
    });
  });
  return app;
}

let app;
try {
  const { createApp } = await import('../app/server/createApp.js');
  app = createApp();
} catch (err) {
  console.error('[api] createApp failed:', err);
  app = fallbackApp(err);
}

export default app;
