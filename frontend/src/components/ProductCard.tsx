import type { Product } from '../types';
import { CATEGORY_STYLE, formatPrice } from '../utils';

interface Props {
  product: Product;
  onAdd: (productId: string) => void;
  disabled?: boolean;
}

export default function ProductCard({ product, onAdd, disabled }: Props) {
  const style = CATEGORY_STYLE[product.category] ?? CATEGORY_STYLE.Ordinateurs;
  const soldOut = product.stock === 0;

  return (
    <article className="card product-card">
      <div className="product-visual" style={{ background: `linear-gradient(135deg, ${style.from}, ${style.to})` }}>
        {product.image ? <img src={product.image} alt={product.name} loading="lazy" /> : <span className="product-emoji">{style.emoji}</span>}
        <span className="chip chip-light">{product.category}</span>
      </div>
      <div className="product-body">
        <h3>{product.name}</h3>
        <p className="muted">{product.description}</p>
        <div className="product-footer">
          <div>
            <div className="price">{formatPrice(product.price)}</div>
            {soldOut ? (
              <span className="stock stock-out">Rupture de stock</span>
            ) : product.stock <= 5 ? (
              <span className="stock stock-low">Plus que {product.stock} en stock</span>
            ) : (
              <span className="stock stock-ok">En stock</span>
            )}
          </div>
          <button className="btn btn-primary" onClick={() => onAdd(product._id)} disabled={soldOut || disabled}>
            Ajouter
          </button>
        </div>
      </div>
    </article>
  );
}
