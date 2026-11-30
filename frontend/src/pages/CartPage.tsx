import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { CATEGORY_STYLE, formatPrice } from '../utils';

export default function CartPage() {
  const { cart, updateItem, removeItem, loading, error } = useCart();
  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="container section center">
        <div className="empty-state">
          <div className="empty-emoji">🛒</div>
          <h2>Votre panier est vide</h2>
          <p className="muted">Découvrez notre catalogue et ajoutez vos produits préférés.</p>
          <Link to="/" className="btn btn-primary">Voir le catalogue</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section">
      <h1 className="page-title">Mon panier</h1>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="two-cols">
        <div className="stack">
          {items.map(({ product, quantity }) => {
            const s = CATEGORY_STYLE[product.category] ?? CATEGORY_STYLE.Ordinateurs;
            return (
              <div key={product._id} className="card cart-row">
                <div className="cart-thumb" style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }}>{s.emoji}</div>
                <div className="grow">
                  <strong>{product.name}</strong>
                  <div className="muted small">{formatPrice(product.price)} / unité</div>
                </div>
                <div className="qty" role="group" aria-label={`Quantité de ${product.name}`}>
                  <button onClick={() => updateItem(product._id, quantity - 1)} disabled={loading || quantity <= 1} aria-label="Diminuer">−</button>
                  <span data-testid={`qty-${product._id}`}>{quantity}</span>
                  <button onClick={() => updateItem(product._id, quantity + 1)} disabled={loading || quantity >= product.stock} aria-label="Augmenter">+</button>
                </div>
                <div className="line-total">{formatPrice(product.price * quantity)}</div>
                <button className="icon-btn" onClick={() => removeItem(product._id)} disabled={loading} aria-label={`Supprimer ${product.name}`}>🗑️</button>
              </div>
            );
          })}
        </div>

        <aside className="card summary">
          <h3>Récapitulatif</h3>
          <div className="summary-row"><span>Sous-total</span><span>{formatPrice(cart!.total)}</span></div>
          <div className="summary-row"><span>Livraison</span><span className="stock-ok">Offerte</span></div>
          <div className="summary-row total"><span>Total</span><span>{formatPrice(cart!.total)}</span></div>
          <Link to="/checkout" className="btn btn-primary btn-lg">Passer au paiement</Link>
        </aside>
      </div>
    </div>
  );
}
