import React, { useState } from 'react';
import SectionTitle from '../components/SectionTitle.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function Login({ navigate }) {
  const { login } = useShop();
  const [form, setForm] = useState({ email: 'customer@shoppingzone.com', password: 'customer123' });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form);
      setStatus('Login successful. You can continue shopping now.');
      setTimeout(() => navigate('shop'), 500);
    } catch (err) {
      setStatus(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section auth-page">
      <div className="container auth-grid">
        <div className="auth-art">
          <span className="eyebrow">Customer Login</span>
          <h1>Login and continue your shopping journey</h1>
          <p>Sign in to save your cart, place orders and view your own order history from your Shopping Zone account.</p>
          <ul>
            <li>Easy account access</li>
            <li>Secure checkout flow</li>
            <li>Personal order history</li>
          </ul>
        </div>
        <form className="auth-card" onSubmit={submit}>
          <SectionTitle eyebrow="Welcome Back" title="Login" text="Use the demo customer account or login with a registered account." />
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <button className="primary full" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
          <button type="button" className="secondary full" onClick={() => navigate('register')}>Create New Account</button>
          {status && <div className="status-box">{status}</div>}
          <small>Demo login: customer@shoppingzone.com / customer123</small>
        </form>
      </div>
    </section>
  );
}
