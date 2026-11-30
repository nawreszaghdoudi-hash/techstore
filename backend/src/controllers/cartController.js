const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const idOf = (p) => String(p && p._id ? p._id : p);

const serialize = (cart) => {
  const items = cart.items.filter((i) => i.product && i.product.price !== undefined);
  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  return {
    id: String(cart._id),
    items: items.map((i) => ({ product: i.product, quantity: i.quantity })),
    total: Math.round(total * 100) / 100,
  };
};

const send = async (res, cart, status = 200) => {
  await cart.populate('items.product');
  res.status(status).json(serialize(cart));
};

const findCart = async (id) => (mongoose.isValidObjectId(id) ? Cart.findById(id) : null);

const parseQuantity = (value, fallback) => {
  const q = value === undefined ? fallback : Number(value);
  return Number.isInteger(q) && q >= 1 ? q : null;
};

exports.createCart = async (req, res, next) => {
  try {
    const cart = await Cart.create({ items: [] });
    res.status(201).json({ id: String(cart._id), items: [], total: 0 });
  } catch (err) {
    next(err);
  }
};

exports.getCart = async (req, res, next) => {
  try {
    const cart = await findCart(req.params.cartId);
    if (!cart) return res.status(404).json({ message: 'Panier introuvable' });
    await send(res, cart);
  } catch (err) {
    next(err);
  }
};

exports.addItem = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const quantity = parseQuantity(req.body.quantity, 1);
    if (!quantity) return res.status(400).json({ message: 'Quantité invalide' });
    if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ message: 'Produit invalide' });

    const cart = await findCart(req.params.cartId);
    if (!cart) return res.status(404).json({ message: 'Panier introuvable' });
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Produit introuvable' });

    const existing = cart.items.find((i) => idOf(i.product) === String(productId));
    const newQty = (existing ? existing.quantity : 0) + quantity;
    if (newQty > product.stock) {
      return res.status(409).json({ message: `Stock insuffisant (${product.stock} disponible(s))` });
    }

    if (existing) existing.quantity = newQty;
    else cart.items.push({ product: productId, quantity });
    cart.expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000);
    await cart.save();
    await send(res, cart);
  } catch (err) {
    next(err);
  }
};

exports.updateItem = async (req, res, next) => {
  try {
    const quantity = parseQuantity(req.body.quantity);
    if (!quantity) return res.status(400).json({ message: 'Quantité invalide' });

    const cart = await findCart(req.params.cartId);
    if (!cart) return res.status(404).json({ message: 'Panier introuvable' });
    const item = cart.items.find((i) => idOf(i.product) === req.params.productId);
    if (!item) return res.status(404).json({ message: 'Article absent du panier' });

    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Produit introuvable' });
    if (quantity > product.stock) {
      return res.status(409).json({ message: `Stock insuffisant (${product.stock} disponible(s))` });
    }

    item.quantity = quantity;
    await cart.save();
    await send(res, cart);
  } catch (err) {
    next(err);
  }
};

exports.removeItem = async (req, res, next) => {
  try {
    const cart = await findCart(req.params.cartId);
    if (!cart) return res.status(404).json({ message: 'Panier introuvable' });
    cart.items = cart.items.filter((i) => idOf(i.product) !== req.params.productId);
    await cart.save();
    await send(res, cart);
  } catch (err) {
    next(err);
  }
};
