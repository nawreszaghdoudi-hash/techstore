require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const Order = require('./models/Order');

const products = [
  { name: 'MacBook Air M3 13"', description: 'Ultra-fin, 16 Go RAM, SSD 512 Go. Autonomie 18 h.', price: 1299, category: 'Ordinateurs', stock: 12 },
  { name: 'Dell XPS 15', description: 'Intel Core Ultra 7, 32 Go, écran OLED 3.5K.', price: 1899, category: 'Ordinateurs', stock: 7 },
  { name: 'ASUS ROG Strix G16', description: 'Portable gaming, RTX 4070, 165 Hz.', price: 1749, category: 'Ordinateurs', stock: 5 },
  { name: 'NVIDIA GeForce RTX 4070 Super', description: '12 Go GDDR6X, DLSS 3, ray tracing.', price: 659, category: 'Composants', stock: 9 },
  { name: 'AMD Ryzen 7 7800X3D', description: '8 cœurs, 96 Mo de cache 3D V-Cache.', price: 389, category: 'Composants', stock: 14 },
  { name: 'Corsair Vengeance DDR5 32 Go', description: 'Kit 2x16 Go, 6000 MHz CL36.', price: 119, category: 'Composants', stock: 30 },
  { name: 'Logitech MX Master 3S', description: 'Souris sans fil ergonomique, 8000 DPI.', price: 99, category: 'Périphériques', stock: 40 },
  { name: 'Keychron Q1 Pro', description: 'Clavier mécanique 75 % sans fil, switches Gateron.', price: 199, category: 'Périphériques', stock: 18 },
  { name: 'LG UltraGear 27" QHD 240 Hz', description: 'Dalle Nano IPS, 1 ms, G-Sync compatible.', price: 429, category: 'Écrans', stock: 11 },
  { name: 'Dell UltraSharp U2723QE', description: '27" 4K USB-C hub, IPS Black.', price: 599, category: 'Écrans', stock: 8 },
  { name: 'TP-Link Archer AXE75', description: 'Routeur Wi-Fi 6E tri-bande AXE5400.', price: 189, category: 'Réseau', stock: 22 },
  { name: 'Ubiquiti UniFi Switch Lite 16 PoE', description: '16 ports Gigabit, 8 PoE+.', price: 219, category: 'Réseau', stock: 3 },
  { name: 'Samsung 990 PRO 2 To', description: 'SSD NVMe PCIe 4.0, 7450 Mo/s.', price: 179, category: 'Stockage', stock: 25 },
  { name: 'WD Elements 5 To', description: 'Disque dur externe USB 3.0.', price: 129, category: 'Stockage', stock: 0 },
];

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Product.deleteMany({});
  await Order.deleteMany({ stripePaymentIntentId: /^seed_/ });
  const created = await Product.insertMany(products);
  console.log(`🌱 ${created.length} produits insérés`);

  // Commandes de démonstration (alimentent le dashboard)
  const orders = [];
  for (let d = 59; d >= 0; d--) {
    const weekday = new Date(Date.now() - d * 86400000).getDay();
    const base = weekday === 0 || weekday === 6 ? 3 : 2; // plus de ventes le week-end
    const growth = Math.round((60 - d) / 20); // tendance à la hausse
    const count = rand(0, base + growth);
    for (let k = 0; k < count; k++) {
      const items = Array.from({ length: rand(1, 3) }, () => {
        const p = created[rand(0, created.length - 1)];
        return { product: p._id, name: p.name, category: p.category, price: p.price, quantity: rand(1, 2) };
      });
      const date = new Date(Date.now() - d * 86400000);
      date.setHours(rand(8, 22), rand(0, 59));
      orders.push({
        email: `client${rand(1, 80)}@example.com`,
        items,
        totalAmount: items.reduce((s, i) => s + i.price * i.quantity, 0),
        status: 'paid',
        stripePaymentIntentId: `seed_${d}_${k}_${rand(1000, 9999)}`,
        createdAt: date,
        updatedAt: date,
      });
    }
  }
  await Order.insertMany(orders);
  console.log(`📦 ${orders.length} commandes de démonstration insérées`);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
