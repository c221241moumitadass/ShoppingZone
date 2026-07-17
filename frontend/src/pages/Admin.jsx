import React, { useEffect, useMemo, useState } from 'react';
import SectionTitle from '../components/SectionTitle.jsx';
import { api } from '../services/api.js';

const emptyProduct = {
  name: '', category: 'Women', section: 'Dress', price: '', oldPrice: '', rating: '4.5', stock: '', tag: 'New', image: '', description: '', colors: 'Black, White', sizes: 'S, M, L'
};
const categories = ['Men', 'Women', 'Kids'];
const sections = ['Dress', 'Shoes', 'Bags', 'Makeup', 'Accessories'];
const statuses = ['Processing', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
const tabs = [
  ['overview', 'Overview'],
  ['products', 'Products'],
  ['orders', 'Orders'],
  ['customers', 'Customers'],
  ['messages', 'Messages']
];

export default function Admin() {
  const [login, setLogin] = useState({ email: 'admin@shoppingzone.com', password: 'admin123' });
  const [token, setToken] = useState(() => localStorage.getItem('shoppingzone_admin_token') || '');
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  const formTitle = useMemo(() => editingId ? 'Update Product' : 'Add New Product', [editingId]);
  const filteredProducts = useMemo(() => {
    const term = productSearch.trim().toLowerCase();
    if (!term) return products;
    return products.filter((p) => [p.name, p.category, p.section, p.tag].join(' ').toLowerCase().includes(term));
  }, [products, productSearch]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    setError('');
    try {
      const data = await api.adminLogin(login);
      localStorage.setItem('shoppingzone_admin_token', data.token);
      setToken(data.token);
    } catch (err) {
      setError(err.message || 'Admin login failed');
    } finally {
      setLoading(false);
    }
  }

  async function loadAdminData() {
    if (!token) return;
    setLoading(true);
    try {
      const [statsRes, ordersRes, productsRes, customersRes, messagesRes] = await Promise.all([
        api.adminStats(token), api.adminOrders(token), api.adminProducts(token), api.adminCustomers(token), api.adminMessages(token)
      ]);
      setStats(statsRes.stats);
      setOrders(ordersRes.orders || []);
      setProducts(productsRes.products || []);
      setCustomers(customersRes.customers || []);
      setMessages(messagesRes.messages || statsRes.recentMessages || []);
      setError('');
    } catch (err) {
      setError('Admin data could not load. Please make sure the server is running.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAdminData(); }, [token]);

  async function refreshAfterChange(successMessage) {
    await loadAdminData();
    setStatus(successMessage);
    setError('');
  }

  function logout() {
    localStorage.removeItem('shoppingzone_admin_token');
    setToken('');
    setStats(null);
    setOrders([]);
    setProducts([]);
    setCustomers([]);
    setMessages([]);
  }

  function editProduct(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      section: product.section,
      price: product.price,
      oldPrice: product.oldPrice,
      rating: product.rating,
      stock: product.stock,
      tag: product.tag,
      image: product.image,
      description: product.description,
      colors: product.colors?.join(', ') || '',
      sizes: product.sizes?.join(', ') || ''
    });
    setTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId('');
    setForm(emptyProduct);
  }

  async function submitProduct(e) {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    setError('');
    try {
      if (editingId) {
        const data = await api.adminUpdateProduct(editingId, form, token);
        setProducts((current) => current.map((product) => product.id === editingId ? data.product : product));
        if (data.stats) setStats(data.stats);
        resetForm();
        await refreshAfterChange('✅ Product updated successfully.');
      } else {
        const data = await api.adminCreateProduct(form, token);
        setProducts((current) => [data.product, ...current]);
        if (data.stats) setStats(data.stats);
        resetForm();
        await refreshAfterChange('✅ Product added successfully.');
      }
      window.dispatchEvent(new Event('shoppingzone-products-changed'));
    } catch (err) {
      setError(err.message || 'Product action failed');
    } finally {
      setLoading(false);
    }
  }

  async function deleteProduct(id) {
    const ok = window.confirm('Are you sure you want to delete this product?');
    if (!ok) return;
    setLoading(true);
    setStatus('');
    setError('');
    try {
      const data = await api.adminDeleteProduct(id, token);
      setProducts((current) => current.filter((product) => product.id !== id));
      if (data.stats) setStats(data.stats);
      await refreshAfterChange('✅ Product deleted successfully.');
      window.dispatchEvent(new Event('shoppingzone-products-changed'));
    } catch (err) {
      setError(err.message || 'Delete failed');
    } finally {
      setLoading(false);
    }
  }

  async function updateOrderStatus(id, nextStatus) {
    setStatus('');
    setError('');
    try {
      const data = await api.adminUpdateOrderStatus(id, nextStatus, token);
      setOrders((current) => current.map((order) => order.id === id ? data.order : order));
      if (data.stats) setStats(data.stats);
      await refreshAfterChange('✅ Order status updated.');
    } catch (err) {
      setError(err.message || 'Order status update failed');
    }
  }

  async function deleteOrder(id) {
    if (!window.confirm('Delete this order from admin panel?')) return;
    try {
      const data = await api.adminDeleteOrder(id, token);
      setOrders((current) => current.filter((order) => order.id !== id));
      if (data.stats) setStats(data.stats);
      await refreshAfterChange('✅ Order deleted successfully.');
    } catch (err) {
      setError(err.message || 'Order delete failed');
    }
  }

  async function deleteMessage(id) {
    if (!window.confirm('Delete this customer message?')) return;
    try {
      const data = await api.adminDeleteMessage(id, token);
      setMessages((current) => current.filter((message) => message.id !== id));
      if (data.stats) setStats(data.stats);
      await refreshAfterChange('✅ Message deleted successfully.');
    } catch (err) {
      setError(err.message || 'Message delete failed');
    }
  }

  if (!token) {
    return (
      <section className="admin-shell public-admin-login">
        <div className="admin-login-hero">
          <span className="admin-badge">Owner Panel</span>
          <h1>Shopping Zone Admin</h1>
          <p>Manage products, orders, customers and support messages from one clean dashboard.</p>
          <div className="admin-login-features">
            <span>Product Management</span>
            <span>Order Tracking</span>
            <span>Customer Records</span>
            <span>Store Statistics</span>
          </div>
        </div>
        <form onSubmit={handleLogin} className="admin-login-form admin-login-clean">
          <h3>Admin Login</h3>
          <input type="email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} placeholder="Admin email" required />
          <input type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} placeholder="Admin password" required />
          <button className="primary full" disabled={loading}>{loading ? 'Checking...' : 'Login as Admin'}</button>
          {error && <div className="status-box error">{error}</div>}
          <small>Demo admin: admin@shoppingzone.com / admin123</small>
        </form>
      </section>
    );
  }

  return (
    <section className="admin-dashboard-page">
      <aside className="admin-sidebar">
        <button className="admin-logo" onClick={() => setTab('overview')}><span>SZ</span><strong>Shopping Zone</strong><small>Admin Panel</small></button>
        <div className="admin-nav-list">
          {tabs.map(([key, label]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>)}
        </div>
        <button className="admin-back" onClick={() => { window.location.hash = '/home'; }}>Open Store</button>
        <button className="admin-logout" onClick={logout}>Logout</button>
      </aside>

      <main className="admin-main-panel">
        <div className="admin-topbar">
          <div>
            <span className="eyebrow">Admin Dashboard</span>
            <h1>Store Management</h1>
            <p>Update products, manage customer orders, check customers and review support messages.</p>
          </div>
          <button className="secondary" onClick={loadAdminData}>{loading ? 'Refreshing...' : 'Refresh Data'}</button>
        </div>

        {error && <div className="status-box error">{error}</div>}
        {status && <div className="status-box">{status}</div>}

        {tab === 'overview' && (
          <div className="admin-overview">
            {stats && (
              <div className="stats-grid admin-stats pro-stats">
                <div><span>Total Products</span><strong>{stats.totalProducts}</strong></div>
                <div><span>Total Orders</span><strong>{stats.totalOrders}</strong></div>
                <div><span>Customers</span><strong>{stats.totalUsers}</strong></div>
                <div><span>Total Sales</span><strong>৳{stats.totalRevenue.toLocaleString()}</strong></div>
              </div>
            )}
            <div className="admin-overview-grid">
              <div className="backend-card admin-card-modern">
                <h3>Quick Actions</h3>
                <div className="quick-action-grid">
                  <button onClick={() => setTab('products')}>Add Product</button>
                  <button onClick={() => setTab('products')}>Edit Product</button>
                  <button onClick={() => setTab('orders')}>Manage Orders</button>
                  <button onClick={() => setTab('messages')}>Customer Messages</button>
                </div>
              </div>
              <div className="backend-card admin-card-modern">
                <h3>Recent Orders</h3>
                {orders.slice(0, 4).length === 0 ? <p>No orders yet.</p> : orders.slice(0, 4).map((order) => (
                  <div className="admin-mini-row" key={order.id}>
                    <span>{order.id}</span><strong>৳{Number(order.total).toLocaleString()}</strong><b>{order.status}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="admin-product-grid">
            <form className="product-form backend-card admin-card-modern" onSubmit={submitProduct}>
              <h3>{formTitle}</h3>
              <div className="form-two">
                <input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <input placeholder="Tag" value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} />
              </div>
              <div className="form-two">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
                <select value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>{sections.map((s) => <option key={s}>{s}</option>)}</select>
              </div>
              <div className="form-three">
                <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                <input type="number" placeholder="Old price" value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} />
                <input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              </div>
              <div className="form-two">
                <input type="number" step="0.1" min="0" max="5" placeholder="Rating" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
                <input placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} required />
              </div>
              <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              <div className="form-two">
                <input placeholder="Colors: Red, Black" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} />
                <input placeholder="Sizes: S, M, L" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} />
              </div>
              {form.image && <img className="admin-preview" src={form.image} alt="Product preview" onError={(e) => { e.currentTarget.src = '/images/fallback.svg'; }} />}
              <div className="hero-actions">
                <button className="primary" disabled={loading}>{editingId ? 'Update Product' : 'Add Product'}</button>
                {editingId && <button type="button" className="secondary" onClick={resetForm}>Cancel Edit</button>}
              </div>
            </form>

            <div className="backend-card product-admin-list admin-card-modern">
              <div className="admin-list-head">
                <div><h3>Product List</h3><p className="muted">Add, edit, update or remove any product from the store.</p></div>
                <input className="admin-search" placeholder="Search product..." value={productSearch} onChange={(e) => setProductSearch(e.target.value)} />
              </div>
              <div className="admin-product-list">
                {filteredProducts.map((product) => (
                  <article key={product.id} className="admin-product-row">
                    <img src={product.image} alt={product.name} onError={(e) => { e.currentTarget.src = '/images/fallback.svg'; }} />
                    <div>
                      <strong>{product.name}</strong>
                      <span>{product.category} / {product.section} • Stock: {product.stock}</span>
                      <b>৳{Number(product.price).toLocaleString()}</b>
                    </div>
                    <div className="row-actions">
                      <button className="secondary small" onClick={() => editProduct(product)}>Edit</button>
                      <button className="danger small" onClick={() => deleteProduct(product.id)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="backend-card admin-card-modern">
            <h3>Order Management</h3>
            {orders.length === 0 ? <p>No orders placed yet. Place an order from customer checkout page, then it will appear here.</p> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Order ID</th><th>Customer</th><th>Phone</th><th>Total</th><th>Status</th><th>Change Status</th><th>Action</th></tr></thead>
                  <tbody>{orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.customer.name}</td>
                      <td>{order.customer.phone}</td>
                      <td>৳{Number(order.total).toLocaleString()}</td>
                      <td><span className="status-pill">{order.status}</span></td>
                      <td><select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></td>
                      <td><button className="danger small" onClick={() => deleteOrder(order.id)}>Delete</button></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'customers' && (
          <div className="backend-card admin-card-modern">
            <h3>Registered Customers</h3>
            {customers.length === 0 ? <p>No customer account yet.</p> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Joined</th></tr></thead>
                  <tbody>{customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>{customer.name}</td>
                      <td>{customer.email}</td>
                      <td>{customer.phone}</td>
                      <td>{customer.address || 'N/A'}</td>
                      <td>{new Date(customer.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'messages' && (
          <div className="backend-card admin-card-modern">
            <h3>Customer Messages</h3>
            {messages.length === 0 ? <p>No customer messages yet.</p> : (
              <div className="message-list admin-message-grid">
                {messages.map((msg) => (
                  <article key={msg.id}>
                    <strong>{msg.name}</strong>
                    <span>{msg.email}</span>
                    <p>{msg.message}</p>
                    <button className="danger small" onClick={() => deleteMessage(msg.id)}>Delete Message</button>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </section>
  );
}
