const request = require('supertest');

jest.mock('../src/models/Product');
const Product = require('../src/models/Product');
const app = require('../src/app');

const sample = [{ _id: '64b7f0c2a1b2c3d4e5f60001', name: 'Souris', price: 20, category: 'Périphériques', stock: 4 }];

describe('GET /api/products', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retourne la liste des produits', async () => {
    Product.find.mockReturnValue({ sort: jest.fn().mockResolvedValue(sample) });
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(Product.find).toHaveBeenCalledWith({});
  });

  it('filtre par catégorie et recherche', async () => {
    Product.find.mockReturnValue({ sort: jest.fn().mockResolvedValue([]) });
    await request(app).get('/api/products?category=Écrans&search=lg');
    const filter = Product.find.mock.calls[0][0];
    expect(filter.category).toBe('Écrans');
    expect(filter.name.$options).toBe('i');
  });

  it('retourne 400 pour un identifiant invalide', async () => {
    const res = await request(app).get('/api/products/abc');
    expect(res.status).toBe(400);
  });

  it('retourne 404 si le produit est introuvable', async () => {
    Product.findById.mockResolvedValue(null);
    const res = await request(app).get('/api/products/64b7f0c2a1b2c3d4e5f60001');
    expect(res.status).toBe(404);
  });
});

describe('Routes inconnues', () => {
  it('retourne 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/introuvable/i);
  });
});
