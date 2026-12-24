const mongoose = require('mongoose');
const { env } = require('./env');

const connectDB = async (uri = env.mongodbUri) => {
  const conn = await mongoose.connect(uri);
  return conn;
};

const disconnectDB = async () => {
  await mongoose.connection.close();
};

module.exports = { connectDB, disconnectDB };
