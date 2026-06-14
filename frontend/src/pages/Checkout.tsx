import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI, paymentAPI } from '../services/api';
import { toast } from 'react-toastify';

interface CartItem {
  id: number;
  product_name: string;
  product_image: string | null;
  product_price: string;
  quantity: number;
  subtotal: string;
}

const Checkout = () => {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : '',
    phone: '',
    address: '',
    city: '',
    postal_code: '',
    country: 'US',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [cardData, setCardData] = useState({
    card_number: '',
    card_expiry: '',
    card_cvv: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!cart || cart.items.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardData({ ...cardData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.full_name || !formData.phone || !formData.address || !formData.city || !formData.postal_code) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);

      // Create order
      const orderResponse = await orderAPI.createOrder(formData);
      const order = orderResponse.data.data;

      // Process payment if not COD
      if (paymentMethod !== 'cod') {
        const paymentResponse = await paymentAPI.createPayment({
          order_id: order.id,
          payment_method: paymentMethod,
          card_number: cardData.card_number,
          card_expiry: cardData.card_expiry,
          card_cvv: cardData.card_cvv,
        });
        const payment = paymentResponse.data.data;
        await paymentAPI.processPayment({
          payment_id: payment.id,
          simulate_success: true,
        });
      }

      toast.success('Order placed successfully!');
      await fetchCart();
      navigate(`/orders/${order.id}`);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to place order';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const cartItems: CartItem[] = cart?.items || [];
  const subtotal = parseFloat(cart?.total_price || '0');
  const shipping = subtotal >= 50 ? 0 : 5;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const getImageUrl = (url: string | null) => {
    if (!url) return 'https://via.placeholder.com/60x60?text=No+Image';
    if (url.startsWith('http')) return url;
    return `http://localhost:8000${url}`;
  };

  return (
    <div className="bg-light min-vh-100">
      <div className="bg-white border-bottom py-4">
        <div className="container">
          <h1 className="fw-bold mb-0">
            <i className="fas fa-credit-card me-2 text-primary"></i>Checkout
          </h1>
        </div>
      </div>

      <div className="container py-4">
        <form onSubmit={handleSubmit}>
          <div className="row g-4">
            {/* Shipping Details */}
            <div className="col-lg-8">
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-white">
                  <h5 className="fw-semibold mb-0">
                    <i className="fas fa-shipping-fast me-2 text-primary"></i>Shipping Details
                  </h5>
                </div>
                <div className="card-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        name="full_name"
                        className="form-control"
                        value={formData.full_name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Phone Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        className="form-control"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Address *</label>
                      <input
                        type="text"
                        name="address"
                        className="form-control"
                        value={formData.address}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">City *</label>
                      <input
                        type="text"
                        name="city"
                        className="form-control"
                        value={formData.city}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Postal Code *</label>
                      <input
                        type="text"
                        name="postal_code"
                        className="form-control"
                        value={formData.postal_code}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Country *</label>
                      <select
                        name="country"
                        className="form-select"
                        value={formData.country}
                        onChange={handleChange}
                        required
                      >
                        <option value="US">United States</option>
                        <option value="CA">Canada</option>
                        <option value="UK">United Kingdom</option>
                        <option value="AU">Australia</option>
                        <option value="DE">Germany</option>
                        <option value="FR">France</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label">Order Notes (Optional)</label>
                      <textarea
                        name="notes"
                        className="form-control"
                        rows={3}
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Special instructions for delivery..."
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white">
                  <h5 className="fw-semibold mb-0">
                    <i className="fas fa-wallet me-2 text-primary"></i>Payment Method
                  </h5>
                </div>
                <div className="card-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div
                        className={`card cursor-pointer ${paymentMethod === 'cod' ? 'border-primary' : ''}`}
                        onClick={() => setPaymentMethod('cod')}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              checked={paymentMethod === 'cod'}
                              onChange={() => setPaymentMethod('cod')}
                            />
                          </div>
                          <i className="fas fa-money-bill-wave fs-2 text-success"></i>
                          <div>
                            <h6 className="mb-0 fw-semibold">Cash on Delivery</h6>
                            <small className="text-muted">Pay when you receive</small>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div
                        className={`card cursor-pointer ${paymentMethod === 'card' ? 'border-primary' : ''}`}
                        onClick={() => setPaymentMethod('card')}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              checked={paymentMethod === 'card'}
                              onChange={() => setPaymentMethod('card')}
                            />
                          </div>
                          <i className="fas fa-credit-card fs-2 text-primary"></i>
                          <div>
                            <h6 className="mb-0 fw-semibold">Credit/Debit Card</h6>
                            <small className="text-muted">Secure card payment</small>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="row g-3 mt-3">
                      <div className="col-12">
                        <label className="form-label">Card Number</label>
                        <input
                          type="text"
                          name="card_number"
                          className="form-control"
                          placeholder="1234 5678 9012 3456"
                          value={cardData.card_number}
                          onChange={handleCardChange}
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Expiry Date</label>
                        <input
                          type="text"
                          name="card_expiry"
                          className="form-control"
                          placeholder="MM/YY"
                          value={cardData.card_expiry}
                          onChange={handleCardChange}
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">CVV</label>
                        <input
                          type="text"
                          name="card_cvv"
                          className="form-control"
                          placeholder="123"
                          value={cardData.card_cvv}
                          onChange={handleCardChange}
                          required
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm sticky-top" style={{ top: '80px' }}>
                <div className="card-header bg-white">
                  <h5 className="fw-semibold mb-0">Order Summary</h5>
                </div>
                <div className="card-body">
                  {cartItems.map((item) => (
                    <div key={item.id} className="d-flex gap-2 mb-3">
                      <img
                        src={getImageUrl(item.product_image)}
                        alt={item.product_name}
                        className="rounded"
                        style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                      />
                      <div className="flex-grow-1">
                        <div className="text-truncate small fw-semibold">{item.product_name}</div>
                        <div className="text-muted small">Qty: {item.quantity}</div>
                      </div>
                      <div className="fw-semibold small">${parseFloat(item.subtotal).toFixed(2)}</div>
                    </div>
                  ))}

                  <hr />

                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Shipping</span>
                    <span>{shipping === 0 ? <span className="text-success">Free</span> : `$${shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between mb-3">
                    <span className="fw-bold">Total</span>
                    <span className="fw-bold text-primary fs-5">${total.toFixed(2)}</span>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary w-100 btn-lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Processing...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-lock me-2"></i>
                        Place Order
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
