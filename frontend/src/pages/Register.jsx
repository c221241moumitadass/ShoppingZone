import React, { useState } from 'react';
import SectionTitle from '../components/SectionTitle.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function Register({ navigate }) {
  const { register } = useShop();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', address: '' });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      setStatus('Registration successful. You are logged in now.');
      setTimeout(() => navigate('shop'), 700);
    } catch (err) {
      setStatus(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section auth-page">
      <div className="container auth-grid reverse">
        <form className="auth-card" onSubmit={submit}>
          <SectionTitle eyebrow="New Customer" title="Register Account" text="Create your Shopping Zone account to place orders and track your shopping history." />
          <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <textarea placeholder="Delivery address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <button className="primary full" disabled={loading}>{loading ? 'Creating...' : 'Create Account'}</button>
          <button type="button" className="secondary full" onClick={() => navigate('login')}>Already Have Account?</button>
          {status && <div className="status-box">{status}</div>}
        </form>
        <div className="auth-art register-art">
          <span className="eyebrow">Join Shopping Zone</span>
          <h1>Create your account for a better shopping experience</h1>
          <p>Register once and enjoy faster checkout, saved delivery details, wishlist items and order tracking.</p>
          <ul>
            <li>Fast checkout</li>
            <li>Saved profile</li>
            <li>Order tracking</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
