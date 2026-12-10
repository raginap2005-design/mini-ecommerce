import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import ProductImage from './ProductImage';
import OrderConfirmationModal from './OrderConfirmationModal';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const inStock = Number(product.stock) > 0;
  const buyNow = () => {
    if (!user) return navigate('/login');
    if (!inStock) return;
    setFeedback('');
    setConfirmationOpen(true);
  };

  return (
    <>
      <div className="product-card flex h-full flex-col">
        <Link to={`/products/${product.id}`} className="product-image-wrap">
          <ProductImage image={product.image} name={product.name} className="product-image" />
          {!inStock && <span className="product-ribbon">Sold out</span>}
        </Link>
        <div className="product-card-body flex flex-1 flex-col">
          <div className="product-card-meta"><small>{product.category_name || 'ShopEase selection'}</small><small className={inStock ? 'stock-copy' : 'out-of-stock'}>{inStock ? `${product.stock} in stock` : 'Out of stock'}</small></div>
          <h5 className="product-card-title"><Link to={`/products/${product.id}`}>{product.name}</Link></h5>
          <strong className="product-price">${Number(product.price).toFixed(2)}</strong>
          {feedback && <div className="product-feedback" role="status">{feedback}</div>}
          <div className="product-actions">
            <Link className="button button-outline" to={`/products/${product.id}`}>View details</Link>
            <button className="button button-primary" onClick={buyNow} disabled={!inStock}>Buy now</button>
          </div>
        </div>
      </div>
      {confirmationOpen && (
        <OrderConfirmationModal
          product={product}
          quantity={1}
          onClose={() => setConfirmationOpen(false)}
          onSuccess={() => {
            setConfirmationOpen(false);
            setFeedback('Order placed successfully.');
          }}
        />
      )}
    </>
  );
}
