import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import SectionTitle from '../components/SectionTitle.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function Shop({ navigate, routeData }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All', 'Men', 'Women', 'Kids']);
  const [sections, setSections] = useState(['All', 'Dress', 'Shoes', 'Bags', 'Makeup', 'Accessories']);
  const [filters, setFilters] = useState({
    search: '',
    category: routeData.category || 'All',
    section: routeData.section || 'All',
    sort: 'newest'
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { addToCart, toggleWishlist } = useShop();

  useEffect(() => {
    api.categories().then((data) => { setCategories(data.categories); setSections(data.sections); }).catch(console.error);
  }, []);

  useEffect(() => {
    setFilters((current) => ({ ...current, category: routeData.category || current.category, section: routeData.section || current.section }));
  }, [routeData.category, routeData.section]);

  async function loadProducts() {
    try {
      const data = await api.products({ ...filters, _t: Date.now() });
      setProducts(data.products);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadProducts();
  }, [filters]);

  useEffect(() => {
    const refresh = () => loadProducts();
    window.addEventListener('shoppingzone-products-changed', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('shoppingzone-products-changed', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [filters]);

  useEffect(() => {
    if (routeData.product) api.product(routeData.product).then((data) => setSelectedProduct(data.product)).catch(console.error);
  }, [routeData.product]);

  const activeTitle = useMemo(() => {
    if (filters.category !== 'All' && filters.section !== 'All') return `${filters.category} ${filters.section} Collection`;
    if (filters.category !== 'All') return `${filters.category} Collection`;
    return 'All Fashion Collections';
  }, [filters]);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <section className="section container shop-page">
      <SectionTitle eyebrow="Shopping Zone Store" title={activeTitle} text="Browse products with search, category filter, subsection filter, sorting, quick view, wishlist and add to cart." />

      <div className="shop-layout">
        <aside className="filter-panel">
          <h3>Filters</h3>
          <label>Search Product</label>
          <input value={filters.search} onChange={(e) => updateFilter('search', e.target.value)} placeholder="Search dress, shoes, makeup..." />
          <label>Main Category</label>
          <div className="chips">
            {categories.map((category) => <button key={category} className={filters.category === category ? 'active' : ''} onClick={() => updateFilter('category', category)}>{category}</button>)}
          </div>
          <label>Sub Section</label>
          <div className="chips">
            {sections.map((section) => <button key={section} className={filters.section === section ? 'active' : ''} onClick={() => updateFilter('section', section)}>{section}</button>)}
          </div>
          <label>Sort By</label>
          <select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)}>
            <option value="newest">Newest</option>
            <option value="rating">Top Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
          <button className="secondary full" onClick={() => setFilters({ search: '', category: 'All', section: 'All', sort: 'newest' })}>Reset Filter</button>
        </aside>

        <div className="shop-results">
          <div className="result-top"><span>{products.length} products found</span><button className="secondary small" onClick={loadProducts}>Refresh Products</button><span>Fresh collection updated for shopping</span></div>
          <div className="product-grid shop-grid">
            {products.map((product) => <ProductCard product={product} navigate={navigate} key={product.id} />)}
          </div>
          {products.length === 0 && <div className="empty-state"><h3>No product found</h3><p>Try a different search or filter.</p></div>}
        </div>
      </div>

      {selectedProduct && (
        <div className="modal-shell">
          <button className="modal-backdrop" onClick={() => setSelectedProduct(null)} />
          <div className="quick-modal">
            <button className="close-modal" onClick={() => setSelectedProduct(null)}>×</button>
            <img src={selectedProduct.image} alt={selectedProduct.name} onError={(e) => { e.currentTarget.src = '/images/fallback.svg'; }} />
            <div>
              <span className="badge inline">{selectedProduct.tag}</span>
              <h2>{selectedProduct.name}</h2>
              <p>{selectedProduct.description}</p>
              <div className="rating">★★★★★ <span>{selectedProduct.rating}</span></div>
              <div className="price-row big"><strong>৳{selectedProduct.price.toLocaleString()}</strong><del>৳{selectedProduct.oldPrice.toLocaleString()}</del></div>
              <p><b>Category:</b> {selectedProduct.category} / {selectedProduct.section}</p>
              <p><b>Available Colors:</b> {selectedProduct.colors.join(', ')}</p>
              <p><b>Sizes:</b> {selectedProduct.sizes.join(', ')}</p>
              <div className="hero-actions">
                <button className="primary" onClick={() => addToCart(selectedProduct)}>Add to Cart</button>
                <button className="secondary" onClick={() => toggleWishlist(selectedProduct)}>Add Wishlist</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
