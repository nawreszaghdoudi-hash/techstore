const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',') }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// ⚠️ Doit précéder express.json() : Stripe signe le corps brut de la requête
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
app.get('/', (req, res) => res.json({ name: 'TechStore API', health: '/api/health', products: '/api/products' }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
