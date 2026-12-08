const mongoose = require("mongoose");
let connectionPromise;

async function connectDatabase(uri) {
  mongoose.set("strictQuery", true);
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!uri) {
    const error = new Error("MONGODB_URI is not configured.");
    error.status = 503;
    throw error;
  }
  if (connectionPromise) return connectionPromise;

  connectionPromise = mongoose.connect(uri)
    .then(() => {
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
      connectionPromise = null;
      return mongoose.connection;
    })
    .catch((cause) => {
      connectionPromise = null;
      console.error("MongoDB connection failed:", cause);
      const error = new Error("Database is temporarily unavailable.");
      error.status = 503;
      throw error;
    });

  return connectionPromise;
}

module.exports = connectDatabase;

