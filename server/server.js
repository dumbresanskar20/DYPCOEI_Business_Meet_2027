const { loadEnv, getEnvConfig } = require('./config/env');
const { connectDatabase } = require('./config/db');
const { getOrCreateEventSettings } = require('./services/eventSettingsService');
const createApp = require('./app');

loadEnv();

async function startServer() {
  try {
    const envConfig = getEnvConfig({ requireDb: true, requireJwt: true });

    await connectDatabase(envConfig.mongodbUri, envConfig.mongodbDbName);
    await getOrCreateEventSettings(envConfig);

    const app = createApp(() => getEnvConfig({ requireDb: true, requireJwt: true }));

    const server = app.listen(envConfig.port, () => {
      console.log(
        `Business Meetup 2027 API running on port ${envConfig.port} (${envConfig.nodeEnv})`
      );
      console.log(`Database connected: ${envConfig.mongodbDbName}`);
      console.log(
        `SMTP email notifications: ${envConfig.smtp.configured ? 'Configured' : 'Disabled (optional)'}`
      );
    });

    process.on('SIGINT', () => {
      server.close(() => process.exit(0));
    });
    process.on('SIGTERM', () => {
      server.close(() => process.exit(0));
    });
  } catch (error) {
    console.error('[Startup Error]', error.message);
    process.exit(1);
  }
}

startServer();
