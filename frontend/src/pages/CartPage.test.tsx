import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import CartPage from './CartPage';
import * as cartCtx from '../context/CartContext';

const product = { _id: 'p1', name: 'Clavier', description: '', price: 50, category: 'Périphériques', stock: 4 };

const mockCart = (items: { product: typeof product; quantity: number }[], overrides = {}) =>
  vi.spyOn(cartCtx, 'useCart').mockReturnValue({
    cart: { id: 'c1', items, total: items.reduce((s, i) => s + i.product.price * i.quantity, 0) },
    count: items.length, loading: false, error: null,
    addItem: vi.fn(), updateItem: vi.fn(), removeItem: vi.fn(), reset: vi.fn(), clearError: vi.fn(),
    ...overrides,
  });

const renderPage = () => render(<MemoryRouter><CartPage /></MemoryRouter>);

describe('<CartPage />', () => {
  afterEach(() => vi.restoreAllMocks());

  it('affiche un état vide', () => {
    mockCart([]);
    renderPage();
    expect(screen.getByText('Votre panier est vide')).toBeInTheDocument();
  });

  it('modifie la quantité et supprime un article', async () => {
    const updateItem = vi.fn();
    const removeItem = vi.fn();
    mockCart([{ product, quantity: 2 }], { updateItem, removeItem });
    renderPage();
    await userEvent.click(screen.getByLabelText('Augmenter'));
    expect(updateItem).toHaveBeenCalledWith('p1', 3);
    await userEvent.click(screen.getByLabelText('Supprimer Clavier'));
    expect(removeItem).toHaveBeenCalledWith('p1');
  });

  it('bloque l’augmentation au stock maximum', () => {
    mockCart([{ product, quantity: 4 }]);
    renderPage();
    expect(screen.getByLabelText('Augmenter')).toBeDisabled();
  });

  it('affiche l’erreur du panier', () => {
    mockCart([{ product, quantity: 1 }], { error: 'Stock insuffisant' });
    renderPage();
    expect(screen.getByRole('alert')).toHaveTextContent('Stock insuffisant');
  });
});
