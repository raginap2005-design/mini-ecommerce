import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaSearch, FaSlidersH } from 'react-icons/fa';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    Promise.all([api.get('/categories'), api.get('/products')])
      .then(([categoryResponse, productResponse]) => {
        setCategories(categoryResponse.data.data);
        setProducts(productResponse.data.data);
      })
      .catch(() => setError('We couldn’t connect to the product catalogue. Please try again.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  const category = searchParams.get('category') || '';
  const setCategory = value => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('category', value);
    else next.delete('category');
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = products.filter(product => {
      const matchesCategory = !category || String(product.category_id) === String(category);
      const matchesSearch = !query || `${product.name} ${product.category_name || ''}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
    if (sort === 'price-low') result.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === 'price-high') result.sort((a, b) => Number(b.price) - Number(a.price));
    return result;
  }, [products, category, search, sort]);

  return (
    <section className="catalog-page">
      <div className="catalog-banner"><div className="page-container"><span className="section-kicker">THE SHOP</span><h1>Find your good thing.</h1><p>Useful, beautiful, and just right for you.</p></div></div>
      <div className="page-container section-space">
        <div className="catalog-toolbar">
          <div><h2>All products</h2><span>{loading ? 'Loading the collection…' : `${filtered.length} ${filtered.length === 1 ? 'find' : 'finds'}`}</span></div>
          <div className="catalog-controls">
            <label className="catalog-search"><FaSearch /><input aria-label="Search products" placeholder="Search products" value={search} onChange={event => setSearch(event.target.value)} /></label>
            <label className="catalog-sort"><FaSlidersH /><select aria-label="Sort products" value={sort} onChange={event => setSort(event.target.value)}>
              <option value="">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option>
            </select></label>
          </div>
        </div>
        <div className="catalog-layout">
          <aside className="filter-card">
            <h3>Categories</h3>
            <button className={`category-filter ${!category ? 'active' : ''}`} onClick={() => setCategory('')}>All products</button>
            {categories.map(item => <button key={item.id} className={`category-filter ${category === String(item.id) ? 'active' : ''}`} onClick={() => setCategory(String(item.id))}>{item.name}</button>)}
          </aside>
          <div className="catalog-results">
            {loading ? <div className="page-loading" role="status">Loading products…</div> :
              error ? <div className="empty-state error-state" role="alert">{error}<button className="button button-outline" onClick={() => {setError('');setLoading(true);load()}}>Try again</button></div> :
              filtered.length ? <div className="product-grid grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{filtered.map(product => <ProductCard key={product.id} product={product} />)}</div> :
              <div className="empty-state"><strong>No products found.</strong><span>Try a different search or category.</span><button className="button button-outline" onClick={() => {setCategory('');setSearch('')}}>Clear filters</button></div>}
          </div>
        </div>
      </div>
    </section>
  );
}
