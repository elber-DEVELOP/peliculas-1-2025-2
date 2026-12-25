const mongoose = require('mongoose');
require('dotenv').config();

let connectionPromise;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGODB_URI) {
    const error = new Error('Base de datos no disponible. Revisa la variable MONGODB_URI.');
    error.code = 'DATABASE_UNAVAILABLE';
    throw error;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI)
      .then((conn) => {
        console.log(`MongoDB conectado: ${conn.connection.host}`);
        return conn.connection;
      })
      .catch((error) => {
        connectionPromise = null;
        const databaseError = new Error('Base de datos no disponible. Revisa MONGODB_URI y la conectividad.');
        databaseError.code = 'DATABASE_UNAVAILABLE';
        databaseError.cause = error;
        throw databaseError;
      });
  }

  return connectionPromise;
};

module.exports = connectDB;
