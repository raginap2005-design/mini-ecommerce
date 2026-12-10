import { FALLBACK_IMAGE, getProductImageUrl } from '../utils/productImage';

export default function ProductImage({ image, name, className = '' }) {
  return (
    <img
      className={className}
      src={getProductImageUrl(image)}
      alt={name || 'Product'}
      loading="lazy"
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = FALLBACK_IMAGE;
      }}
    />
  );
}
