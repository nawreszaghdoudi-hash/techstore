const Stripe = require('stripe');

let client;
const getStripe = () => {
  if (!client) client = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
  return client;
};

/** Crée une intention de paiement (montant en centimes). */
const createPaymentIntent = (amountInCents, metadata = {}) =>
  getStripe().paymentIntents.create({
    amount: amountInCents,
    currency: 'eur',
    automatic_payment_methods: { enabled: true },
    metadata,
  });

/** Vérifie la signature du webhook Stripe. Lève une erreur si invalide. */
const constructEvent = (rawBody, signature) =>
  getStripe().webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);

module.exports = { getStripe, createPaymentIntent, constructEvent };
