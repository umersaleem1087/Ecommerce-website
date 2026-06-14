import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';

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
  stock: number;
  image_url: string | null;
  category_name: string;
  category_slug: string;
  in_stock: boolean;
  created_at: string;
}

const ProductDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (slug) {
      fetchProduct();
    }
  }, [slug]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProductBySlug(slug!);
      const productData = response.data.data;
      setProduct(productData);

      // Fetch related products from same category
      if (productData.category_slug) {
        const relatedRes = await productAPI.getProducts({
          category: productData.category_slug,
          page_size: 4,
        });
        const relatedData = relatedRes.data.data;
        const relatedList = Array.isArray(relatedData) ? relatedData : (relatedData?.results || []);
        setRelatedProducts(relatedList.filter((p: Product) => p.id !== productData.id).slice(0, 3));
      }
    } catch (error) {
      toast.error('Product not found');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (product) {
      await addToCart(product.id, quantity);
    }
  };

  const handleBuyNow = async () => {
    if (product) {
      const success = await addToCart(product.id, quantity);
      if (success) {
        navigate('/cart');
      }
    }
  };

  const getImageUrl = (url: string | null) => {
    if (!url) return 'https://via.placeholder.com/600x600?text=No+Image';
    if (url.startsWith('http')) return url;
    return `http://localhost:8000${url}`;
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <i className="fas fa-exclamation-circle fs-1 text-muted mb-3"></i>
        <h3>Product not found</h3>
        <Link to="/products" className="btn btn-primary mt-3">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100">
      {/* Breadcrumb */}
      <div className="bg-white border-bottom py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Home</Link></li>
              <li className="breadcrumb-item"><Link to="/products">Products</Link></li>
              <li className="breadcrumb-item"><Link to={`/products?category=${product.category_slug}`}>{product.category_name}</Link></li>
              <li className="breadcrumb-item active" aria-current="page">{product.name}</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-5">
          {/* Product Image */}
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm">
              <div className="position-relative" style={{ minHeight: '400px' }}>
                <img
                  src={getImageUrl(product.image_url)}
                  alt={product.name}
                  className="card-img-top"
                  style={{ objectFit: 'cover', maxHeight: '500px' }}
                />
                {product.has_discount && (
                  <span className="position-absolute top-0 end-0 badge bg-danger m-3 fs-6">
                    -{Math.round(parseFloat(product.discount_percentage))}% OFF
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Product Info */}
          <div className="col-lg-6">
            <div className="mb-4">
              <span className="badge bg-primary bg-opacity-10 text-primary mb-2">
                {product.category_name}
              </span>
              <h1 className="fw-bold mb-2">{product.name}</h1>
              <div className="d-flex align-items-center gap-2 mb-3">
                <div className="text-warning">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <i key={star} className="fas fa-star"></i>
                  ))}
                </div>
                <span className="text-muted">(128 reviews)</span>
              </div>
            </div>

            <div className="mb-4">
              <div className="d-flex align-items-baseline gap-3">
                <h2 className="fw-bold text-primary mb-0">
                  ${parseFloat(product.current_price).toFixed(2)}
                </h2>
                {product.has_discount && (
                  <>
                    <span className="text-muted text-decoration-line-through fs-4">
                      ${parseFloat(product.price).toFixed(2)}
                    </span>
                    <span className="badge bg-success">
                      Save ${(parseFloat(product.price) - parseFloat(product.current_price)).toFixed(2)}
                    </span>
                  </>
                )}
              </div>
            </div>

            <p className="text-muted mb-4">{product.description}</p>

            <div className="row g-3 mb-4">
              <div className="col-6">
                <div className="d-flex align-items-center gap-2 text-muted">
                  <i className="fas fa-box text-primary"></i>
                  <span>{product.in_stock ? `${product.stock} in stock` : 'Out of stock'}</span>
                </div>
              </div>
              <div className="col-6">
                <div className="d-flex align-items-center gap-2 text-muted">
                  <i className="fas fa-truck text-primary"></i>
                  <span>Free shipping over $50</span>
                </div>
              </div>
              <div className="col-6">
                <div className="d-flex align-items-center gap-2 text-muted">
                  <i className="fas fa-undo text-primary"></i>
                  <span>30-day returns</span>
                </div>
              </div>
              <div className="col-6">
                <div className="d-flex align-items-center gap-2 text-muted">
                  <i className="fas fa-shield-alt text-primary"></i>
                  <span>Secure payment</span>
                </div>
              </div>
            </div>

            <hr />

            {/* Quantity & Actions */}
            <div className="mb-4">
              <label className="form-label fw-semibold">Quantity</label>
              <div className="d-flex gap-3 align-items-center">
                <div className="input-group" style={{ maxWidth: '150px' }}>
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <i className="fas fa-minus"></i>
                  </button>
                  <input
                    type="number"
                    className="form-control text-center"
                    value={quantity}
                    min={1}
                    max={product.stock}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                  />
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                  >
                    <i className="fas fa-plus"></i>
                  </button>
                </div>
                <span className="text-muted">{product.stock} available</span>
              </div>
            </div>

            <div className="d-flex gap-3">
              <button
                className="btn btn-primary btn-lg flex-fill"
                disabled={!product.in_stock}
                onClick={handleAddToCart}
              >
                <i className="fas fa-cart-plus me-2"></i>
                Add to Cart
              </button>
              <button
                className="btn btn-outline-dark btn-lg px-4"
                disabled={!product.in_stock}
                onClick={handleBuyNow}
              >
                Buy Now
              </button>
            </div>

            {!product.in_stock && (
              <div className="alert alert-warning mt-3">
                <i className="fas fa-exclamation-triangle me-2"></i>
                This product is currently out of stock.
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-5 pt-5">
            <h3 className="fw-bold mb-4">Related Products</h3>
            <div className="row g-4">
              {relatedProducts.map((p) => (
                <div key={p.id} className="col-6 col-md-4 col-lg-3">
                  <div className="card h-100 border-0 shadow-sm product-card">
                    <div className="position-relative overflow-hidden" style={{ paddingTop: '100%' }}>
                      <Link to={`/products/${p.slug}`}>
                        <img
                          src={getImageUrl(p.image_url)}
                          alt={p.name}
                          className="position-absolute top-0 start-0 w-100 h-100"
                          style={{ objectFit: 'cover' }}
                        />
                      </Link>
                      {p.has_discount && (
                        <span className="position-absolute top-0 end-0 badge bg-danger m-2">
                          -{Math.round(parseFloat(p.discount_percentage))}%
                        </span>
                      )}
                    </div>
                    <div className="card-body">
                      <h6 className="card-title fw-semibold text-truncate">
                        <Link to={`/products/${p.slug}`} className="text-decoration-none text-dark">
                          {p.name}
                        </Link>
                      </h6>
                      <div className="d-flex align-items-center gap-2">
                        <span className="fw-bold text-primary">${parseFloat(p.current_price).toFixed(2)}</span>
                        {p.has_discount && (
                          <span className="text-muted text-decoration-line-through small">
                            ${parseFloat(p.price).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
