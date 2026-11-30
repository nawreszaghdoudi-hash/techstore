require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(PORT, () => console.log(`🚀 API prête sur http://localhost:${PORT}/api`)))
  .catch((err) => {
    console.error('❌ Démarrage impossible :', err.message);
    process.exit(1);
  });
