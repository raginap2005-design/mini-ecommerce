import { Link } from 'react-router-dom';
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt, FaShoppingBag } from 'react-icons/fa';

const copyrightYear = new Date().getFullYear();

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-container">
        <div className="footer-grid grid grid-cols-2 gap-6 lg:grid-cols-12">
          <div className="footer-about col-span-2 lg:col-span-5">
            <Link to="/" className="footer-brand"><FaShoppingBag /> ShopEase</Link>
            <p className="footer-copy">Thoughtful finds for everyday living. Discover quality you’ll love, at prices that make sense.</p>
          </div>
          <div className="col-span-1 lg:col-span-3">
            <h2 className="footer-title">Explore</h2>
            <Link to="/">Home</Link>
            <Link to="/products">All products</Link>
            <Link to="/register">Create account</Link>
          </div>
          <div className="col-span-1 lg:col-span-4">
            <h2 className="footer-title">Get in touch</h2>
            <span><FaEnvelope /> hello@shopease.example</span>
            <span><FaPhoneAlt /> +1 (800) 555-0148</span>
            <span><FaMapMarkerAlt /> Here to help, wherever you are</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {copyrightYear} ShopEase. All rights reserved.</span>
          <span>Made for everyday discovery</span>
        </div>
      </div>
    </footer>
  );
}
