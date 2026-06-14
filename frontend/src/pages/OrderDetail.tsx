import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { orderAPI } from '../services/api';
import { toast } from 'react-toastify';

interface OrderItem {
  id: number;
  product_name: string;
  product_image: string | null;
  product_price: string;
  quantity: number;
  subtotal: string;
}

interface Order {
  id: number;
  order_number: string;
  status: string;
  status_display: string;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
  subtotal: string;
  shipping_cost: string;
  tax: string;
  discount: string;
  total: string;
  tracking_number: string | null;
  notes: string;
  can_cancel: boolean;
  shipped_at: string | null;
  delivered_at: string | null;
  created_at: string;
  items: OrderItem[];
  status_history: Array<{
    id: number;
    old_status: string;
    new_status: string;
    notes: string;
    changed_by_name: string;
    created_at: string;
  }>;
}

const OrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getOrder(parseInt(id!));
      setOrder(response.data.data);
    } catch (error) {
      toast.error('Order not found');
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      await orderAPI.cancelOrder(order!.id);
      toast.success('Order cancelled successfully');
      fetchOrder();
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

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-5 text-center">
        <h3>Order not found</h3>
        <Link to="/orders" className="btn btn-primary mt-3">
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100">
      <div className="bg-white border-bottom py-4">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><Link to="/orders">Orders</Link></li>
              <li className="breadcrumb-item active">{order.order_number}</li>
            </ol>
          </nav>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="fw-bold mb-0">{order.order_number}</h1>
              <span className={`badge ${getStatusBadge(order.status)} mt-2`}>
                <i className={`${getStatusIcon(order.status)} me-1`}></i>
                {order.status_display}
              </span>
            </div>
            <div>
              {order.can_cancel && (
                <button className="btn btn-outline-danger" onClick={handleCancel}>
                  <i className="fas fa-times me-1"></i>Cancel Order
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container py-4">
        <div className="row g-4">
          {/* Order Items */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white">
                <h5 className="fw-semibold mb-0">Order Items</h5>
              </div>
              <div className="card-body p-0">
                {order.items.map((item) => (
                  <div key={item.id} className="d-flex gap-3 p-3 border-bottom">
                    <img
                      src={item.product_image || 'https://via.placeholder.com/80x80?text=No+Image'}
                      alt={item.product_name}
                      className="rounded"
                      style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                    />
                    <div className="flex-grow-1">
                      <h6 className="fw-semibold mb-1">{item.product_name}</h6>
                      <div className="text-muted small">Quantity: {item.quantity}</div>
                      <div className="text-muted small">
                        Price: ${parseFloat(item.product_price).toFixed(2)} each
                      </div>
                    </div>
                    <div className="fw-bold text-primary">
                      ${parseFloat(item.subtotal).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status History */}
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white">
                <h5 className="fw-semibold mb-0">Order Timeline</h5>
              </div>
              <div className="card-body">
                <div className="timeline">
                  {order.status_history.map((history) => (
                    <div key={history.id} className="d-flex gap-3 mb-3 pb-3 border-bottom">
                      <div className={`badge ${getStatusBadge(history.new_status)} p-2`}>
                        <i className={`${getStatusIcon(history.new_status)}`}></i>
                      </div>
                      <div>
                        <div className="fw-semibold">
                          {history.old_status
                            ? `${history.old_status} → ${history.new_status}`
                            : `Order ${history.new_status}`}
                        </div>
                        <div className="text-muted small">{history.notes}</div>
                        <div className="text-muted small">
                          {new Date(history.created_at).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                  {order.status_history.length === 0 && (
                    <div className="text-muted">No status updates yet.</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white">
                <h5 className="fw-semibold mb-0">Order Summary</h5>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Subtotal</span>
                  <span>${parseFloat(order.subtotal).toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Shipping</span>
                  <span>
                    {parseFloat(order.shipping_cost) === 0 ? (
                      <span className="text-success">Free</span>
                    ) : (
                      `$${parseFloat(order.shipping_cost).toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Tax</span>
                  <span>${parseFloat(order.tax).toFixed(2)}</span>
                </div>
                {parseFloat(order.discount) > 0 && (
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Discount</span>
                    <span className="text-success">-${parseFloat(order.discount).toFixed(2)}</span>
                  </div>
                )}
                <hr />
                <div className="d-flex justify-content-between">
                  <span className="fw-bold">Total</span>
                  <span className="fw-bold text-primary fs-5">${parseFloat(order.total).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Shipping Details */}
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white">
                <h5 className="fw-semibold mb-0">Shipping Details</h5>
              </div>
              <div className="card-body">
                <p className="mb-1 fw-semibold">{order.full_name}</p>
                <p className="mb-1 text-muted">{order.phone}</p>
                <p className="mb-1 text-muted">{order.address}</p>
                <p className="mb-1 text-muted">
                  {order.city}, {order.postal_code}
                </p>
                <p className="mb-0 text-muted">{order.country}</p>
                {order.tracking_number && (
                  <div className="mt-3">
                    <span className="fw-semibold">Tracking: </span>
                    <span className="text-primary">{order.tracking_number}</span>
                  </div>
                )}
                {order.notes && (
                  <div className="mt-3 alert alert-info py-2 small">
                    <strong>Notes:</strong> {order.notes}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
