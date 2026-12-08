import { useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useAppDispatch, useAppSelector } from './store';
import { supabase } from './supabase';
import { replaceCart } from '../features/cart/cartSlice';
import { productFromRow, setProducts } from '../features/products/catalog';
import { AuthContext } from './authContext';

export function ShopProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [catalogReady, setCatalogReady] = useState(false);
  const [error, setError] = useState('');
  const [syncedUser, setSyncedUser] = useState<string | null>(null);
  const cartItems = useAppSelector((state) => state.cart.items);

  useEffect(() => {
    if (!supabase) {
      setError('Shop configuration is missing.');
      setLoading(false);
      return;
    }
    let active = true;
    supabase.from('products').select('*').order('id').then(({ data, error: catalogError }) => {
      if (!active) return;
      if (catalogError) setError(catalogError.message);
      else { setProducts((data ?? []).map(productFromRow)); setCatalogReady(true); }
    });
    supabase.auth.getUser().then(({ data }) => {
      if (active) { setUser(data.user); setLoading(false); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) { setUser(session?.user ?? null); setLoading(false); }
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!user || !supabase) { setSyncedUser(null); return; }
    let active = true;
    supabase.from('cart_items').select('product_id,quantity').eq('user_id', user.id).then(({ data }) => {
      if (active) {
        if (data?.length) dispatch(replaceCart(data.map((row) => ({ productId: row.product_id, quantity: row.quantity }))));
        setSyncedUser(user.id);
      }
    });
    return () => { active = false; };
  }, [user, dispatch]);

  useEffect(() => {
    if (!user || !supabase || syncedUser !== user.id) return;
    const timer = window.setTimeout(async () => {
      if (!supabase) return;
      const { error: deleteError } = await supabase.from('cart_items').delete().eq('user_id', user.id);
      if (deleteError || cartItems.length === 0) return;
      await supabase.from('cart_items').insert(cartItems.map((item) => ({ user_id: user.id, product_id: item.productId, quantity: item.quantity })));
    }, 500);
    return () => window.clearTimeout(timer);
  }, [user, syncedUser, cartItems]);

  return <AuthContext.Provider value={{ user, loading }}>
    {error ? <div className="container empty-state" role="alert">{error}</div> : catalogReady ? children : <div className="container empty-state">Loading shop…</div>}
  </AuthContext.Provider>;
}
