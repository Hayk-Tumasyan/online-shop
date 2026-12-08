import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../app/supabase';
import { useAuth } from '../app/authContext';

export function AccountPage() {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const result = mode === 'signin'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    setMessage(result.error?.message ?? (mode === 'signup' ? 'Check your email to confirm your account.' : 'Signed in.'));
    setBusy(false);
  }

  return <div className="container account-page"><div className="page-intro"><span className="overline">YOUR ACCOUNT</span><h1>{user ? 'Welcome back' : mode === 'signin' ? 'Sign in' : 'Create an account'}</h1></div>
    {user ? <div className="account-panel"><p>Signed in as <strong>{user.email}</strong></p><p>Your cart is saved to your account.</p><Link className="button button-primary" to="/orders">View orders</Link><button className="button" onClick={() => supabase?.auth.signOut()}>Sign out</button></div>
      : <form className="account-panel account-form" onSubmit={submit}><label>Email<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Password<input type="password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} /></label><button className="button button-primary" disabled={busy}>{mode === 'signin' ? 'Sign in' : 'Create account'}</button><button type="button" className="text-button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMessage(''); }}>{mode === 'signin' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}</button></form>}
    {message && <p role="status">{message}</p>}
  </div>;
}
