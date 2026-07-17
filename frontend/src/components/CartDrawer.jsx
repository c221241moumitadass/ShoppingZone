import React from 'react';
import { useShop } from '../context/ShopContext.jsx';

export default function CartDrawer({ navigate }) {
  const { cart, drawerOpen, setDrawerOpen, updateQty, removeFromCart, cartTotal } = useShop();

  return (
    <div className={drawerOpen ? 'drawer-shell open' : 'drawer-shell'}>
      <button className="drawer-backdrop" onClick={() => setDrawerOpen(false)} aria-label="Close cart" />
      <aside className="cart-drawer">
        <div className="drawer-head">
          <h2>Shopping Cart</h2>
          <button onClick={() => setDrawerOpen(false)}>×</button>
        </div>
        {cart.length === 0 ? (
          <div className="empty-state">
            <h3>Your cart is empty</h3>
            <p>Add beautiful items from men, women and kids collection.</p>
            <button className="primary" onClick={() => { setDrawerOpen(false); navigate('shop'); }}>Start Shopping</button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} onError={(e) => { e.currentTarget.src = '/images/fallback.svg'; }} />
                  <div>
                    <h4>{item.name}</h4>
                    <p>৳{item.price.toLocaleString()}</p>
                    <div className="qty">
                      <button onClick={() => updateQty(item.id, item.qty - 1)}>-</button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                      <button className="remove" onClick={() => removeFromCart(item.id)}>Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-total">
              <span>Total</span>
              <strong>৳{cartTotal.toLocaleString()}</strong>
            </div>
            <button className="primary full" onClick={() => { setDrawerOpen(false); navigate('checkout'); }}>Proceed to Checkout</button>
          </>
        )}
      </aside>
    </div>
  );
}
