import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productAPI, categoryAPI } from '../services/api';
import { useCart } from '../context/CartContext';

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
  stock: number;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  product_count: number;
}

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('ordering') || '-created_at');
  const [priceRange, setPriceRange] = useState({
    min: searchParams.get('min_price') || '',
    max: searchParams.get('max_price') || '',
  });
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('in_stock') === 'true');
  const [hasDiscount, setHasDiscount] = useState(searchParams.get('has_discount') === 'true');

  const pageSize = 12;

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, currentPage]);

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getCategories();
      const data = response.data.data;
      setCategories(Array.isArray(data) ? data : (data?.results || []));
    } catch {
      // Categories will remain empty, gracefully degrading the filter UI
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: currentPage,
        page_size: pageSize,
        ordering: sortBy,
      };

      const searchVal = searchParams.get('search');
      if (searchVal) params.search = searchVal;

      const categoryVal = searchParams.get('category');
      if (categoryVal) params.category = categoryVal;

      const minPrice = searchParams.get('min_price');
      if (minPrice) params.min_price = minPrice;

      const maxPrice = searchParams.get('max_price');
      if (maxPrice) params.max_price = maxPrice;

      if (searchParams.get('in_stock') === 'true') params.in_stock = true;
      if (searchParams.get('has_discount') === 'true') params.has_discount = true;

      const response = await productAPI.getProducts(params);
      const data = response.data.data;

      if (Array.isArray(data)) {
        setProducts(data);
        setTotalCount(data.length);
        setTotalPages(1);
      } else {
        setProducts(data.results || []);
        setTotalCount(data.count || 0);
        setTotalPages(Math.ceil((data.count || 0) / pageSize));
      }
    } catch {
      // Products will show empty state
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    const newParams: any = {};
    if (search) newParams.search = search;
    if (selectedCategory) newParams.category = selectedCategory;
    if (sortBy) newParams.ordering = sortBy;
    if (priceRange.min) newParams.min_price = priceRange.min;
    if (priceRange.max) newParams.max_price = priceRange.max;
    if (inStockOnly) newParams.in_stock = true;
    if (hasDiscount) newParams.has_discount = true;
    setSearchParams(newParams);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSortBy('-created_at');
    setPriceRange({ min: '', max: '' });
    setInStockOnly(false);
    setHasDiscount(false);
    setSearchParams({});
    setCurrentPage(1);
  };

  const handleAddToCart = async (productId: number) => {
    await addToCart(productId, 1);
  };

  const getImageUrl = (url: string | null) => {
    if (!url) return 'https://via.placeholder.com/300x300?text=No+Image';
    if (url.startsWith('http')) return url;
    return `http://localhost:8000${url}`;
  };

  const activeFiltersCount = [
    search, selectedCategory, priceRange.min, priceRange.max,
    inStockOnly, hasDiscount
  ].filter(Boolean).length;

  return (
    <div className="bg-light min-vh-100">
      {/* Page Header */}
      <div className="bg-white border-bottom py-4">
        <div className="container">
          <h1 className="fw-bold mb-0">All Products</h1>
          <p className="text-muted mb-0">{totalCount} products available</p>
        </div>
      </div>

      <div className="container py-4">
        <div className="row g-4">
          {/* Sidebar Filters */}
          <div className="col-lg-3">
            <div className="card border-0 shadow-sm sticky-top" style={{ top: '80px', zIndex: 100 }}>
              <div className="card-header bg-white border-bottom-0 pt-3">
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="fw-semibold mb-0">
                    <i className="fas fa-filter me-2 text-primary"></i>Filters
                  </h5>
                  {activeFiltersCount > 0 && (
                    <button className="btn btn-sm btn-outline-secondary" onClick={clearFilters}>
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="card-body">
                {/* Search */}
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Search</label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Product name..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                {/* Categories */}
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Category</label>
                  <select
                    className="form-select"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name} ({cat.product_count})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort */}
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Sort By</label>
                  <select
                    className="form-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="-created_at">Newest First</option>
                    <option value="created_at">Oldest First</option>
                    <option value="name">Name (A-Z)</option>
                    <option value="-name">Name (Z-A)</option>
                    <option value="price">Price (Low-High)</option>
                    <option value="-price">Price (High-Low)</option>
                  </select>
                </div>

                {/* Price Range */}
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Price Range</label>
                  <div className="row g-2">
                    <div className="col-6">
                      <input
                        type="number"
                        className="form-control"
                        placeholder="Min"
                        value={priceRange.min}
                        onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <input
                        type="number"
                        className="form-control"
                        placeholder="Max"
                        value={priceRange.max}
                        onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="mb-3">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="inStock"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor="inStock">
                      In Stock Only
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="hasDiscount"
                      checked={hasDiscount}
                      onChange={(e) => setHasDiscount(e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor="hasDiscount">
                      On Sale
                    </label>
                  </div>
                </div>

                <button className="btn btn-primary w-100" onClick={applyFilters}>
                  <i className="fas fa-search me-2"></i>Apply Filters
                </button>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="col-lg-9">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-5">
                <i className="fas fa-search fs-1 text-muted mb-3"></i>
                <h4>No products found</h4>
                <p className="text-muted">Try adjusting your filters or search query.</p>
                <button className="btn btn-primary" onClick={clearFilters}>
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="row g-4">
                  {products.map((product) => (
                    <div key={product.id} className="col-6 col-md-4 col-xl-3">
                      <div className="card h-100 border-0 shadow-sm product-card">
                        <div className="position-relative overflow-hidden" style={{ paddingTop: '100%' }}>
                          <Link to={`/products/${product.slug}`}>
                            <img
                              src={getImageUrl(product.image_url)}
                              alt={product.name}
                              className="position-absolute top-0 start-0 w-100 h-100"
                              style={{ objectFit: 'cover', transition: 'transform 0.3s ease' }}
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
                          <p className="text-muted small mb-2 text-truncate">{product.description}</p>
                          <div className="d-flex align-items-center gap-2 mb-3">
                            <span className="fw-bold text-primary">
                              ${parseFloat(product.current_price).toFixed(2)}
                            </span>
                            {product.has_discount && (
                              <span className="text-muted text-decoration-line-through small">
                                ${parseFloat(product.price).toFixed(2)}
                              </span>
                            )}
                          </div>
                          <button
                            className="btn btn-outline-primary btn-sm w-100"
                            disabled={!product.in_stock}
                            onClick={() => handleAddToCart(product.id)}
                          >
                            <i className="fas fa-cart-plus me-1"></i>
                            {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav className="mt-4">
                    <ul className="pagination justify-content-center">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => setCurrentPage(currentPage - 1)}
                          disabled={currentPage === 1}
                        >
                          <i className="fas fa-chevron-left"></i>
                        </button>
                      </li>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <li key={page} className={`page-item ${page === currentPage ? 'active' : ''}`}>
                          <button className="page-link" onClick={() => setCurrentPage(page)}>
                            {page}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => setCurrentPage(currentPage + 1)}
                          disabled={currentPage === totalPages}
                        >
                          <i className="fas fa-chevron-right"></i>
                        </button>
                      </li>
                    </ul>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
