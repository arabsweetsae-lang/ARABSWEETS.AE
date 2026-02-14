
export enum Category {
  FOOD = 'مواد غذائية',
  SWEETS = 'حلويات',
  DRINKS = 'مشروبات',
  OTHERS = 'أخرى'
}

export type Language = 'ar' | 'en';

export interface SiteSettings {
  siteName: string;
  siteSlogan: string;
  currency: string;
  phone: string;
  address: string;
  adminPassword: string;
  deliveryFee: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  imageUrl: string;
  barcode?: string;
  stock: number;
  createdAt: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  deliveryFee: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  date: string;
  status: 'pending' | 'completed';
}
