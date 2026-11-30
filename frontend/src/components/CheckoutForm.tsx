import { useState, type FormEvent } from 'react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';

export default function CheckoutForm({ orderId, amountLabel }: { orderId: string; amountLabel: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setMessage(null);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/success?orderId=${orderId}` },
    });
    // Si tout va bien, Stripe redirige : on n'arrive ici qu'en cas d'erreur
    if (error) setMessage(error.message ?? 'Le paiement a échoué');
    setSubmitting(false);
  };

  return (
    <form onSubmit={onSubmit} className="stack">
      <PaymentElement />
      {message && <div className="alert alert-error" role="alert">{message}</div>}
      <button className="btn btn-primary btn-lg" disabled={!stripe || submitting}>
        {submitting ? 'Paiement en cours…' : `Payer ${amountLabel}`}
      </button>
      <p className="muted small center">🔒 Paiement sécurisé par Stripe — mode test : carte 4242 4242 4242 4242</p>
    </form>
  );
}
