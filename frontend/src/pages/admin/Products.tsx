import { useState, useEffect, useRef } from 'react';
import { adminProductAPI, categoryAPI } from '../../services/api';
import { toast } from 'react-toastify';

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  discount_price: string | null;
  stock: number;
  category: number;
  category_name: string;
  image_url: string | null;
  featured: boolean;
  is_active: boolean;
  created_at: string;
}

interface Category {
  id: number;
  name: string;
}

const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discount_price: '',
    stock: '',
    category: '',
    featured: false,
    is_active: true,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await adminProductAPI.getAllProducts();
      const data = response.data.data;
      setProducts(Array.isArray(data) ? data : (data.results || []));
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getCategories();
      const data = response.data.data;
      setCategories(Array.isArray(data) ? data : (data.results || []));
    } catch {
      // Categories will remain empty, gracefully degrading the filter UI
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const openModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        discount_price: product.discount_price || '',
        stock: String(product.stock),
        category: String(product.category || ''),
        featured: product.featured,
        is_active: product.is_active,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        discount_price: '',
        stock: '',
        category: '',
        featured: false,
        is_active: true,
      });
    }
    setImageFile(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setImageFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, String(value));
    });
    if (imageFile) {
      data.append('image', imageFile);
    }

    try {
      if (editingProduct) {
        await adminProductAPI.updateProduct(editingProduct.id, data);
        toast.success('Product updated successfully');
      } else {
        await adminProductAPI.createProduct(data);
        toast.success('Product created successfully');
      }
      closeModal();
      fetchProducts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await adminProductAPI.deleteProduct(id);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const getImageUrl = (url: string | null) => {
    if (!url) return 'https://via.placeholder.com/60x60?text=No+Image';
    if (url.startsWith('http')) return url;
    return `http://localhost:8000${url}`;
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !filterCategory || String(p.category) === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-light min-vh-100">
      <div className="bg-white border-bottom py-4">
        <div className="container-fluid px-4">
          <div className="d-flex justify-content-between align-items-center">
            <h1 className="fw-bold mb-0">
              <i className="fas fa-box me-2 text-primary"></i>Products
            </h1>
            <button className="btn btn-primary" onClick={() => openModal()}>
              <i className="fas fa-plus me-2"></i>Add Product
            </button>
          </div>
        </div>
      </div>

      <div className="container-fluid px-4 py-4">
        {/* Filters */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body d-flex gap-3 flex-wrap">
            <div className="flex-grow-1" style={{ maxWidth: '300px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              style={{ width: '200px' }}
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={String(cat.id)}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Products Table */}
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
                      <th>Image</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Featured</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <img
                            src={getImageUrl(product.image_url)}
                            alt={product.name}
                            className="rounded"
                            style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                          />
                        </td>
                        <td>
                          <div className="fw-semibold">{product.name}</div>
                          <small className="text-muted text-truncate d-block" style={{ maxWidth: '200px' }}>
                            {product.description}
                          </small>
                        </td>
                        <td>{product.category_name}</td>
                        <td>
                          <span className="fw-semibold">${parseFloat(product.price).toFixed(2)}</span>
                          {product.discount_price && (
                            <div className="text-success small">
                              Sale: ${parseFloat(product.discount_price).toFixed(2)}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                            {product.stock}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${product.is_active ? 'bg-success' : 'bg-secondary'}`}>
                            {product.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <i className={`fas fa-star${product.featured ? '' : '-o'} text-warning`}></i>
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <button className="btn btn-sm btn-outline-primary" onClick={() => openModal(product)}>
                              <i className="fas fa-edit"></i>
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(product.id)}>
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={8} className="text-center text-muted py-4">No products found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-semibold">
                  {editingProduct ? 'Edit Product' : 'Add Product'}
                </h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Name *</label>
                      <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Description *</label>
                      <textarea name="description" className="form-control" rows={3} value={formData.description} onChange={handleChange} required />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Price *</label>
                      <input type="number" name="price" className="form-control" step="0.01" min="0" value={formData.price} onChange={handleChange} required />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Discount Price</label>
                      <input type="number" name="discount_price" className="form-control" step="0.01" min="0" value={formData.discount_price} onChange={handleChange} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Stock *</label>
                      <input type="number" name="stock" className="form-control" min="0" value={formData.stock} onChange={handleChange} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Category</label>
                      <select name="category" className="form-select" value={formData.category} onChange={handleChange}>
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Image</label>
                      <input type="file" ref={fileInputRef} className="form-control" accept="image/*" onChange={handleImageChange} />
                    </div>
                    <div className="col-md-6">
                      <div className="form-check mt-4">
                        <input type="checkbox" name="featured" className="form-check-input" checked={formData.featured} onChange={handleChange} />
                        <label className="form-check-label">Featured Product</label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-check mt-4">
                        <input type="checkbox" name="is_active" className="form-check-input" checked={formData.is_active} onChange={handleChange} />
                        <label className="form-check-label">Active</label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">
                    {editingProduct ? 'Update' : 'Create'} Product
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
