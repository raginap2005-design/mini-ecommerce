import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/useAuth';

export default function Orders() {
  const { user } = useAuth();
  const [orderState, setOrderState] = useState({ userId: null, orders: [], error: '', loading: true });
  const [reloadKey, setReloadKey] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    let active = true;
    if (!userId) return () => { active = false; };
    api.get('/orders/my-orders')
      .then(({ data }) => {
        if (active) setOrderState({ userId, orders: data.data, error: '', loading: false });
      })
      .catch(err => {
        if (active) {
          setOrderState({
            userId,
            orders: [],
            error: err.response?.data?.message || 'We couldn’t load your order history.',
            loading: false
          });
        }
      });

    return () => { active = false; };
  }, [userId, reloadKey]);

  const currentState = orderState.userId === userId
    ? orderState
    : { userId, orders: [], error: '', loading: true };
  const retry = () => {
    setOrderState({ userId, orders: [], error: '', loading: true });
    setReloadKey(key => key + 1);
  };

  if (currentState.loading) return <div className="page-container section-space"><div className="page-loading" role="status">Loading your orders…</div></div>;
  return (
    <div className="page-container section-space">
      <div className="section-heading"><div><span className="section-kicker">YOUR SHOPPING</span><h2>Order history</h2><p>You have {currentState.orders.length} {currentState.orders.length === 1 ? 'order' : 'orders'} on this account.</p></div></div>
      {currentState.error ? <div className="empty-state error-state" role="alert">{currentState.error}<button className="button button-outline" onClick={retry}>Try again</button></div> :
      !currentState.orders.length ? <div className="empty-state"><strong>Your next favourite is waiting.</strong><span>You haven’t placed an order yet.</span><Link className="button button-primary" to="/products">Browse products</Link></div> :
        <div className="order-list">{currentState.orders.map(order => (
          <div className="order-card" key={order.id}>
            <div className="order-card-header"><div><strong>Order #{order.id}</strong><small>{new Date(order.created_at).toLocaleDateString()}</small></div>
              <div><span className={`status status-${order.status}`}>{order.status}</span><strong>${Number(order.total_amount).toFixed(2)}</strong></div></div>
            {order.items.map(item => <div className="order-item" key={item.id}><span>{item.product_name}</span><span>Qty: {item.quantity}</span><strong>${(Number(item.price)*item.quantity).toFixed(2)}</strong></div>)}
          </div>
        ))}</div>}
    </div>
  );
}
