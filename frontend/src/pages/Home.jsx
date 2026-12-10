import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaHeart, FaShippingFast, FaUndoAlt } from 'react-icons/fa';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';

const heroImage = '/images/shop-hero.jpg';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productError, setProductError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);

  const loadProducts = () => {
    api.get('/products')
      .then(({ data }) => setProducts(data.data.slice(0, 8)))
      .catch(() => setProductError('We couldn’t load products right now. Check your connection and try again.'))
      .finally(() => setLoadingProducts(false));
  };

  useEffect(() => {
    loadProducts();
    api.get('/categories')
      .then(({ data }) => setCategories(data.data))
      .catch(() => setCategoryError('Categories are temporarily unavailable.'));
  }, []);

  const categoryProducts = categories.map(category => ({
    ...category,
    image: products.find(product => Number(product.category_id) === Number(category.id))?.image
  }));

  return (
    <>
      <section className="hero-section">
        <div className="page-container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-line" /> A LITTLE SOMETHING FOR YOU</span>
            <h1>Discover<br /><em>Your Style.</em></h1>
            <p>Shop the latest products at the best prices.</p>
            <Link to="/products" className="button button-primary hero-cta">Shop now <FaArrowRight /></Link>
            <div className="hero-perks">
              <span><FaShippingFast /> Thoughtful finds</span>
              <span><FaHeart /> Made for you</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-frame">
              <ProductImage image={heroImage} name="A curated ShopEase collection" className="hero-photo" />
            </div>
            <div className="hero-note"><span>THE EVERYDAY EDIT</span><strong>Good things<br />are in store.</strong></div>
            <div className="hero-stamp">S<br /><span>·</span><br />E</div>
          </div>
        </div>
        <div className="hero-bottom-line"><span>STYLE THAT FEELS LIKE YOU</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="benefit-strip">
        <div className="page-container benefit-items">
          <span><FaShippingFast /> Carefully selected, always</span>
          <span><FaHeart /> Little details, big difference</span>
          <span><FaUndoAlt /> Shopping made simple</span>
        </div>
      </section>

      <section className="section-space featured-section">
        <div className="page-container">
          <div className="section-heading">
            <div><span className="section-kicker">GOOD THINGS, FOUND</span><h2>Featured finds</h2><p>A few favourites we think you’ll love.</p></div>
            <Link to="/products" className="text-link">Explore everything <FaArrowRight /></Link>
          </div>
          {loadingProducts ? <div className="page-loading" role="status">Finding the good stuff…</div> :
            productError ? <div className="empty-state error-state" role="alert">{productError}<button className="button button-outline" onClick={() => {setProductError('');setLoadingProducts(true);loadProducts()}}>Try again</button></div> :
            products.length ? <div className="product-grid grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{products.map(product => <ProductCard key={product.id} product={product} />)}</div> :
            <div className="empty-state"><strong>Something lovely is on its way.</strong><span>There are no products to show just yet. Check back soon.</span></div>}
        </div>
      </section>

      <section className="section-space category-section">
        <div className="page-container">
          <div className="section-heading">
            <div><span className="section-kicker">TAKE A LOOK AROUND</span><h2>Popular categories</h2><p>Find your next favourite, one category at a time.</p></div>
            <Link to="/products" className="text-link">Shop all <FaArrowRight /></Link>
          </div>
          {categoryError ? <div className="empty-state error-state" role="alert">{categoryError}</div> :
            categoryProducts.length ? <div className="category-grid">{categoryProducts.slice(0, 4).map(category => (
              <Link className="category-tile" to={`/products?category=${category.id}`} key={category.id}>
                <ProductImage image={category.image} name={category.name} className="category-tile-image" />
                <span className="category-tile-shade" />
                <span className="category-tile-caption"><span>{category.name}</span><FaArrowRight /></span>
              </Link>
            ))}</div> : <div className="empty-state">Browse our products to discover what’s new.</div>}
        </div>
      </section>

      <section className="newsletter-band">
        <div className="page-container newsletter-inner">
          <div><span className="section-kicker">A GOOD THING, NOW AND THEN</span><h2>Make room for something lovely.</h2><p>Thoughtful everyday finds, all in one place.</p></div>
          <Link to="/products" className="button button-dark">Find your next favourite <FaArrowRight /></Link>
        </div>
      </section>
    </>
  );
}
