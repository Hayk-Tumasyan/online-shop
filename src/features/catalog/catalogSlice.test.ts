import { describe, expect, it } from 'vitest';
import { filterAndSortProducts } from './catalogSlice';
import type { Product } from '../products/types';

const products = [
  { id: 1, name: 'Smart Watch', brand: 'Acme', description: 'Wearable', price: 90, rating: 4.6 },
  { id: 2, name: 'Coffee Maker', brand: 'Home Co', description: 'Kitchen', price: 45, rating: 4.9 },
  { id: 3, name: 'Smart Phone', brand: 'Acme', description: 'Mobile', price: 120, rating: 4.1 }
] as Product[];

describe('catalog selection', () => {
  it('filters by product name and sorts matching results by price', () => {
    expect(filterAndSortProducts(products, 'smart', 'price-low').map((product) => product.id)).toEqual([1, 3]);
    expect(filterAndSortProducts(products, 'acme', 'price-high').map((product) => product.id)).toEqual([3, 1]);
  });

  it('does not change the original product order when sorting', () => {
    filterAndSortProducts(products, '', 'rating');
    expect(products.map((product) => product.id)).toEqual([1, 2, 3]);
  });
});
