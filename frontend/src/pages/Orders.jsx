import React, { useEffect, useState } from 'react';
import SectionTitle from '../components/SectionTitle.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { api } from '../services/api.js';

export default function Orders({ navigate }) {
  const { user, token } = useShop();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadOrders() {
    if (!user) return;
    setLoading(true);
    try {
      const data = await api.myOrders(token);
      setOrders(data.orders || []);
      setStatus('');
    } catch (err) {
      setStatus(err.message || 'Could not load orders');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadOrders(); }, [user]);

  if (!user) {
    return (
      <section className="section container">
        <SectionTitle eyebrow="My Orders" title="Login Required" text="Customers can see only their own orders after login." />
        <div className="empty-state">
          <h3>Please login first</h3>
          <p>Login to see your Shopping Zone order history.</p>
          <div className="hero-actions center-actions">
            <button className="primary" onClick={() => navigate('login')}>Login</button>
            <button className="secondary" onClick={() => navigate('register')}>Register</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section container orders-page">
      <div className="admin-head">
        <SectionTitle eyebrow="Customer Account" title="My Order History" text="Track your order ID, total amount and current delivery status from your account." />
        <button className="secondary" onClick={loadOrders}>{loading ? 'Loading...' : 'Refresh'}</button>
      </div>
      {status && <div className="status-box error">{status}</div>}
      {orders.length === 0 ? (
        <div className="empty-state"><h3>No orders yet</h3><p>Add items to cart and complete checkout to see your order here.</p><button className="primary" onClick={() => navigate('shop')}>Shop Now</button></div>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <article className="customer-order" key={order.id}>
              <div className="customer-order-head">
                <div><span>Order ID</span><strong>{order.id}</strong></div>
                <div><span>Status</span><strong className="status-pill">{order.status}</strong></div>
                <div><span>Total</span><strong>৳{Number(order.total).toLocaleString()}</strong></div>
              </div>
              <div className="order-product-row">
                {order.items.map((item) => (
                  <div key={`${order.id}-${item.id}`} className="order-mini-item">
                    <img src={item.image} alt={item.name} />
                    <div><strong>{item.name}</strong><span>৳{item.price.toLocaleString()} × {item.qty}</span></div>
                  </div>
                ))}
              </div>
              <p className="muted">Placed on: {new Date(order.createdAt).toLocaleString()}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
