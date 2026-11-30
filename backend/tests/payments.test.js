const request = require('supertest');

jest.mock('../src/models/Cart');
jest.mock('../src/models/Order');
jest.mock('../src/models/Product');
jest.mock('../src/services/stripe');
const Cart = require('../src/models/Cart');
const Order = require('../src/models/Order');
const Product = require('../src/models/Product');
const stripeService = require('../src/services/stripe');
const app = require('../src/app');

const CART_ID = '64b7f0c2a1b2c3d4e5f60aaa';
const PRODUCT_ID = '64b7f0c2a1b2c3d4e5f60001';
const product = { _id: PRODUCT_ID, name: 'Souris', category: 'Périphériques', price: 25.5, stock: 5 };

describe('POST /api/payments/create-intent', () => {
  beforeEach(() => jest.clearAllMocks());

  const cartWith = (items) => ({ _id: CART_ID, items, populate: jest.fn().mockResolvedValue(true) });

  it('crée une commande pending et un PaymentIntent (montant en centimes)', async () => {
    Cart.findById.mockResolvedValue(cartWith([{ product, quantity: 2 }]));
    const order = { _id: 'order1', save: jest.fn().mockResolvedValue(true) };
    Order.create.mockResolvedValue(order);
    stripeService.createPaymentIntent.mockResolvedValue({ id: 'pi_123', client_secret: 'secret_123' });

    const res = await request(app).post('/api/payments/create-intent').send({ cartId: CART_ID, email: 'a@b.fr' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ clientSecret: 'secret_123', orderId: 'order1', total: 51 });
    expect(Order.create).toHaveBeenCalledWith(expect.objectContaining({ status: 'pending', totalAmount: 51 }));
    expect(stripeService.createPaymentIntent).toHaveBeenCalledWith(5100, expect.objectContaining({ orderId: 'order1' }));
    expect(order.stripePaymentIntentId).toBe('pi_123');
  });

  it('refuse un email invalide', async () => {
    const res = await request(app).post('/api/payments/create-intent').send({ cartId: CART_ID, email: 'nope' });
    expect(res.status).toBe(400);
    expect(stripeService.createPaymentIntent).not.toHaveBeenCalled();
  });

  it('refuse un panier vide', async () => {
    Cart.findById.mockResolvedValue(cartWith([]));
    const res = await request(app).post('/api/payments/create-intent').send({ cartId: CART_ID, email: 'a@b.fr' });
    expect(res.status).toBe(400);
  });

  it('refuse si le stock est insuffisant', async () => {
    Cart.findById.mockResolvedValue(cartWith([{ product, quantity: 10 }]));
    const res = await request(app).post('/api/payments/create-intent').send({ cartId: CART_ID, email: 'a@b.fr' });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/payments/webhook', () => {
  beforeEach(() => jest.clearAllMocks());

  const post = () => request(app).post('/api/payments/webhook').set('Content-Type', 'application/json').set('stripe-signature', 'sig').send('{}');

  it('retourne 400 si la signature est invalide', async () => {
    stripeService.constructEvent.mockImplementation(() => {
      throw new Error('bad signature');
    });
    const res = await post();
    expect(res.status).toBe(400);
  });

  it('passe la commande en paid, décrémente le stock et vide le panier', async () => {
    const order = { status: 'pending', cartId: CART_ID, items: [{ product: PRODUCT_ID, quantity: 2 }], save: jest.fn().mockResolvedValue(true) };
    stripeService.constructEvent.mockReturnValue({ type: 'payment_intent.succeeded', data: { object: { id: 'pi_123' } } });
    Order.findOne.mockResolvedValue(order);
    Product.updateOne.mockResolvedValue({});
    Cart.deleteOne.mockResolvedValue({});

    const res = await post();
    expect(res.status).toBe(200);
    expect(order.status).toBe('paid');
    expect(Product.updateOne).toHaveBeenCalledWith({ _id: PRODUCT_ID, stock: { $gte: 2 } }, { $inc: { stock: -2 } });
    expect(Cart.deleteOne).toHaveBeenCalledWith({ _id: CART_ID });
  });

  it('est idempotent : une commande déjà payée n’est pas retraitée', async () => {
    const order = { status: 'paid', items: [], save: jest.fn() };
    stripeService.constructEvent.mockReturnValue({ type: 'payment_intent.succeeded', data: { object: { id: 'pi_123' } } });
    Order.findOne.mockResolvedValue(order);
    const res = await post();
    expect(res.status).toBe(200);
    expect(order.save).not.toHaveBeenCalled();
    expect(Product.updateOne).not.toHaveBeenCalled();
  });

  it('marque la commande en échec sur payment_failed', async () => {
    stripeService.constructEvent.mockReturnValue({ type: 'payment_intent.payment_failed', data: { object: { id: 'pi_123' } } });
    Order.findOneAndUpdate.mockResolvedValue({});
    await post();
    expect(Order.findOneAndUpdate).toHaveBeenCalledWith({ stripePaymentIntentId: 'pi_123', status: 'pending' }, { status: 'failed' });
  });
});
