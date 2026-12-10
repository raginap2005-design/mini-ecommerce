import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const load = () => api.get('/orders').then(({data})=>setOrders(data.data));
  useEffect(()=>{load().catch(err=>setError(err.response?.data?.message || 'Could not load orders')).finally(()=>setLoading(false));},[]);
  const updateStatus = async (orderId, status) => {
    setError('');
    setSuccess('');
    try { await api.put(`/orders/${orderId}/status`, { status }); await load(); setSuccess('Order status updated.'); }
    catch (err) { setError(err.response?.data?.message || 'Update failed'); }
  };
  return (
    <div>
      <div className="admin-heading"><div><span>SALES</span><h2>Orders</h2></div></div>
      {error && <div className="notice notice-error">{error}</div>}
      {success && <div className="notice notice-success" role="status">{success}</div>}
      {loading ? <div className="page-loading" role="status">Loading orders…</div> : !orders.length ? <div className="empty-state">No orders have been placed.</div> :
        <div className="admin-table-wrap"><table className="admin-table admin-orders-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Products</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{orders.map(order => (
            <tr key={order.id}>
              <td>#{order.id}<small className="block muted-copy">{new Date(order.created_at).toLocaleDateString()}</small></td>
              <td>{order.user.name}<small className="block muted-copy">{order.user.email}</small></td>
              <td>{order.items.map(item => <div className="admin-order-item" key={item.id}>{item.product_name} <span>× {item.quantity}</span></div>)}</td>
              <td>${Number(order.total_amount).toFixed(2)}</td>
              <td><select className="field status-select" aria-label={`Status for order ${order.id}`} value={order.status} onChange={e=>updateStatus(order.id,e.target.value)}>
                {['pending','processing','shipped','delivered','cancelled'].map(status=><option value={status} key={status}>{status}</option>)}
              </select></td>
            </tr>
          ))}</tbody>
        </table></div>}
    </div>
  );
}
