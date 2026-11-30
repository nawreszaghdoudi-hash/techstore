import axios from 'axios';

export const CATEGORIES = ['Ordinateurs', 'Composants', 'Périphériques', 'Écrans', 'Réseau', 'Stockage'] as const;

export const CATEGORY_STYLE: Record<string, { emoji: string; from: string; to: string }> = {
  Ordinateurs: { emoji: '💻', from: '#6366f1', to: '#8b5cf6' },
  Composants: { emoji: '🧠', from: '#0ea5e9', to: '#6366f1' },
  Périphériques: { emoji: '🖱️', from: '#ec4899', to: '#f97316' },
  Écrans: { emoji: '🖥️', from: '#14b8a6', to: '#0ea5e9' },
  Réseau: { emoji: '📡', from: '#f59e0b', to: '#ef4444' },
  Stockage: { emoji: '💾', from: '#22c55e', to: '#14b8a6' },
};

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

export const getErrorMessage = (err: unknown): string => {
  if (axios.isAxiosError(err)) return err.response?.data?.message ?? err.message;
  return err instanceof Error ? err.message : 'Une erreur est survenue';
};
