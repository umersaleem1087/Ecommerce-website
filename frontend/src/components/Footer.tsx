import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark text-light pt-5 pb-3 mt-auto">
      <div className="container">
        <div className="row g-4">
          {/* Brand Column */}
          <div className="col-lg-4 col-md-6">
            <h5 className="fw-bold mb-3">
              <i className="fas fa-shopping-bag me-2 text-primary"></i>
              LuxeMarket
            </h5>
            <p className="text-secondary small">
              Your premium destination for quality products. We bring you the best shopping
              experience with curated collections, secure payments, and fast delivery.
            </p>
            <div className="d-flex gap-3 mt-3">
              <a href="#" className="text-secondary text-decoration-none hover-primary">
                <i className="fab fa-facebook-f fs-5"></i>
              </a>
              <a href="#" className="text-secondary text-decoration-none hover-primary">
                <i className="fab fa-twitter fs-5"></i>
              </a>
              <a href="#" className="text-secondary text-decoration-none hover-primary">
                <i className="fab fa-instagram fs-5"></i>
              </a>
              <a href="#" className="text-secondary text-decoration-none hover-primary">
                <i className="fab fa-linkedin-in fs-5"></i>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6">
            <h6 className="fw-semibold mb-3 text-uppercase small tracking-wider">Quick Links</h6>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/" className="text-secondary text-decoration-none small hover-primary">Home</Link>
              </li>
              <li className="mb-2">
                <Link to="/products" className="text-secondary text-decoration-none small hover-primary">Products</Link>
              </li>
              <li className="mb-2">
                <Link to="/cart" className="text-secondary text-decoration-none small hover-primary">Cart</Link>
              </li>
              <li className="mb-2">
                <Link to="/orders" className="text-secondary text-decoration-none small hover-primary">My Orders</Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="col-lg-2 col-md-6">
            <h6 className="fw-semibold mb-3 text-uppercase small tracking-wider">Support</h6>
            <ul className="list-unstyled">
              <li className="mb-2">
                <span className="text-secondary small">Help Center</span>
              </li>
              <li className="mb-2">
                <span className="text-secondary small">Shipping Info</span>
              </li>
              <li className="mb-2">
                <span className="text-secondary small">Returns</span>
              </li>
              <li className="mb-2">
                <span className="text-secondary small">Contact Us</span>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="col-lg-4 col-md-6">
            <h6 className="fw-semibold mb-3 text-uppercase small tracking-wider">Contact</h6>
            <ul className="list-unstyled">
              <li className="mb-2 d-flex align-items-center text-secondary small">
                <i className="fas fa-map-marker-alt me-2 text-primary" style={{ width: '16px' }}></i>
                123 Commerce Street, New York, NY 10001
              </li>
              <li className="mb-2 d-flex align-items-center text-secondary small">
                <i className="fas fa-phone me-2 text-primary" style={{ width: '16px' }}></i>
                +1 (555) 123-4567
              </li>
              <li className="mb-2 d-flex align-items-center text-secondary small">
                <i className="fas fa-envelope me-2 text-primary" style={{ width: '16px' }}></i>
                support@luxemarket.com
              </li>
            </ul>
            <div className="mt-3 d-flex gap-2">
              <span className="badge bg-secondary">
                <i className="fab fa-cc-visa fs-5"></i>
              </span>
              <span className="badge bg-secondary">
                <i className="fab fa-cc-mastercard fs-5"></i>
              </span>
              <span className="badge bg-secondary">
                <i className="fab fa-cc-amex fs-5"></i>
              </span>
              <span className="badge bg-secondary">
                <i className="fab fa-cc-paypal fs-5"></i>
              </span>
            </div>
          </div>
        </div>

        <hr className="border-secondary my-4" />

        <div className="row align-items-center">
          <div className="col-md-6 text-center text-md-start">
            <p className="small text-secondary mb-0">
              {currentYear} LuxeMarket. All rights reserved.
            </p>
          </div>
          <div className="col-md-6 text-center text-md-end">
            <span className="small text-secondary">Made with <i className="fas fa-heart text-danger"></i> for shoppers</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
