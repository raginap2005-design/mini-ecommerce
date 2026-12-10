import { useState } from 'react';
import api from '../services/api';
import ProductImage from './ProductImage';

export default function OrderConfirmationModal({ product, quantity, onClose, onSuccess }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const price = Number(product.price);
  const total = (price * quantity).toFixed(2);

  const confirmOrder = async () => {
    setError('');
    setSubmitting(true);
    try {
      await api.post('/orders', {
        items: [{ product_id: product.id, quantity }]
      });
      onSuccess();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="order-confirmation-overlay">
      <section
        className="order-confirmation-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-confirmation-title"
      >
        <header className="order-confirmation-header">
          <div>
            <span className="section-kicker">CHECK YOUR ORDER</span>
            <h2 id="order-confirmation-title">Confirm your order</h2>
          </div>
          <button
            type="button"
            className="order-confirmation-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close order confirmation"
          >
            ×
          </button>
        </header>

        <div className="order-confirmation-product">
          <div className="order-confirmation-image">
            <ProductImage image={product.image} name={product.name} />
          </div>
          <div className="order-confirmation-product-copy">
            <h3>{product.name}</h3>
            <span>${price.toFixed(2)} each</span>
          </div>
        </div>

        <dl className="order-confirmation-totals">
          <div><dt>Price</dt><dd>${price.toFixed(2)}</dd></div>
          <div><dt>Quantity</dt><dd>{quantity}</dd></div>
          <div className="order-confirmation-grand-total"><dt>Total</dt><dd>${total}</dd></div>
        </dl>

        {error && <div className="notice notice-error" role="alert">{error}</div>}

        <div className="order-confirmation-actions">
          <button type="button" className="button button-outline" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="button" className="button button-primary" onClick={confirmOrder} disabled={submitting}>
            {submitting ? 'Placing order…' : 'Confirm Order'}
          </button>
        </div>
      </section>
    </div>
  );
}
