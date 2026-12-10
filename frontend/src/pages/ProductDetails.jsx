import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import ProductImage from '../components/ProductImage';
import OrderConfirmationModal from '../components/OrderConfirmationModal';

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState({ id: null, message: '' });
  const [loading, setLoading] = useState(true);
  const [loadedId, setLoadedId] = useState(null);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => { setProduct(data.data); setLoadedId(id); })
      .catch(error => setLoadError({ id, message: error.response?.data?.message || 'We couldn’t load this product.' }))
      .finally(() => setLoading(false));
  }, [id]);
  const buyNow = () => {
    if (!user) return navigate('/login');
    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > Number(product.stock)) {
      setError('Choose a quantity available in stock.');
      return;
    }
    setError(''); setMessage('');
    setConfirmationOpen(true);
  };
  if (loading || (loadedId !== id && loadError.id !== id)) return <div className="page-container section-space"><div className="page-loading" role="status">Loading product…</div></div>;
  if (!product || loadedId !== id) return <div className="page-container section-space"><div className="empty-state error-state" role="alert">{loadError.id === id ? loadError.message : 'Product unavailable.'}<Link className="button button-outline" to="/products">Back to products</Link></div></div>;
  return (
    <div className="page-container section-space">
      <Link to="/products" className="back-link">&larr; Back to products</Link>
      <div className="detail-grid grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          <div className="detail-image"><ProductImage image={product.image} name={product.name} /></div>
        </div>
        <div>
          <small className="category-label">{product.category_name}</small>
          <h1 className="detail-title">{product.name}</h1>
          <p className="detail-price">${Number(product.price).toFixed(2)}</p>
          <p className="detail-description">{product.description || 'A thoughtfully selected ShopEase find.'}</p>
          <p className={`stock ${product.stock > 0 ? 'available' : 'unavailable'}`}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</p>
          {message && <div className="notice notice-success" role="status">{message}</div>}
          {error && <div className="notice notice-error">{error}</div>}
          {product.stock > 0 && (
            <div className="buy-controls">
              <label className="field-label">Quantity</label>
              <input className="field quantity-input" type="number" min="1" max={product.stock} value={quantity} onChange={e => setQuantity(e.target.value)} />
              <button className="button button-primary" onClick={buyNow}>Buy now</button>
            </div>
          )}
        </div>
      </div>
      {confirmationOpen && (
        <OrderConfirmationModal
          product={product}
          quantity={Number(quantity)}
          onClose={() => setConfirmationOpen(false)}
          onSuccess={() => {
            setProduct(current => ({ ...current, stock: Number(current.stock) - Number(quantity) }));
            setMessage('Order placed successfully!');
            setConfirmationOpen(false);
          }}
        />
      )}
    </div>
  );
}
