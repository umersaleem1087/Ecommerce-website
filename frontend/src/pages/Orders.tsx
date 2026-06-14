import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI } from '../services/api';
import { toast } from 'react-toastify';

interface Order {
  id: number;
  order_number: string;
  status: string;
  status_display: string;
  total: string;
  item_count: number;
  can_cancel: boolean;
  created_at: string;
}

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filter) params.status = filter;

      const response = await orderAPI.getOrders(params);
      const data = response.data.data;
      setOrders(data.results || data || []);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (orderId: number) => {
    try {
      await orderAPI.cancelOrder(orderId);
      toast.success('Order cancelled successfully');
      fetchOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: { [key: string]: string } = {
      pending: 'bg-warning text-dark',
      processing: 'bg-info text-dark',
      shipped: 'bg-primary',
      delivered: 'bg-success',
      cancelled: 'bg-danger',
    };
    return statusMap[status] || 'bg-secondary';
  };

  const getStatusIcon = (status: string) => {
    const iconMap: { [key: string]: string } = {
      pending: 'fas fa-clock',
      processing: 'fas fa-cog fa-spin',
      shipped: 'fas fa-truck',
      delivered: 'fas fa-check-circle',
      cancelled: 'fas fa-times-circle',
    };
    return iconMap[status] || 'fas fa-question-circle';
  };

  return (
    <div className="bg-light min-vh-100">
      <div className="bg-white border-bottom py-4">
        <div className="container">
          <h1 className="fw-bold mb-0">
            <i className="fas fa-box me-2 text-primary"></i>My Orders
          </h1>
        </div>
      </div>

      <div className="container py-4">
        {/* Filter Tabs */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="d-flex gap-2 flex-wrap">
              {[
                { value: '', label: 'All' },
                { value: 'pending', label: 'Pending' },
                { value: 'processing', label: 'Processing' },
                { value: 'shipped', label: 'Shipped' },
                { value: 'delivered', label: 'Delivered' },
                { value: 'cancelled', label: 'Cancelled' },
              ].map((option) => (
                <button
                  key={option.value}
                  className={`btn ${filter === option.value ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setFilter(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : orders.length === 0 ? (
          <div className="card border-0 shadow-sm text-center py-5">
            <div className="card-body">
              <i className="fas fa-box-open fs-1 text-muted mb-3"></i>
              <h4>No orders found</h4>
              <p className="text-muted">
                {filter ? `No ${filter} orders found.` : 'You haven\'t placed any orders yet.'}
              </p>
              <Link to="/products" className="btn btn-primary">
                <i className="fas fa-shopping-bag me-2"></i>Start Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {orders.map((order) => (
              <div key={order.id} className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="row align-items-center">
                      <div className="col-md-3">
                        <div className="fw-semibold text-primary">{order.order_number}</div>
                        <small className="text-muted">
                          {new Date(order.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </small>
                      </div>
                      <div className="col-md-2">
                        <span className={`badge ${getStatusBadge(order.status)}`}>
                          <i className={`${getStatusIcon(order.status)} me-1`}></i>
                          {order.status_display}
                        </span>
                      </div>
                      <div className="col-md-2">
                        <span className="text-muted">{order.item_count} items</span>
                      </div>
                      <div className="col-md-2">
                        <span className="fw-bold">${parseFloat(order.total).toFixed(2)}</span>
                      </div>
                      <div className="col-md-3 text-md-end mt-3 mt-md-0">
                        <div className="d-flex gap-2 justify-content-md-end">
                          <Link
                            to={`/orders/${order.id}`}
                            className="btn btn-outline-primary btn-sm"
                          >
                            <i className="fas fa-eye me-1"></i>Details
                          </Link>
                          {order.can_cancel && (
                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => handleCancel(order.id)}
                            >
                              <i className="fas fa-times me-1"></i>Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
