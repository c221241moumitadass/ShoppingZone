import React from 'react';
import { useShop } from '../context/ShopContext.jsx';

export default function ProductCard({ product, navigate }) {
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const wished = wishlist.some((item) => item.id === product.id);

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} className="product-image" onError={(e) => { e.currentTarget.src = '/images/fallback.svg'; }} />
        <span className="badge">{product.tag}</span>
        <button className={wished ? 'wish active' : 'wish'} onClick={() => toggleWishlist(product)}>{wished ? '♥' : '♡'}</button>
      </div>
      <div className="product-info">
        <div className="meta"><span>{product.category}</span><span>{product.section}</span></div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="rating">★★★★★ <span>{product.rating}</span></div>
        <div className="price-row">
          <strong>৳{Number(product.price).toLocaleString()}</strong>
          <del>৳{Number(product.oldPrice).toLocaleString()}</del>
        </div>
        <div className="card-actions">
          <button onClick={() => addToCart(product)} className="primary small">Add to Cart</button>
          <button onClick={() => navigate('shop', { product: product.id })} className="secondary small">Quick View</button>
        </div>
      </div>
    </article>
  );
}
