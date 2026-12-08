import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import cartReducer, { loadCart } from '../features/cart/cartSlice';
import catalogReducer from '../features/catalog/catalogSlice';

export const store = configureStore({
  reducer: { cart: cartReducer, catalog: catalogReducer },
  preloadedState: { cart: loadCart() }
});

store.subscribe(() => {
  localStorage.setItem('megamart-cart', JSON.stringify(store.getState().cart.items));
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
