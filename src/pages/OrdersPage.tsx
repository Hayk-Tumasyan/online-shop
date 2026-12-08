import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../app/authContext';
import { supabase } from '../app/supabase';
import { formatPrice } from '../features/products/catalog';

type Order = { id: string; status: string; total_cents: number; created_at: string };

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!user || !supabase) return;
    let active = true;
    supabase.from('orders').select('id,status,total_cents,created_at').order('created_at', { ascending: false }).then(({ data, error: queryError }) => {
      if (active) { setOrders(data ?? []); setError(queryError?.message ?? ''); }
    });
    return () => { active = false; };
  }, [user]);
  return <div className="container account-page"><div className="page-intro"><span className="overline">YOUR PURCHASES</span><h1>Orders</h1></div>{!user ? <p><Link to="/account">Sign in</Link> to see your orders.</p> : error ? <p role="alert">{error}</p> : orders.length === 0 ? <p>No orders yet.</p> : <div className="account-panel">{orders.map((order) => <div className="order-row" key={order.id}><span>{new Date(order.created_at).toLocaleDateString()}</span><span>{order.status}</span><strong>{formatPrice(order.total_cents / 100)}</strong></div>)}</div>}</div>;
}
