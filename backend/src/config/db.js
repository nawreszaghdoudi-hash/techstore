const mongoose = require('mongoose');

module.exports = async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI manquante (voir .env.example)');
  await mongoose.connect(uri);
  console.log('✅ MongoDB connecté');
};
