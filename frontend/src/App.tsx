import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import CartPage from './pages/CartPage';
import CatalogPage from './pages/CatalogPage';
import CheckoutPage from './pages/CheckoutPage';
import DashboardPage from './pages/DashboardPage';
import SuccessPage from './pages/SuccessPage';

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<div className="container section center"><h1>404</h1><p className="muted">Page introuvable</p></div>} />
        </Routes>
      </main>
      <footer className="footer">© {new Date().getFullYear()} TechStore · Projet workshop fullstack</footer>
    </>
  );
}
