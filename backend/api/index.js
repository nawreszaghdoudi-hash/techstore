// Point d'entrée serverless pour Vercel : réutilise l'application Express
const app = require('../src/app');
const connectDB = require('../src/config/db');

let ready; // connexion MongoDB mise en cache entre deux appels

module.exports = async (req, res) => {
  try {
    ready = ready || connectDB();
    await ready;
  } catch (err) {
    ready = null;
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ message: 'Connexion à la base de données impossible' }));
  }
  return app(req, res);
};
