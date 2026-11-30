const request = require('supertest');

jest.mock('../src/models/Cart');
jest.mock('../src/models/Product');
const Cart = require('../src/models/Cart');
const Product = require('../src/models/Product');
const app = require('../src/app');

const CART_ID = '64b7f0c2a1b2c3d4e5f60aaa';
const PRODUCT_ID = '64b7f0c2a1b2c3d4e5f60001';
const product = { _id: PRODUCT_ID, name: 'Souris', price: 25, stock: 5 };

const fakeCart = (items = []) => ({
  _id: CART_ID,
  items,
  save: jest.fn().mockResolvedValue(true),
  populate: jest.fn().mockResolvedValue(true),
});

describe('API Panier', () => {
  beforeEach(() => jest.clearAllMocks());

  it('crée un panier vide', async () => {
    Cart.create.mockResolvedValue({ _id: CART_ID });
    const res = await request(app).post('/api/cart');
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: CART_ID, items: [], total: 0 });
  });

  it('ajoute un article et calcule le total', async () => {
    const cart = fakeCart();
    cart.items.push = jest.fn((i) => Array.prototype.push.call(cart.items, { product, quantity: i.quantity }));
    Cart.findById.mockResolvedValue(cart);
    Product.findById.mockResolvedValue(product);

    const res = await request(app).post(`/api/cart/${CART_ID}/items`).send({ productId: PRODUCT_ID, quantity: 2 });
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(50);
    expect(cart.save).toHaveBeenCalled();
  });

  it('refuse un ajout au-delà du stock', async () => {
    Cart.findById.mockResolvedValue(fakeCart([{ product, quantity: 4 }]));
    Product.findById.mockResolvedValue(product);
    const res = await request(app).post(`/api/cart/${CART_ID}/items`).send({ productId: PRODUCT_ID, quantity: 3 });
    expect(res.status).toBe(409);
  });

  it('refuse une quantité invalide', async () => {
    const res = await request(app).post(`/api/cart/${CART_ID}/items`).send({ productId: PRODUCT_ID, quantity: 0 });
    expect(res.status).toBe(400);
  });

  it('modifie la quantité', async () => {
    const cart = fakeCart([{ product, quantity: 1 }]);
    Cart.findById.mockResolvedValue(cart);
    Product.findById.mockResolvedValue(product);
    const res = await request(app).patch(`/api/cart/${CART_ID}/items/${PRODUCT_ID}`).send({ quantity: 3 });
    expect(res.status).toBe(200);
    expect(res.body.items[0].quantity).toBe(3);
    expect(res.body.total).toBe(75);
  });

  it('supprime un article', async () => {
    Cart.findById.mockResolvedValue(fakeCart([{ product, quantity: 1 }]));
    const res = await request(app).delete(`/api/cart/${CART_ID}/items/${PRODUCT_ID}`);
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(0);
  });

  it('retourne 404 pour un panier inconnu', async () => {
    Cart.findById.mockResolvedValue(null);
    const res = await request(app).get(`/api/cart/${CART_ID}`);
    expect(res.status).toBe(404);
  });
});
