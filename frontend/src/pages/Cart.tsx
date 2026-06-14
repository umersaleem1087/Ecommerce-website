import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

interface CartItem {
  id: number;
  product: number;
  product_name: string;
  product_image: string | null;
  product_price: string;
  original_price: string;
  has_discount: boolean;
  quantity: number;
  product_stock: number;
  in_stock: boolean;
  subtotal: string;
}

const Cart = () => {
  const { cart, isLoading: loading, fetchCart, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const handleQuantityChange = (itemId: number, newQuantity: number) => {
    if (newQuantity >= 1) {
      updateQuantity(itemId, newQuantity);
    }
  };

  const getImageUrl = (url: string | null) => {
    if (!url) return 'https://via.placeholder.com/100x100?text=No+Image';
    if (url.startsWith('http')) return url;
    return `http://localhost:8000${url}`;
  };

  const cartItems: CartItem[] = cart?.items || [];
  const subtotal = parseFloat(cart?.total_price || '0');
  const shipping = subtotal >= 50 ? 0 : 5;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  return (
    <div className="bg-light min-vh-100">
      <div className="bg-white border-bottom py-4">
        <div className="container">
          <h1 className="fw-bold mb-0">
            <i className="fas fa-shopping-cart me-2 text-primary"></i>Shopping Cart
          </h1>
        </div>
      </div>

      <div className="container py-4">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="card border-0 shadow-sm text-center py-5">
            <div className="card-body">
              <i className="fas fa-shopping-cart fs-1 text-muted mb-3"></i>
              <h3>Your cart is empty</h3>
              <p className="text-muted">Looks like you haven&apos;t added any products yet.</p>
              <Link to="/products" className="btn btn-primary btn-lg">
                <i className="fas fa-shopping-bag me-2"></i>Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {/* Cart Items */}
            <div className="col-lg-8">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">{cart?.item_count || 0} items</span>
                  <button className="btn btn-outline-danger btn-sm" onClick={clearCart}>
                    <i className="fas fa-trash me-1"></i>Clear Cart
                  </button>
                </div>
                <div className="card-body p-0">
                  {cartItems.map((item) => (
                    <div key={item.id} className="d-flex gap-3 p-3 border-bottom">
                      <div style={{ width: '100px', height: '100px', flexShrink: 0 }}>
                        <img
                          src={getImageUrl(item.product_image)}
                          alt={item.product_name}
                          className="rounded"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <Link
                              to={`/products/${item.product_name.toLowerCase().replace(/\s+/g, '-')}`}
                              className="text-decoration-none text-dark fw-semibold"
                            >
                              {item.product_name}
                            </Link>
                            <div className="d-flex align-items-center gap-2 mt-1">
                              <span className="fw-bold text-primary">
                                ${parseFloat(item.product_price).toFixed(2)}
                              </span>
                              {item.has_discount && (
                                <span className="text-muted text-decoration-line-through small">
                                  ${parseFloat(item.original_price).toFixed(2)}
                                </span>
                              )}
                            </div>
                            {!item.in_stock && (
                              <span className="badge bg-warning text-dark mt-1">Out of Stock</span>
                            )}
                          </div>
                          <button
                            className="btn btn-link text-danger p-0"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mt-2">
                          <div className="input-group input-group-sm" style={{ maxWidth: '130px' }}>
                            <button
                              className="btn btn-outline-secondary"
                              onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              <i className="fas fa-minus"></i>
                            </button>
                            <input
                              type="number"
                              className="form-control text-center"
                              value={item.quantity}
                              min={1}
                              max={item.product_stock}
                              onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                            />
                            <button
                              className="btn btn-outline-secondary"
                              onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                              disabled={item.quantity >= item.product_stock}
                            >
                              <i className="fas fa-plus"></i>
                            </button>
                          </div>
                          <span className="fw-bold">${parseFloat(item.subtotal).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3">
                <Link to="/products" className="btn btn-outline-primary">
                  <i className="fas fa-arrow-left me-2"></i>Continue Shopping
                </Link>
              </div>
            </div>

            {/* Order Summary */}
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm sticky-top" style={{ top: '80px' }}>
                <div className="card-header bg-white">
                  <h5 className="fw-semibold mb-0">Order Summary</h5>
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Shipping</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-success">Free</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Tax (8%)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  {subtotal > 0 && subtotal < 50 && (
                    <div className="alert alert-info py-2 small mb-3">
                      <i className="fas fa-info-circle me-1"></i>
                      Add ${(50 - subtotal).toFixed(2)} more for free shipping!
                    </div>
                  )}
                  <hr />
                  <div className="d-flex justify-content-between mb-3">
                    <span className="fw-bold fs-5">Total</span>
                    <span className="fw-bold fs-5 text-primary">${total.toFixed(2)}</span>
                  </div>
                  <button
                    className="btn btn-primary w-100 btn-lg"
                    onClick={() => navigate('/checkout')}
                  >
                    <i className="fas fa-credit-card me-2"></i>Proceed to Checkout
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
