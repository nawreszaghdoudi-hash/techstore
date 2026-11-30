import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getOrder } from '../api/client';
import { useCart } from '../context/CartContext';
import type { Order } from '../types';
import { formatPrice } from '../utils';

const MAX_TRIES = 15;

export default function SuccessPage() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');
  const { reset } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const tries = useRef(0);

  // Le statut "paid" arrive via le webhook Stripe : on interroge l'API jusqu'à confirmation
  useEffect(() => {
    if (!orderId) return;
    let stop = false;
    const poll = async () => {
      try {
        const o = await getOrder(orderId);
        if (stop) return;
        setOrder(o);
        if (o.status === 'paid') return reset();
        if (o.status === 'failed') return;
      } catch {
        /* on réessaie */
      }
      if (++tries.current >= MAX_TRIES) return setTimedOut(true);
      setTimeout(() => !stop && poll(), 2000);
    };
    poll();
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  if (!orderId) {
    return <div className="container section center"><p>Aucune commande à afficher.</p><Link to="/" className="btn btn-primary">Catalogue</Link></div>;
  }

  const status = order?.status ?? 'pending';

  return (
    <div className="container section center">
      <div className="card pad confirm">
        {status === 'paid' && (
          <>
            <div className="confirm-icon ok">✓</div>
            <h1>Merci pour votre commande !</h1>
            <p className="muted">Un récapitulatif a été associé à <strong>{order?.email}</strong>.</p>
          </>
        )}
        {status === 'failed' && (
          <>
            <div className="confirm-icon ko">✕</div>
            <h1>Le paiement a échoué</h1>
            <p className="muted">Aucun montant n’a été débité. Vous pouvez réessayer depuis votre panier.</p>
          </>
        )}
        {status === 'pending' && (
          <>
            <div className="spinner" />
            <h1>Confirmation du paiement…</h1>
            <p className="muted">{timedOut ? 'La confirmation prend plus de temps que prévu. Actualisez la page dans un instant.' : 'Nous attendons la validation de votre banque.'}</p>
          </>
        )}

        {order && (
          <div className="receipt">
            <div className="muted small">Commande n° {order._id.slice(-8).toUpperCase()}</div>
            {order.items.map((i) => (
              <div key={i.name} className="summary-row"><span>{i.quantity} × {i.name}</span><span>{formatPrice(i.price * i.quantity)}</span></div>
            ))}
            <div className="summary-row total"><span>Total</span><span>{formatPrice(order.totalAmount)}</span></div>
          </div>
        )}
        <Link to="/" className="btn btn-primary">Continuer mes achats</Link>
      </div>
    </div>
  );
}
