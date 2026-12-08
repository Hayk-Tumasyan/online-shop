import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { getProductById } from '../products/catalog';
import type { Product } from '../products/types';

export interface CartItem {
  productId: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

export const loadCart = (): CartState => {
  try {
    const saved = localStorage.getItem('megamart-cart');
    if (saved) {
      const items = JSON.parse(saved);
      if (Array.isArray(items)) {
        return {
          items: items.filter((item) => {
            const product = getProductById(item.productId);
            return product && product.stock > 0 && Number.isInteger(item.quantity) && item.quantity > 0;
          }).map((item) => ({ productId: item.productId, quantity: Math.min(item.quantity, getProductById(item.productId)!.stock) }))
        };
      }
    }
  } catch {
    // An invalid saved cart should not stop the shop from loading.
  }
  return { items: [] };
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] } as CartState,
  reducers: {
    addToCart(state, action: PayloadAction<number>) {
      const product = getProductById(action.payload);
      if (!product || product.stock <= 0) return;
      const item = state.items.find((entry) => entry.productId === action.payload);
      if (item) {
        if (item.quantity < product.stock) item.quantity += 1;
      } else state.items.push({ productId: action.payload, quantity: 1 });
    },
    setQuantity(state, action: PayloadAction<CartItem>) {
      const item = state.items.find((entry) => entry.productId === action.payload.productId);
      if (!item) return;
      const product = getProductById(action.payload.productId);
      if (!product) return;
      if (action.payload.quantity <= 0) state.items = state.items.filter((entry) => entry !== item);
      else item.quantity = Math.min(product.stock, Math.floor(action.payload.quantity));
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((entry) => entry.productId !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    }
  }
});

export const { addToCart, setQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

export const getCartQuantity = (items: CartItem[]) => items.reduce((sum, item) => sum + item.quantity, 0);

export function getCartSubtotal(items: CartItem[], products: Product[]) {
  const cents = items.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return sum + Math.round((product?.price ?? 0) * 100) * item.quantity;
  }, 0);
  return cents / 100;
}

export function getOrderSummary(items: CartItem[], products: Product[]) {
  const subtotal = getCartSubtotal(items, products);
  const shipping = subtotal === 0 || subtotal >= 100 ? 0 : 6.99;
  return { subtotal, shipping, total: Math.round((subtotal + shipping) * 100) / 100 };
}
