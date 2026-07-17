import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import SectionTitle from '../components/SectionTitle.jsx';

const categoryCards = [
  { title: 'Men Collection', category: 'Men', text: 'Smart shirts, blazers, sneakers, bags and accessories', image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=1000&q=80' },
  { title: 'Women Collection', category: 'Women', text: 'Elegant dresses, heels, bags, makeup and beauty items', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=80' },
  { title: 'Kids Collection', category: 'Kids', text: 'Cute dresses, shoes, bags and colorful fashion picks', image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=1000&q=80' }
];

export default function Home({ navigate }) {
  const [featured, setFeatured] = useState([]);
  const [recs, setRecs] = useState([]);
  const [recommendForm, setRecommendForm] = useState({ category: 'Women', occasion: 'party', budget: 3000 });

  async function loadHomeData() {
    try {
      const [featuredData, recommendationData] = await Promise.all([
        api.featured(),
        api.recommendations(recommendForm)
      ]);
      setFeatured(featuredData.products || []);
      setRecs(recommendationData.products || []);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadHomeData();
    const refresh = () => loadHomeData();
    window.addEventListener('shoppingzone-products-changed', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('shoppingzone-products-changed', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  async function getRecommendation(e) {
    e.preventDefault();
    const data = await api.recommendations(recommendForm);
    setRecs(data.products);
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow">New Fashion Season 2026</span>
            <h1>Style for Men, Women & Kids in One Shopping Zone</h1>
            <p>Explore premium dresses, shoes, bags, makeup items and accessories with a clean, modern and professional online shopping experience.</p>
            <div className="hero-actions">
              <button className="primary" onClick={() => navigate('shop')}>Explore Collection</button>
              <button className="secondary" onClick={() => navigate('register')}>Create Account</button>
            </div>
            <div className="hero-stats">
              <div><strong>28+</strong><span>Fashion Items</span></div>
              <div><strong>3</strong><span>Main Collections</span></div>
              <div><strong>5</strong><span>Sub Sections</span></div>
            </div>
          </div>
          <div className="hero-showcase">
            <img src="https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=900&q=80" alt="Fashion bag" />
            <img src="https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80" alt="Fashion sneakers" />
            <img src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80" alt="Makeup items" />
          </div>
        </div>
      </section>

      <section className="feature-bar container">
        <div>🚚 Fast Delivery</div>
        <div>🛍️ Cart & Wishlist</div>
        <div>👤 Login / Register</div>
        <div>💳 Easy Checkout</div>
      </section>

      <section className="section container">
        <SectionTitle eyebrow="Shop by Category" title="Collections for Everyone" text="Separate collections for men, women and kids with dress, shoes, bags, makeup and accessories." />
        <div className="category-grid">
          {categoryCards.map((card) => (
            <article className="category-card" key={card.category} onClick={() => navigate('shop', { category: card.category })}>
              <img src={card.image} alt={card.title} />
              <div>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <button>Shop Now →</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section container">
        <SectionTitle eyebrow="Featured Products" title="Trending Fashion Picks" text="A curated selection of stylish and popular products for everyday shopping, parties, office looks and kids fashion." />
        <div className="product-grid">
          {featured.map((product) => <ProductCard product={product} navigate={navigate} key={product.id} />)}
        </div>
      </section>

      <section className="section ai-section">
        <div className="container ai-grid">
          <div>
            <SectionTitle eyebrow="Style Finder" title="Find Your Perfect Outfit" text="Choose category, occasion and budget to get quick product suggestions for your look." />
            <form onSubmit={getRecommendation} className="recommender-form">
              <select value={recommendForm.category} onChange={(e) => setRecommendForm({ ...recommendForm, category: e.target.value })}>
                <option>Women</option><option>Men</option><option>Kids</option><option>All</option>
              </select>
              <select value={recommendForm.occasion} onChange={(e) => setRecommendForm({ ...recommendForm, occasion: e.target.value })}>
                <option value="party">Party</option><option value="office">Office/Presentation</option><option value="casual">Casual</option><option value="kids">Kids</option>
              </select>
              <input type="number" value={recommendForm.budget} onChange={(e) => setRecommendForm({ ...recommendForm, budget: e.target.value })} />
              <button className="primary">Recommend</button>
            </form>
          </div>
          <div className="mini-products">
            {recs.slice(0, 4).map((product) => (
              <button key={product.id} onClick={() => navigate('shop', { product: product.id })}>
                <img src={product.image} alt={product.name} />
                <span>{product.name}</span>
                <strong>৳{product.price.toLocaleString()}</strong>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
