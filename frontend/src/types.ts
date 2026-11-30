export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  total: number;
}

export interface Order {
  _id: string;
  email: string;
  status: 'pending' | 'paid' | 'failed';
  totalAmount: number;
  items: { name: string; price: number; quantity: number }[];
}

export interface Stats {
  days: number;
  totals: { revenue: number; orders: number; averageBasket: number };
  revenueByDay: { date: string; revenue: number; orders: number }[];
  byCategory: { category: string; revenue: number; units: number }[];
  topProducts: { name: string; revenue: number; units: number }[];
}
