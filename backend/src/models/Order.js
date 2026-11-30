const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true },
    items: [
      {
        _id: false,
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        category: String,
        price: Number, // prix figé au moment de la commande
        quantity: Number,
      },
    ],
    totalAmount: { type: Number, required: true, min: 0 },
    stripePaymentIntentId: { type: String, index: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    cartId: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
