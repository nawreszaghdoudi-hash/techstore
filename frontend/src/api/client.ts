import axios from 'axios';
import type { Cart, Order, Product, Stats } from '../types';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api' });

export const getProducts = (params: { category?: string; search?: string } = {}) =>
  api.get<Product[]>('/products', { params }).then((r) => r.data);

export const createCart = () => api.post<Cart>('/cart').then((r) => r.data);
export const getCart = (id: string) => api.get<Cart>(`/cart/${id}`).then((r) => r.data);
export const addCartItem = (id: string, productId: string, quantity = 1) =>
  api.post<Cart>(`/cart/${id}/items`, { productId, quantity }).then((r) => r.data);
export const updateCartItem = (id: string, productId: string, quantity: number) =>
  api.patch<Cart>(`/cart/${id}/items/${productId}`, { quantity }).then((r) => r.data);
export const removeCartItem = (id: string, productId: string) =>
  api.delete<Cart>(`/cart/${id}/items/${productId}`).then((r) => r.data);

export const createPaymentIntent = (cartId: string, email: string) =>
  api.post<{ clientSecret: string; orderId: string; total: number }>('/payments/create-intent', { cartId, email }).then((r) => r.data);

export const getOrder = (id: string) => api.get<Order>(`/orders/${id}`).then((r) => r.data);
export const getStats = (days: number) => api.get<Stats>('/stats', { params: { days } }).then((r) => r.data);
