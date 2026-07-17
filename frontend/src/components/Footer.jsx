import React, { useState } from 'react';
import { api } from '../services/api.js';

export default function Footer({ navigate }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  async function subscribe(e) {
    e.preventDefault();
    try {
      await api.newsletter({ email });
      setMessage('Subscribed successfully.');
      setEmail('');
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h2>Shopping Zone</h2>
          <p>A professional online fashion store for men, women and kids with beautiful collections, easy cart and smooth checkout experience.</p>
        </div>
        <div>
          <h4>Collections</h4>
          <button onClick={() => navigate('shop', { category: 'Men' })}>Men Collection</button>
          <button onClick={() => navigate('shop', { category: 'Women' })}>Women Collection</button>
          <button onClick={() => navigate('shop', { category: 'Kids' })}>Kids Collection</button>
        </div>
        <div>
          <h4>Customer</h4>
          <button onClick={() => navigate('login')}>Login / Register</button>
          <button onClick={() => navigate('checkout')}>Checkout</button>
          <button onClick={() => navigate('orders')}>My Orders</button>
          <button onClick={() => navigate('contact')}>Contact Support</button>
        </div>
        <form onSubmit={subscribe} className="newsletter">
          <h4>Newsletter</h4>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" type="email" required />
          <button>Subscribe</button>
          {message && <small>{message}</small>}
        </form>
      </div>
      <div className="copyright">© 2026 Shopping Zone. All rights reserved.</div>
    </footer>
  );
}
