import React from 'react';
import ProductCard from '../components/ProductCard.jsx';
import SectionTitle from '../components/SectionTitle.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function Wishlist({ navigate }) {
  const { wishlist } = useShop();
  return (
    <section className="section container">
      <SectionTitle eyebrow="Saved Products" title="Wishlist" text="Products you saved for later." />
      {wishlist.length ? (
        <div className="product-grid">{wishlist.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} />)}</div>
      ) : (
        <div className="empty-state"><h3>No wishlist product yet</h3><p>Add your favorite products from the shop page.</p><button className="primary" onClick={() => navigate('shop')}>Go to Shop</button></div>
      )}
    </section>
  );
}
