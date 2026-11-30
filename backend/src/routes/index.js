const router = require('express').Router();
const products = require('../controllers/productController');
const cart = require('../controllers/cartController');
const payments = require('../controllers/paymentController');
const orders = require('../controllers/orderController');
const stats = require('../controllers/statsController');

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.get('/products', products.listProducts);
router.get('/products/:id', products.getProduct);

router.post('/cart', cart.createCart);
router.get('/cart/:cartId', cart.getCart);
router.post('/cart/:cartId/items', cart.addItem);
router.patch('/cart/:cartId/items/:productId', cart.updateItem);
router.delete('/cart/:cartId/items/:productId', cart.removeItem);

router.post('/payments/create-intent', payments.createIntent);
// Le webhook reçoit un corps brut (voir app.js) pour vérifier la signature Stripe
router.post('/payments/webhook', payments.handleWebhook);

router.get('/orders/:id', orders.getOrder);
router.get('/stats', stats.getStats);

module.exports = router;
