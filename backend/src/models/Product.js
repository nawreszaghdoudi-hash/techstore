const mongoose = require('mongoose');

const CATEGORIES = ['Ordinateurs', 'Composants', 'Périphériques', 'Écrans', 'Réseau', 'Stockage'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Le nom est requis'], trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
    price: { type: Number, required: [true, 'Le prix est requis'], min: [0, 'Prix invalide'] },
    category: { type: String, required: true, enum: CATEGORIES },
    stock: { type: Number, required: true, min: [0, 'Stock invalide'], default: 0 },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
module.exports.CATEGORIES = CATEGORIES;
