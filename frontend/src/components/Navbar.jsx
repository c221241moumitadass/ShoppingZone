import React, { useState } from 'react';
import { useShop } from '../context/ShopContext.jsx';

export default function Navbar({ activePage, navigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount, wishlist, setDrawerOpen, user, logout } = useShop();
  const links = [
    ['home', 'Home'], ['shop', 'Shop'], ['wishlist', 'Wishlist'], ['orders', 'My Orders'], ['contact', 'Contact']
  ];

  function go(page) {
    navigate(page);
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="nav-wrap container">
        <button className="brand" onClick={() => go('home')} aria-label="Shopping Zone Home">
          <span className="brand-icon">SZ</span>
          <span><strong>Shopping</strong><b>Zone</b></span>
        </button>
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          {links.map(([key, label]) => (
            <button key={key} onClick={() => go(key)} className={activePage === key ? 'active' : ''}>{label}</button>
          ))}
        </nav>
        <div className="nav-actions">
          {user ? (
            <div className="user-chip">
              <button onClick={() => go('orders')}>Hi, {user.name.split(' ')[0]}</button>
              <button onClick={logout}>Logout</button>
            </div>
          ) : (
            <button className="login-btn" onClick={() => go('login')}>Login</button>
          )}
          <button className="icon-btn" onClick={() => go('wishlist')}>♡<span>{wishlist.length}</span></button>
          <button className="cart-btn" onClick={() => setDrawerOpen(true)}>Cart <span>{cartCount}</span></button>
        </div>
      </div>
    </header>
  );
}
