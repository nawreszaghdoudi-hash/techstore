import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { createPaymentIntent } from '../api/client';
import CheckoutForm from '../components/CheckoutForm';
import { useCart } from '../context/CartContext';
import { formatPrice, getErrorMessage } from '../utils';

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;

export default function CheckoutPage() {
  const { cart } = useCart();
  const stripePromise = useMemo(() => (publishableKey ? loadStripe(publishableKey) : null), []);
  const [email, setEmail] = useState('');
  const [intent, setIntent] = useState<{ clientSecret: string; orderId: string; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container section center">
        <p className="muted">Votre panier est vide.</p>
        <Link to="/" className="btn btn-primary">Retour au catalogue</Link>
      </div>
    );
  }

  const start = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setIntent(await createPaymentIntent(cart.id, email));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section">
      <h1 className="page-title">Paiement</h1>
      <div className="two-cols">
        <div className="card pad">
          <div className="steps">
            <span className="step done">1 · Coordonnées</span>
            <span className={`step ${intent ? 'done' : ''}`}>2 · Paiement</span>
          </div>

          {!publishableKey && (
            <div className="alert alert-error">Clé Stripe manquante : renseignez <code>VITE_STRIPE_PUBLISHABLE_KEY</code> dans <code>frontend/.env</code>.</div>
          )}

          {!intent ? (
            <form onSubmit={start} className="stack">
              <label className="label" htmlFor="email">Adresse e-mail</label>
              <input id="email" className="input" type="email" required placeholder="vous@exemple.fr" value={email} onChange={(e) => setEmail(e.target.value)} />
              {error && <div className="alert alert-error" role="alert">{error}</div>}
              <button className="btn btn-primary btn-lg" disabled={loading || !publishableKey}>
                {loading ? 'Préparation…' : 'Continuer vers le paiement'}
              </button>
            </form>
          ) : (
            stripePromise && (
              <Elements
                stripe={stripePromise}
                options={{ clientSecret: intent.clientSecret, locale: 'fr', appearance: { theme: 'stripe', variables: { colorPrimary: '#6366f1', borderRadius: '10px' } } }}
              >
                <CheckoutForm orderId={intent.orderId} amountLabel={formatPrice(intent.total)} />
              </Elements>
            )
          )}
        </div>

        <aside className="card summary">
          <h3>Votre commande</h3>
          {cart.items.map(({ product, quantity }) => (
            <div key={product._id} className="summary-row">
              <span>{quantity} × {product.name}</span>
              <span>{formatPrice(product.price * quantity)}</span>
            </div>
          ))}
          <div className="summary-row total"><span>Total</span><span>{formatPrice(cart.total)}</span></div>
        </aside>
      </div>
    </div>
  );
}
