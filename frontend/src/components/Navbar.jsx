import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FaBars, FaShoppingBag, FaTimes, FaUserCircle } from 'react-icons/fa';
import { useAuth } from '../context/useAuth';
import api from '../services/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  useEffect(() => {
    api.get('/categories')
      .then(({ data }) => setCategories(data.data))
      .catch(() => setCategories([]));
  }, []);
  const handleLogout = () => { logout(); navigate('/'); };
  const closeMenu = () => {
    setMenuOpen(false);
    setCategoriesOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="page-container navbar-inner">
        <Link className="navbar-brand" to="/"><FaShoppingBag className="brand-icon" />ShopEase</Link>
        <button className="navbar-toggler" type="button" aria-controls="mainNav" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen(open => !open)}>
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
        <div className={`navbar-collapse ${menuOpen ? 'is-open' : ''}`} id="mainNav">
          <ul className="navbar-nav mx-auto">
            <li className="nav-item"><NavLink onClick={closeMenu} className="nav-link" to="/">Home</NavLink></li>
            <li className="nav-item"><NavLink onClick={closeMenu} className="nav-link" to="/products">Products</NavLink></li>
            <li className="nav-item dropdown">
              <button className="nav-link category-nav-toggle" type="button" aria-expanded={categoriesOpen} onClick={() => setCategoriesOpen(open => !open)}>Categories</button>
              <ul className={`dropdown-menu ${categoriesOpen ? 'is-open' : ''}`}>
                {categories.length ? categories.map(category => (
                  <li key={category.id}><Link onClick={closeMenu} className="dropdown-item" to={`/products?category=${category.id}`}>{category.name}</Link></li>
                )) : <li><Link onClick={closeMenu} className="dropdown-item" to="/products">Browse all products</Link></li>}
              </ul>
            </li>
            {user && <li className="nav-item"><NavLink onClick={closeMenu} className="nav-link" to="/orders">My Orders</NavLink></li>}
          </ul>
          <div className="navbar-actions">
            {user ? (
              <>
                <Link className="button button-light" onClick={closeMenu} to="/profile"><FaUserCircle />My Profile</Link>
                <button className="button button-outline" onClick={() => { closeMenu(); handleLogout(); }}>Logout</button>
              </>
            ) : (
              <>
                <Link className="button button-outline" onClick={closeMenu} to="/login">Login</Link>
                <Link className="button button-primary" onClick={closeMenu} to="/register">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
