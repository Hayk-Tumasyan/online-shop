import { describe, expect, it } from 'vitest';
import reducer, { addToCart, getCartQuantity, getOrderSummary, removeFromCart, setQuantity } from './cartSlice';
import type { Product } from '../products/types';
import productData from '../products/products.json';
import { setProducts } from '../products/catalog';

setProducts(productData as Product[]);

const product = { id: 1, price: 25 } as Product;

describe('cart shopping flow', () => {
  it('adds a product, changes its quantity, and removes it', () => {
    let state = reducer(undefined, addToCart(106));
    state = reducer(state, addToCart(106));
    expect(getCartQuantity(state.items)).toBe(2);
    state = reducer(state, setQuantity({ productId: 106, quantity: 3 }));
    expect(state.items).toEqual([{ productId: 106, quantity: 3 }]);
    state = reducer(state, removeFromCart(106));
    expect(state.items).toEqual([]);
  });

  it('calculates subtotal, delivery, and total', () => {
    expect(getOrderSummary([{ productId: 1, quantity: 2 }], [product])).toEqual({
      subtotal: 50,
      shipping: 6.99,
      total: 56.99
    });
    expect(getOrderSummary([{ productId: 1, quantity: 4 }], [product])).toEqual({
      subtotal: 100,
      shipping: 0,
      total: 100
    });
  });
});
