import { useEffect, useState } from 'react';
import { getProducts } from '../api/client';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';
import { CATEGORIES, getErrorMessage } from '../utils';

export default function CatalogPage() {
  const { addItem, loading: cartBusy, error: cartError, clearError } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      getProducts({ category, search: search || undefined })
        .then((data) => {
          setProducts(data);
          setError(null);
        })
        .catch((e) => setError(getErrorMessage(e)))
        .finally(() => setLoading(false));
    }, 250); // debounce de la recherche
    return () => clearTimeout(t);
  }, [category, search]);

  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="chip">Livraison offerte dès 99 €</span>
          <h1>Le meilleur du <span className="gradient-text">matériel informatique</span></h1>
          <p>PC, composants, écrans, réseau : tout pour votre setup, au meilleur prix.</p>
          <input className="input search" type="search" placeholder="Rechercher un produit…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Rechercher" />
        </div>
      </section>

      <div className="container section">
        <div className="filters">
          {['all', ...CATEGORIES].map((c) => (
            <button key={c} className={`pill ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c === 'all' ? 'Tout' : c}
            </button>
          ))}
        </div>

        {cartError && (
          <div className="alert alert-error" role="alert">
            {cartError} <button className="link" onClick={clearError}>Fermer</button>
          </div>
        )}
        {error && <div className="alert alert-error" role="alert">{error}</div>}

        {loading ? (
          <div className="grid">{Array.from({ length: 6 }, (_, i) => <div key={i} className="card skeleton" />)}</div>
        ) : products.length === 0 && !error ? (
          <p className="empty">Aucun produit ne correspond à votre recherche.</p>
        ) : (
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} onAdd={(id) => addItem(id)} disabled={cartBusy} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
