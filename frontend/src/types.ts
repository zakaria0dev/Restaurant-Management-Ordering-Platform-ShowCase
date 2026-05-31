export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category_id: string;
  category?: Category;
  image: string;
  stock: number;
  low_stock_threshold: number;
  active: boolean;
}

export interface Category {
  id: 'burgers' | 'sides' | 'drinks' | 'desserts' | 'combos';
  name: string;
  icon: string;
  active: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  specialInstructions?: string;
}

export interface Order {
  id: string; // e.g. "402"
  customerName?: string;
  customerPhone?: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'Waiting for Payment' | 'Paid' | 'In Preparation' | 'Ready for Pickup' | 'Completed';
  paymentMethod?: 'Cash' | 'Card';
  amountReceived?: number;
  change?: number;
  createdAt: string; // ISO String
  prepTimeMinutes: number; // e.g. 12-15 or number
}

export type UserRole = 'customer' | 'cashier' | 'kitchen' | 'admin';

export interface Coupon {
  code: string;
  discountPercent: number;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  hours: string;
  distance: string;
  mapUrl: string;
  isOpen: boolean;
}

export interface Bundle {
  id: string;
  name: string;
  description: string;
  price: number;
  discount_percent: number;
  image?: string;
  product_ids: string[];
  active: boolean;
}
