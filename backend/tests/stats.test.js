const request = require('supertest');

jest.mock('../src/models/Order');
const Order = require('../src/models/Order');
const app = require('../src/app');

describe('GET /api/stats', () => {
  it('agrège les ventes et complète les jours sans commande', async () => {
    const today = new Date().toISOString().slice(0, 10);
    Order.aggregate
      .mockResolvedValueOnce([{ _id: today, revenue: 300, orders: 2 }])
      .mockResolvedValueOnce([{ _id: 'Écrans', revenue: 300, units: 2 }])
      .mockResolvedValueOnce([{ _id: 'LG 27"', revenue: 300, units: 2 }]);

    const res = await request(app).get('/api/stats?days=7');
    expect(res.status).toBe(200);
    expect(res.body.revenueByDay).toHaveLength(7);
    expect(res.body.totals).toEqual({ revenue: 300, orders: 2, averageBasket: 150 });
    expect(res.body.byCategory[0].category).toBe('Écrans');
    expect(res.body.topProducts[0].units).toBe(2);
  });
});
