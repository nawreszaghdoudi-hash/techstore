const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  items: [
    {
      _id: false,
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true, min: 1 },
    },
  ],
  // Le panier expire automatiquement (index TTL MongoDB)
  expiresAt: { type: Date, default: () => new Date(Date.now() + 7 * 24 * 3600 * 1000), index: { expires: 0 } },
});

module.exports = mongoose.model('Cart', cartSchema);
