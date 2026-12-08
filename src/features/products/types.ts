export type CategoryId =
  | 'groceries'
  | 'home-kitchen'
  | 'fashion'
  | 'electronics'
  | 'beauty'
  | 'home-improvement'
  | 'sports-toys-luggage';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  rating: number;
  stock: number;
  brand: string;
  category: CategoryId;
  image: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  image: string;
}
