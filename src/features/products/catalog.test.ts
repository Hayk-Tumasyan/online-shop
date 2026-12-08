import { describe, expect, it } from 'vitest';
import { categories, getCategoryById, getProductById, getProductsByCategory } from './catalog';

describe('product selection', () => {
  it('opens a product from each category', () => {
    for (const category of categories) {
      const firstProduct = getProductsByCategory(category.id)[0];
      expect(firstProduct, category.name).toBeDefined();
      expect(getProductById(firstProduct.id)).toEqual(firstProduct);
      expect(getCategoryById(firstProduct.category)).toEqual(category);
    }
  });
});
