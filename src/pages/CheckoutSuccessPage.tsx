import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAppDispatch } from '../app/store';
import { useAuth } from '../app/authContext';
import { supabase } from '../app/supabase';
import { clearCart } from '../features/cart/cartSlice';

export function CheckoutSuccessPage() {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState('Checking your test payment…');

  useEffect(() => {
    if (!sessionId || !user || !supabase) { setStatus('Sign in to check your order.'); return; }
    let active = true;
    let attempts = 0;
    const check = async () => {
      if (!supabase || !active) return;
      const { data } = await supabase.from('orders').select('status').eq('stripe_session_id', sessionId).maybeSingle();
      if (!active) return;
      if (data?.status === 'paid') { dispatch(clearCart()); setStatus('Your test payment succeeded. Your order is saved.'); return; }
      if (++attempts < 15) window.setTimeout(check, 2000);
      else setStatus('Payment status is still updating. Check your orders in a moment.');
    };
    check();
    return () => { active = false; };
  }, [sessionId, user, dispatch]);

  return <div className="container account-page"><div className="page-intro"><span className="overline">TEST CHECKOUT</span><h1>Order status</h1></div><p role="status">{status}</p><Link className="button button-primary" to="/orders">View orders</Link></div>;
}
