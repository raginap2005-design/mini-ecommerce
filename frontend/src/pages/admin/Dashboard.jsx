import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { FaBoxes, FaTags, FaReceipt, FaDollarSign } from 'react-icons/fa';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data }) => setStats(data.data))
      .catch(err => setError(err.response?.data?.message || 'Could not load dashboard totals.'));
    api.get('/orders')
      .then(({ data }) => setOrders(data.data.slice(0, 5)))
      .catch(err => setError(current => current || err.response?.data?.message || 'Could not load recent orders.'));
  }, []);
  if (!stats && !error) return <div className="page-loading" role="status">Loading dashboard…</div>;
  const cards = [
    ['Total products', stats?.total_products ?? '—', FaBoxes, 'blue'],
    ['Categories', stats?.total_categories ?? '—', FaTags, 'purple'],
    ['Orders', stats?.total_orders ?? '—', FaReceipt, 'orange'],
    ['Revenue', stats ? `$${Number(stats.total_revenue).toFixed(2)}` : '—', FaDollarSign, 'green']
  ];
  return (
    <div>
      <div className="admin-heading"><div><span>OVERVIEW</span><h2>Dashboard</h2></div></div>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value, Icon, color]) =>
        <div key={label}><div className="stat-card"><div className={`stat-icon ${color}`}><Icon /></div><div><small>{label}</small><h3>{value}</h3></div></div></div>
      )}</div>
      <section className="admin-recent">
        <div className="admin-recent-heading"><div><span>THE LATEST</span><h3>Recent orders</h3></div><Link to="/admin/orders">View all orders</Link></div>
        {!orders.length ? <div className="empty-state">No recent orders yet.</div> :
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>{orders.map(order => <tr key={order.id}><td>#{order.id}</td><td>{order.user?.name}<small className="block muted-copy">{order.user?.email}</small></td><td>{new Date(order.created_at).toLocaleDateString()}</td><td>${Number(order.total_amount).toFixed(2)}</td><td><span className={`status status-${order.status}`}>{order.status}</span></td></tr>)}</tbody>
          </table></div>}
      </section>
    </div>
  );
}
