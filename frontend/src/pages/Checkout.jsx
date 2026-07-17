import React, { useMemo, useState } from 'react';
import SectionTitle from '../components/SectionTitle.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { api } from '../services/api.js';

export default function Checkout({ navigate }) {
  const { cart, cartTotal, updateQty, removeFromCart, clearCart, user, token } = useShop();
  const initialCustomer = useMemo(() => ({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address || ''
  }), [user]);
  const [customer, setCustomer] = useState(initialCustomer);
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [status, setStatus] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const shipping = cartTotal > 0 ? 80 : 0;
  const grandTotal = cartTotal + shipping;

  async function placeOrder(e) {
    e.preventDefault();
    if (!user) {
      setStatus('Please login or register before placing order.');
      return;
    }
    try {
      const payload = { customer, items: cart, total: grandTotal, paymentMethod };
      const result = await api.createOrder(payload, token);
      setConfirmedOrder(result.order);
      setStatus('Your order has been placed successfully.');
      clearCart();
    } catch (err) {
      setStatus(err.message);
    }
  }

  if (!user) {
    return (
      <section className="section container checkout-page">
        <SectionTitle eyebrow="Checkout" title="Login Required for Order" text="Users can browse products freely, but must login or register before placing an order." />
        <div className="empty-state auth-required">
          <h3>Please login or register first</h3>
          <p>After login, you can complete checkout and see your own order history.</p>
          <div className="hero-actions center-actions">
            <button className="primary" onClick={() => navigate('login')}>Login</button>
            <button className="secondary" onClick={() => navigate('register')}>Register</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section container checkout-page">
      <SectionTitle eyebrow="Checkout" title="Secure Shopping Checkout" text="Review your selected products, delivery information and payment method before placing the order." />
      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={placeOrder}>
          <h3>Customer Information</h3>
          <input placeholder="Full name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} required />
          <input placeholder="Phone number" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} required />
          <input placeholder="Email address" type="email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
          <textarea placeholder="Delivery address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} required />
          <h3>Payment Method</h3>
          <div className="payment-options">
            {['Cash on Delivery', 'Bkash Demo', 'Card Demo'].map((method) => (
              <label key={method}><input type="radio" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} /> {method}</label>
            ))}
          </div>
          <button disabled={!cart.length} className="primary full">Place Order</button>
          {status && <div className="status-box">{status}</div>}
          {confirmedOrder && (
            <div className="order-confirmation">
              <span>Order Confirmed</span>
              <h3>{confirmedOrder.id}</h3>
              <p>Total: ৳{Number(confirmedOrder.total).toLocaleString()}</p>
              <p>Status: {confirmedOrder.status}</p>
              <button type="button" className="secondary full" onClick={() => navigate('orders')}>View My Orders</button>
            </div>
          )}
        </form>

        <aside className="order-summary">
          <h3>Order Summary</h3>
          {cart.length === 0 ? <p>Your cart is empty.</p> : cart.map((item) => (
            <div className="summary-item" key={item.id}>
              <img src={item.image} alt={item.name} />
              <div><h4>{item.name}</h4><p>৳{item.price.toLocaleString()} × {item.qty}</p></div>
              <div className="qty small-qty"><button type="button" onClick={() => updateQty(item.id, item.qty - 1)}>-</button><span>{item.qty}</span><button type="button" onClick={() => updateQty(item.id, item.qty + 1)}>+</button></div>
              <button type="button" className="remove" onClick={() => removeFromCart(item.id)}>×</button>
            </div>
          ))}
          <div className="bill-row"><span>Subtotal</span><strong>৳{cartTotal.toLocaleString()}</strong></div>
          <div className="bill-row"><span>Shipping</span><strong>৳{shipping}</strong></div>
          <div className="bill-row total"><span>Total</span><strong>৳{grandTotal.toLocaleString()}</strong></div>
          <div className="feature-card">
            <strong>Shopping Promise</strong>
            <p>Quality products, quick delivery demo and simple order tracking for customer convenience.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
