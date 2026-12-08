import type { Category, CategoryId, Product } from './types';

export const products: Product[] = [];

export function setProducts(next: Product[]) {
  products.splice(0, products.length, ...next);
}

export function productFromRow(row: Record<string, unknown>): Product {
  return {
    id: Number(row.id), name: String(row.name), description: String(row.description),
    price: Number(row.price_cents) / 100, originalPrice: Number(row.original_price_cents) / 100,
    rating: Number(row.rating), stock: Number(row.stock), brand: String(row.brand),
    category: row.category as CategoryId, image: String(row.image)
  };
}

export const categories: Category[] = [
  { id: 'groceries', name: 'Groceries & fruits', shortName: 'Groceries', image: '/products/30.webp' },
  { id: 'home-kitchen', name: 'Home & kitchen', shortName: 'Home & kitchen', image: '/products/14.webp' },
  { id: 'fashion', name: 'Fashion', shortName: 'Fashion', image: '/products/180.webp' },
  { id: 'electronics', name: 'Electronics', shortName: 'Electronics', image: '/products/130.webp' },
  { id: 'beauty', name: 'Beauty', shortName: 'Beauty', image: '/products/3.webp' },
  { id: 'home-improvement', name: 'Home improvement', shortName: 'Home', image: '/products/45.webp' },
  { id: 'sports-toys-luggage', name: 'Sports, toys & luggage', shortName: 'Sports & more', image: '/products/140.webp' }
];

export const getProductById = (id: number) => products.find((product) => product.id === id);
export const getCategoryById = (id: string) => categories.find((category) => category.id === id);
export const getProductsByCategory = (id: CategoryId) => products.filter((product) => product.category === id);

export const formatPrice = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
