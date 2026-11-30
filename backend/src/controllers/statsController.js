const Order = require('../models/Order');

const round2 = (n) => Math.round(n * 100) / 100;

/** GET /api/stats?days=30 : indicateurs du dashboard (commandes payées uniquement). */
exports.getStats = async (req, res, next) => {
  try {
    const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 365);
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - (days - 1));
    const match = { status: 'paid', createdAt: { $gte: since } };

    const [daily, categories, top] = await Promise.all([
      Order.aggregate([
        { $match: match },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: match },
        { $unwind: '$items' },
        { $group: { _id: '$items.category', revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, units: { $sum: '$items.quantity' } } },
        { $sort: { revenue: -1 } },
      ]),
      Order.aggregate([
        { $match: match },
        { $unwind: '$items' },
        { $group: { _id: '$items.name', revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, units: { $sum: '$items.quantity' } } },
        { $sort: { units: -1 } },
        { $limit: 5 },
      ]),
    ]);

    // Remplit les jours sans vente pour obtenir une courbe continue
    const byDay = new Map(daily.map((d) => [d._id, d]));
    const revenueByDay = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(since);
      d.setUTCDate(since.getUTCDate() + i);
      const key = d.toISOString().slice(0, 10);
      const row = byDay.get(key);
      revenueByDay.push({ date: key, revenue: row ? round2(row.revenue) : 0, orders: row ? row.orders : 0 });
    }

    const revenue = round2(daily.reduce((s, d) => s + d.revenue, 0));
    const orders = daily.reduce((s, d) => s + d.orders, 0);

    res.json({
      days,
      totals: { revenue, orders, averageBasket: orders ? round2(revenue / orders) : 0 },
      revenueByDay,
      byCategory: categories.map((c) => ({ category: c._id, revenue: round2(c.revenue), units: c.units })),
      topProducts: top.map((t) => ({ name: t._id, revenue: round2(t.revenue), units: t.units })),
    });
  } catch (err) {
    next(err);
  }
};
