import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productAPI, categoryAPI } from '../services/api';

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  discount_price: string | null;
  current_price: string;
  has_discount: boolean;
  discount_percentage: string;
  image_url: string | null;
  category_name: string;
  category_slug: string;
  in_stock: boolean;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  product_count: number;
}

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes] = await Promise.all([
        productAPI.getProducts({ featured: true, page_size: 8 }),
        categoryAPI.getCategories(),
      ]);

      // Handle paginated response
      const productsData = productsRes.data.data;
      const productsList = Array.isArray(productsData) ? productsData : (productsData?.results || []);
      setFeaturedProducts(productsList);

      const categoriesData = categoriesRes.data.data;
      const categoriesList = Array.isArray(categoriesData) ? categoriesData : (categoriesData?.results || []);
      setCategories(categoriesList.slice(0, 6));
    } catch {
      // Data will remain empty, showing appropriate empty states
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (url: string | null) => {
    if (!url) return 'https://via.placeholder.com/300x300?text=No+Image';
    if (url.startsWith('http')) return url;
    return `http://localhost:8000${url}`;
  };

  return (
    <div>
      {/* Hero Section */}
      <section
        className="position-relative d-flex align-items-center"
        style={{
          minHeight: '80vh',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        }}
      >
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 text-white">
              <span className="badge bg-primary bg-opacity-25 text-primary border border-primary mb-3 px-3 py-2">
                <i className="fas fa-star me-1"></i> Premium Collection 2026
              </span>
              <h1 className="display-3 fw-bold mb-4" style={{ lineHeight: 1.2 }}>
                Discover Quality<br />
                <span className="text-primary">Products</span> You Love
              </h1>
              <p className="lead mb-4 text-white-50">
                Explore our curated selection of premium products at unbeatable prices.
                Free shipping on orders over $50.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Link to="/products" className="btn btn-primary btn-lg px-4">
                  <i className="fas fa-shopping-bag me-2"></i>Shop Now
                </Link>
                <Link to="/products" className="btn btn-outline-light btn-lg px-4">
                  <i className="fas fa-eye me-2"></i>Explore
                </Link>
              </div>
              <div className="d-flex gap-4 mt-5">
                <div className="text-center">
                  <h3 className="fw-bold mb-0">10K+</h3>
                  <small className="text-white-50">Products</small>
                </div>
                <div className="text-center">
                  <h3 className="fw-bold mb-0">50K+</h3>
                  <small className="text-white-50">Customers</small>
                </div>
                <div className="text-center">
                  <h3 className="fw-bold mb-0">99%</h3>
                  <small className="text-white-50">Satisfaction</small>
                </div>
              </div>
            </div>
            <div className="col-lg-6 d-none d-lg-block">
              <div className="position-relative">
                <div
                  className="rounded-4 shadow-lg overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '20px',
                  }}
                >
                  <img
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=400&fit=crop"
                    alt="Shopping"
                    className="img-fluid rounded-3"
                    style={{ width: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div
                  className="position-absolute bg-white rounded-3 shadow-lg p-3"
                  style={{ bottom: '-20px', left: '-20px', maxWidth: '200px' }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <div className="bg-success rounded-circle p-2">
                      <i className="fas fa-check text-white"></i>
                    </div>
                    <div>
                      <div className="fw-semibold small">Secure Payment</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>256-bit SSL</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-white py-4 border-bottom">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-6 col-md-3">
              <i className="fas fa-truck fs-2 text-primary mb-2"></i>
              <h6 className="fw-semibold mb-1">Free Shipping</h6>
              <small className="text-muted">On orders over $50</small>
            </div>
            <div className="col-6 col-md-3">
              <i className="fas fa-shield-alt fs-2 text-primary mb-2"></i>
              <h6 className="fw-semibold mb-1">Secure Payment</h6>
              <small className="text-muted">100% secure checkout</small>
            </div>
            <div className="col-6 col-md-3">
              <i className="fas fa-undo fs-2 text-primary mb-2"></i>
              <h6 className="fw-semibold mb-1">Easy Returns</h6>
              <small className="text-muted">30-day return policy</small>
            </div>
            <div className="col-6 col-md-3">
              <i className="fas fa-headset fs-2 text-primary mb-2"></i>
              <h6 className="fw-semibold mb-1">24/7 Support</h6>
              <small className="text-muted">Dedicated support</small>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Shop by Category</h2>
            <p className="text-muted">Browse our wide range of product categories</p>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="row g-4">
              {categories.map((category) => (
                <div key={category.id} className="col-6 col-md-4 col-lg-2">
                  <Link
                    to={`/products?category=${category.slug}`}
                    className="text-decoration-none"
                  >
                    <div className="card h-100 border-0 shadow-sm hover-shadow-lg transition-all text-center">
                      <div className="card-body">
                        <div
                          className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
                          style={{
                            width: '80px',
                            height: '80px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          }}
                        >
                          {category.image_url ? (
                            <img
                              src={getImageUrl(category.image_url)}
                              alt={category.name}
                              className="rounded-circle"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <i className="fas fa-tag text-white fs-4"></i>
                          )}
                        </div>
                        <h6 className="fw-semibold text-dark mb-1">{category.name}</h6>
                        <small className="text-muted">{category.product_count} products</small>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-5">
            <div>
              <h2 className="fw-bold">Featured Products</h2>
              <p className="text-muted mb-0">Handpicked products just for you</p>
            </div>
            <Link to="/products" className="btn btn-outline-primary">
              View All <i className="fas fa-arrow-right ms-1"></i>
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="row g-4">
              {featuredProducts.map((product) => (
                <div key={product.id} className="col-6 col-md-4 col-lg-3">
                  <div className="card h-100 border-0 shadow-sm product-card">
                    <div className="position-relative overflow-hidden" style={{ paddingTop: '100%' }}>
                      <Link to={`/products/${product.slug}`}>
                        <img
                          src={getImageUrl(product.image_url)}
                          alt={product.name}
                          className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover"
                          style={{ objectFit: 'cover', transition: 'transform 0.3s' }}
                          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                        />
                      </Link>
                      {product.has_discount && (
                        <span className="position-absolute top-0 end-0 badge bg-danger m-2">
                          -{Math.round(parseFloat(product.discount_percentage))}%
                        </span>
                      )}
                      {!product.in_stock && (
                        <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center">
                          <span className="badge bg-secondary fs-6">Out of Stock</span>
                        </div>
                      )}
                    </div>
                    <div className="card-body">
                      <small className="text-muted text-uppercase" style={{ fontSize: '11px' }}>
                        {product.category_name}
                      </small>
                      <h6 className="card-title fw-semibold mt-1 mb-2 text-truncate">
                        <Link to={`/products/${product.slug}`} className="text-decoration-none text-dark">
                          {product.name}
                        </Link>
                      </h6>
                      <div className="d-flex align-items-center gap-2">
                        <span className="fw-bold text-primary">${parseFloat(product.current_price).toFixed(2)}</span>
                        {product.has_discount && (
                          <span className="text-muted text-decoration-line-through small">
                            ${parseFloat(product.price).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {featuredProducts.length === 0 && !loading && (
            <div className="text-center py-5">
              <i className="fas fa-box-open fs-1 text-muted mb-3"></i>
              <p className="text-muted">No featured products available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-5"
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        <div className="container text-center text-white">
          <h2 className="fw-bold mb-3">Ready to Start Shopping?</h2>
          <p className="lead mb-4 opacity-75">
            Join thousands of satisfied customers and discover amazing products today.
          </p>
          <Link to="/products" className="btn btn-light btn-lg px-5 fw-semibold">
            <i className="fas fa-shopping-bag me-2"></i>Browse All Products
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
