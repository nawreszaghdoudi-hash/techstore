import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { count } = useCart();
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="brand">
          <span className="brand-icon">⚡</span> TechStore
        </NavLink>
        <nav className="nav-links">
          <NavLink to="/" end>Catalogue</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/cart" className="cart-link" aria-label="Panier">
            🛒 Panier
            {count > 0 && <span className="badge" data-testid="cart-count">{count}</span>}
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
