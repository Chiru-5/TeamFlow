const app = require('./app');
const { env, validateEnv } = require('./config/env');
const { connectDB } = require('./config/db');

const startServer = async () => {
  validateEnv();
  await connectDB();
  console.log('Connected to MongoDB');

  app.listen(env.port, () => {
    console.log(`TeamFlow server running on port ${env.port} (${env.nodeEnv})`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
