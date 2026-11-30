const notFound = (req, res) => res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` });

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Identifiant invalide' });
  if (process.env.NODE_ENV !== 'test') console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Erreur interne du serveur' });
};

module.exports = { notFound, errorHandler };
