import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider, useCart } from './CartContext';
import * as api from '../api/client';
import type { Cart } from '../types';

vi.mock('../api/client');

const product = { _id: 'p1', name: 'Souris', description: '', price: 20, category: 'Périphériques', stock: 5 };
const cartWith = (quantity: number): Cart => ({ id: 'c1', items: [{ product, quantity }], total: 20 * quantity });

function Probe() {
  const { count, error, addItem } = useCart();
  return (
    <div>
      <span data-testid="count">{count}</span>
      <span data-testid="error">{error}</span>
      <button onClick={() => addItem('p1')}>add</button>
    </div>
  );
}

const setup = () => render(<CartProvider><Probe /></CartProvider>);

describe('CartContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
  });

  it('crée un panier à la première addition et met à jour le compteur', async () => {
    vi.mocked(api.createCart).mockResolvedValue({ id: 'c1', items: [], total: 0 });
    vi.mocked(api.addCartItem).mockResolvedValue(cartWith(2));
    setup();
    await userEvent.click(screen.getByText('add'));
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('2'));
    expect(api.createCart).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('techstore.cartId')).toBe('c1');
  });

  it('expose le message d’erreur de l’API', async () => {
    localStorage.setItem('techstore.cartId', 'c1');
    vi.mocked(api.getCart).mockResolvedValue(cartWith(1));
    vi.mocked(api.addCartItem).mockRejectedValue(new Error('Stock insuffisant'));
    setup();
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('1'));
    await userEvent.click(screen.getByText('add'));
    await waitFor(() => expect(screen.getByTestId('error')).toHaveTextContent('Stock insuffisant'));
  });

  it('oublie un panier expiré côté serveur', async () => {
    localStorage.setItem('techstore.cartId', 'old');
    vi.mocked(api.getCart).mockRejectedValue(new Error('404'));
    setup();
    await waitFor(() => expect(localStorage.getItem('techstore.cartId')).toBeNull());
  });
});
