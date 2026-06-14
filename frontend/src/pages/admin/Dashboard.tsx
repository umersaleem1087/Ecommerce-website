import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI, adminOrderAPI } from '../../services/api';
import { toast } from 'react-toastify';

interface DashboardStats {
  total_users: number;
  active_users: number;
  total_products: number;
  active_products: number;
  total_orders: number;
  pending_orders: number;
  processing_orders: number;
  shipped_orders: number;
  delivered_orders: number;
  cancelled_orders: number;
  total_revenue: number;
  recent_orders: Array<{
    id: number;
    order_number: string;
    status: string;
    status_display: string;
    total: string;
    created_at: string;
  }>;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [userRes, , orderRes] = await Promise.all([
        adminAPI.getDashboardStats(),
        Promise.resolve({ data: { data: { total_products: 0, active_products: 0 } } }),
        adminOrderAPI.getStats(),
      ]);

      const userData = userRes.data.data;
      const orderData = orderRes.data.data;

      setStats({
        total_users: userData.total_users || 0,
        active_users: userData.active_users || 0,
        total_products: 0,
        active_products: 0,
        total_orders: orderData.total_orders || 0,
        pending_orders: orderData.pending_orders || 0,
        processing_orders: orderData.processing_orders || 0,
        shipped_orders: orderData.shipped_orders || 0,
        delivered_orders: orderData.delivered_orders || 0,
        cancelled_orders: orderData.cancelled_orders || 0,
        total_revenue: orderData.total_revenue || 0,
        recent_orders: orderData.recent_orders || [],
      });
    } catch (error) {
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100">
      <div className="bg-white border-bottom py-4">
        <div className="container-fluid px-4">
          <h1 className="fw-bold mb-0">
            <i className="fas fa-tachometer-alt me-2 text-primary"></i>Admin Dashboard
          </h1>
        </div>
      </div>

      <div className="container-fluid px-4 py-4">
        {/* Stats Cards */}
        <div className="row g-4 mb-4">
          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm" style={{ borderLeft: '4px solid #0d6efd !important' }}>
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small text-uppercase">Total Users</div>
                  <h3 className="fw-bold mb-0">{stats?.total_users}</h3>
                </div>
                <div className="bg-primary bg-opacity-10 rounded p-3">
                  <i className="fas fa-users fs-4 text-primary"></i>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm" style={{ borderLeft: '4px solid #198754 !important' }}>
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small text-uppercase">Total Orders</div>
                  <h3 className="fw-bold mb-0">{stats?.total_orders}</h3>
                </div>
                <div className="bg-success bg-opacity-10 rounded p-3">
                  <i className="fas fa-shopping-bag fs-4 text-success"></i>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm" style={{ borderLeft: '4px solid #ffc107 !important' }}>
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small text-uppercase">Pending Orders</div>
                  <h3 className="fw-bold mb-0">{stats?.pending_orders}</h3>
                </div>
                <div className="bg-warning bg-opacity-10 rounded p-3">
                  <i className="fas fa-clock fs-4 text-warning"></i>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm" style={{ borderLeft: '4px solid #6f42c1 !important' }}>
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small text-uppercase">Revenue</div>
                  <h3 className="fw-bold mb-0">${stats?.total_revenue.toFixed(2)}</h3>
                </div>
                <div className="rounded p-3" style={{ backgroundColor: 'rgba(111, 66, 193, 0.1)' }}>
                  <i className="fas fa-dollar-sign fs-4 text-primary"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links & Order Status */}
        <div className="row g-4 mb-4">
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white">
                <h5 className="fw-semibold mb-0">Quick Actions</h5>
              </div>
              <div className="card-body">
                <div className="d-grid gap-2">
                  <Link to="/admin/products" className="btn btn-outline-primary text-start">
                    <i className="fas fa-box me-2"></i>Manage Products
                  </Link>
                  <Link to="/admin/categories" className="btn btn-outline-primary text-start">
                    <i className="fas fa-tags me-2"></i>Manage Categories
                  </Link>
                  <Link to="/admin/orders" className="btn btn-outline-primary text-start">
                    <i className="fas fa-shopping-cart me-2"></i>Manage Orders
                  </Link>
                  <Link to="/admin/users" className="btn btn-outline-primary text-start">
                    <i className="fas fa-users me-2"></i>Manage Users
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white d-flex justify-content-between">
                <h5 className="fw-semibold mb-0">Order Status Overview</h5>
                <Link to="/admin/orders" className="btn btn-sm btn-outline-primary">View All</Link>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {[
                    { label: 'Pending', value: stats?.pending_orders, color: 'warning' },
                    { label: 'Processing', value: stats?.processing_orders, color: 'info' },
                    { label: 'Shipped', value: stats?.shipped_orders, color: 'primary' },
                    { label: 'Delivered', value: stats?.delivered_orders, color: 'success' },
                    { label: 'Cancelled', value: stats?.cancelled_orders, color: 'danger' },
                  ].map((item) => (
                    <div key={item.label} className="col-4 col-md">
                      <div className={`text-center p-3 rounded bg-${item.color} bg-opacity-10`}>
                        <div className={`fs-4 fw-bold text-${item.color}`}>{item.value}</div>
                        <small className="text-muted">{item.label}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white d-flex justify-content-between">
            <h5 className="fw-semibold mb-0">Recent Orders</h5>
            <Link to="/admin/orders" className="btn btn-sm btn-outline-primary">View All Orders</Link>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Order #</th>
                    <th>Status</th>
                    <th>Total</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recent_orders.map((order) => (
                    <tr key={order.id}>
                      <td className="fw-semibold text-primary">{order.order_number}</td>
                      <td>
                        <span className={`badge ${getStatusBadge(order.status)}`}>
                          {order.status_display}
                        </span>
                      </td>
                      <td className="fw-semibold">${parseFloat(order.total).toFixed(2)}</td>
                      <td className="text-muted">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <Link to={`/orders/${order.id}`} className="btn btn-sm btn-outline-primary">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {(!stats?.recent_orders || stats.recent_orders.length === 0) && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No recent orders
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
