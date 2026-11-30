const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const stripeService = require('../services/stripe');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** POST /api/payments/create-intent : crée la commande "pending" + le PaymentIntent. */
exports.createIntent = async (req, res, next) => {
  try {
    const { cartId, email } = req.body;
    if (!EMAIL_RE.test(email || '')) return res.status(400).json({ message: 'Email invalide' });
    if (!mongoose.isValidObjectId(cartId)) return res.status(400).json({ message: 'Panier invalide' });

    const cart = await Cart.findById(cartId);
    if (!cart) return res.status(404).json({ message: 'Panier introuvable' });
    await cart.populate('items.product');

    const lines = cart.items.filter((i) => i.product);
    if (lines.length === 0) return res.status(400).json({ message: 'Le panier est vide' });

    for (const line of lines) {
      if (line.quantity > line.product.stock) {
        return res.status(409).json({ message: `Stock insuffisant pour « ${line.product.name} »` });
      }
    }

    const total = Math.round(lines.reduce((s, l) => s + l.product.price * l.quantity, 0) * 100) / 100;

    const order = await Order.create({
      email,
      cartId: String(cart._id),
      totalAmount: total,
      status: 'pending',
      items: lines.map((l) => ({
        product: l.product._id,
        name: l.product.name,
        category: l.product.category,
        price: l.product.price,
        quantity: l.quantity,
      })),
    });

    const intent = await stripeService.createPaymentIntent(Math.round(total * 100), {
      orderId: String(order._id),
      cartId: String(cart._id),
    });

    order.stripePaymentIntentId = intent.id;
    await order.save();

    res.status(201).json({ clientSecret: intent.client_secret, orderId: String(order._id), total });
  } catch (err) {
    next(err);
  }
};

/** POST /api/payments/webhook : confirmation asynchrone envoyée par Stripe. */
exports.handleWebhook = async (req, res) => {
  let event;
  try {
    event = stripeService.constructEvent(req.body, req.headers['stripe-signature']);
  } catch (err) {
    return res.status(400).send(`Webhook signature invalide : ${err.message}`);
  }

  try {
    const intent = event.data.object;

    if (event.type === 'payment_intent.succeeded') {
      const order = await Order.findOne({ stripePaymentIntentId: intent.id });
      if (order && order.status !== 'paid') {
        order.status = 'paid';
        await order.save();
        // Bonus : décrémentation des stocks + vidage du panier
        for (const item of order.items) {
          await Product.updateOne({ _id: item.product, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } });
        }
        if (order.cartId) await Cart.deleteOne({ _id: order.cartId });
      }
    } else if (event.type === 'payment_intent.payment_failed') {
      await Order.findOneAndUpdate({ stripePaymentIntentId: intent.id, status: 'pending' }, { status: 'failed' });
    }

    res.json({ received: true });
  } catch (err) {
    res.status(500).json({ message: 'Erreur de traitement du webhook' });
  }
};
