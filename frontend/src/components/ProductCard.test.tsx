import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductCard from './ProductCard';
import type { Product } from '../types';

const product: Product = { _id: 'p1', name: 'Souris MX', description: 'Sans fil', price: 99, category: 'Périphériques', stock: 10 };

describe('<ProductCard />', () => {
  it('affiche le nom, le prix et la disponibilité', () => {
    render(<ProductCard product={product} onAdd={() => {}} />);
    expect(screen.getByText('Souris MX')).toBeInTheDocument();
    expect(screen.getByText(/99/)).toBeInTheDocument();
    expect(screen.getByText('En stock')).toBeInTheDocument();
  });

  it('appelle onAdd avec l’identifiant du produit', async () => {
    const onAdd = vi.fn();
    render(<ProductCard product={product} onAdd={onAdd} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }));
    expect(onAdd).toHaveBeenCalledWith('p1');
  });

  it('désactive le bouton en rupture de stock', () => {
    render(<ProductCard product={{ ...product, stock: 0 }} onAdd={() => {}} />);
    expect(screen.getByText('Rupture de stock')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ajouter' })).toBeDisabled();
  });

  it('signale un stock faible', () => {
    render(<ProductCard product={{ ...product, stock: 3 }} onAdd={() => {}} />);
    expect(screen.getByText(/Plus que 3/)).toBeInTheDocument();
  });
});
