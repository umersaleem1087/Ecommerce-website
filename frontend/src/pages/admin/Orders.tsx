import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI, adminOrderAPI } from '../../services/api';
import { toast } from 'react-toastify';

interface Order {
  id: number;
  order_number: string;
  user_email: string;
  user_full_name: string;
  status: string;
  status_display: string;
  total: string;
  item_count: number;
  created_at: string;
}

const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [updateModalOrder, setUpdateModalOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [statusNotes, setStatusNotes] = useState('');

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

  const openUpdateModal = (order: Order) => {
    setUpdateModalOrder(order);
    setNewStatus(order.status);
    setTrackingNumber('');
    setStatusNotes('');
  };

  const closeUpdateModal = () => {
    setUpdateModalOrder(null);
    setNewStatus('');
    setTrackingNumber('');
    setStatusNotes('');
  };

  const handleUpdateStatus = async () => {
    if (!updateModalOrder) return;

    try {
      await adminOrderAPI.updateStatus(updateModalOrder.id, {
        status: newStatus,
        tracking_number: trackingNumber,
        notes: statusNotes,
      });
      toast.success('Order status updated');
      closeUpdateModal();
      fetchOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update status');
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

  return (
    <div className="bg-light min-vh-100">
      <div className="bg-white border-bottom py-4">
        <div className="container-fluid px-4">
          <h1 className="fw-bold mb-0">
            <i className="fas fa-shopping-cart me-2 text-primary"></i>Orders
          </h1>
        </div>
      </div>

      <div className="container-fluid px-4 py-4">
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

        <div className="card border-0 shadow-sm">
          <div className="card-body p-0">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Status</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td className="fw-semibold text-primary">{order.order_number}</td>
                        <td>
                          <div>{order.user_full_name}</div>
                          <small className="text-muted">{order.user_email}</small>
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(order.status)}`}>
                            {order.status_display}
                          </span>
                        </td>
                        <td>{order.item_count}</td>
                        <td className="fw-semibold">${parseFloat(order.total).toFixed(2)}</td>
                        <td className="text-muted">
                          {new Date(order.created_at).toLocaleDateString()}
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <Link to={`/orders/${order.id}`} className="btn btn-sm btn-outline-primary">
                              <i className="fas fa-eye"></i>
                            </Link>
                            {order.status !== 'delivered' && order.status !== 'cancelled' && (
                              <button className="btn btn-sm btn-outline-success" onClick={() => openUpdateModal(order)}>
                                <i className="fas fa-edit"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center text-muted py-4">No orders found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Update Status Modal */}
      {updateModalOrder && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-semibold">Update Order Status</h5>
                <button type="button" className="btn-close" onClick={closeUpdateModal}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Order</label>
                  <input type="text" className="form-control" value={updateModalOrder.order_number} disabled />
                </div>
                <div className="mb-3">
                  <label className="form-label">New Status</label>
                  <select className="form-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                {newStatus === 'shipped' && (
                  <div className="mb-3">
                    <label className="form-label">Tracking Number</label>
                    <input type="text" className="form-control" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="Enter tracking number" />
                  </div>
                )}
                <div className="mb-3">
                  <label className="form-label">Notes</label>
                  <textarea className="form-control" rows={2} value={statusNotes} onChange={(e) => setStatusNotes(e.target.value)} placeholder="Optional notes..." />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeUpdateModal}>Cancel</button>
                <button type="button" className="btn btn-primary" onClick={handleUpdateStatus}>Update Status</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
