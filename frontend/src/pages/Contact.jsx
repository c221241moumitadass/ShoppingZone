import React, { useState } from 'react';
import SectionTitle from '../components/SectionTitle.jsx';
import { api } from '../services/api.js';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      await api.contact(form);
      setStatus('Thank you! Your message has been received.');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setStatus(err.message);
    }
  }

  return (
    <section className="section container">
      <SectionTitle eyebrow="Contact" title="Customer Support" text="Need help with product size, delivery, return or payment? Send us your message." />
      <div className="contact-grid">
        <form onSubmit={submit} className="contact-form">
          <input placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="Email address" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <textarea placeholder="Write your message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          <button className="primary">Send Message</button>
          {status && <div className="status-box">{status}</div>}
        </form>
        <div className="contact-card">
          <h3>Shopping Zone Office</h3>
          <p><b>Email:</b> support@shoppingzone.demo</p>
          <p><b>Phone:</b> +880 1700-000000</p>
          <p><b>Address:</b> Dhaka, Bangladesh</p>
          <div className="feature-card"><b>Support Hours:</b> Saturday to Thursday, 10:00 AM - 8:00 PM</div>
        </div>
      </div>
    </section>
  );
}
