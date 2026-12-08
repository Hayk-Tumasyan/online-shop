import { describe, expect, it } from 'vitest';
import productData from './products.json';
import { categories, getCategoryById, getProductById, getProductsByCategory, productFromRow, setProducts } from './catalog';

setProducts(productData as typeof import('./catalog').products);

describe('product selection', () => {
  it('opens a product from each category', () => {
    for (const category of categories) {
      const firstProduct = getProductsByCategory(category.id)[0];
      expect(firstProduct, category.name).toBeDefined();
      expect(getProductById(firstProduct.id)).toEqual(firstProduct);
      expect(getCategoryById(firstProduct.category)).toEqual(category);
    }
  });

  it('maps database cents to display prices', () => {
    const product = productFromRow({ id: 1, name: 'Test', description: 'Demo', price_cents: 1299, original_price_cents: 1599, rating: 4.5, stock: 2, brand: 'MegaMart', category: 'groceries', image: '/products/1.webp' });
    expect(product.price).toBe(12.99);
    expect(product.originalPrice).toBe(15.99);
  });
});
