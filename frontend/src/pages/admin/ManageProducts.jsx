import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchCategories } from '../../store/slices/productSlice';
import { productAPI } from '../../api/axios';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineX } from 'react-icons/hi';

const ManageProducts = () => {
  const dispatch = useDispatch();
  const { items: products, categories, loading, pagination } = useSelector((state) => state.products);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', description: '', brand: '', category: '', price: '', mrp: '',
    unit: '', stock: '', tags: '', isFeatured: false,
  });
  const [images, setImages] = useState(null);

  useEffect(() => {
    dispatch(fetchProducts({ limit: 50 }));
    dispatch(fetchCategories());
  }, [dispatch]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, val]) => data.append(key, val));
    if (images) {
      Array.from(images).forEach((file) => data.append('images', file));
    }

    try {
      if (editingId) {
        await productAPI.updateProduct(editingId, data);
        toast.success('Product updated');
      } else {
        await productAPI.createProduct(data);
        toast.success('Product created');
      }
      resetForm();
      dispatch(fetchProducts({ limit: 50 }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setFormData({
      name: product.name, description: product.description, brand: product.brand || '',
      category: product.category?._id || product.category, price: product.price,
      mrp: product.mrp, unit: product.unit, stock: product.stock,
      tags: product.tags?.join(', ') || '', isFeatured: product.isFeatured,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productAPI.deleteProduct(id);
      toast.success('Product deleted');
      dispatch(fetchProducts({ limit: 50 }));
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: '', description: '', brand: '', category: '', price: '', mrp: '', unit: '', stock: '', tags: '', isFeatured: false });
    setImages(null);
  };

  if (loading && products.length === 0) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Products</h1>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="btn-primary text-sm">
          {showForm ? <><HiOutlineX className="w-4 h-4" /> Close</> : <><HiOutlinePlus className="w-4 h-4" /> Add Product</>}
        </button>
      </div>

      {/* Product Form */}
      {showForm && (
        <div className="card p-5 mb-6">
          <h2 className="font-semibold mb-4">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-700">Product Name</label>
              <input name="name" value={formData.name} onChange={handleChange} className="input-field" required />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-700">Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} className="input-field" rows={3} required />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Brand</label>
              <input name="brand" value={formData.brand} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Category</label>
              <select name="category" value={formData.category} onChange={handleChange} className="input-field" required>
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Price (₹)</label>
              <input name="price" type="number" value={formData.price} onChange={handleChange} className="input-field" required min="0" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">MRP (₹)</label>
              <input name="mrp" type="number" value={formData.mrp} onChange={handleChange} className="input-field" required min="0" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Unit (e.g. 1 kg, 500 ml)</label>
              <input name="unit" value={formData.unit} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Stock</label>
              <input name="stock" type="number" value={formData.stock} onChange={handleChange} className="input-field" required min="0" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Tags (comma separated)</label>
              <input name="tags" value={formData.tags} onChange={handleChange} className="input-field" placeholder="organic, fresh" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Images</label>
              <input type="file" accept="image/*" multiple onChange={(e) => setImages(e.target.files)} className="input-field" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} className="accent-primary-600" />
              <label className="text-sm font-medium text-gray-700">Featured Product</label>
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary">{editingId ? 'Update' : 'Create'} Product</button>
              <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Products Table */}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-3 font-medium text-gray-600">Product</th>
              <th className="text-left p-3 font-medium text-gray-600">Category</th>
              <th className="text-left p-3 font-medium text-gray-600">Price</th>
              <th className="text-left p-3 font-medium text-gray-600">Stock</th>
              <th className="text-left p-3 font-medium text-gray-600">Featured</th>
              <th className="text-right p-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-b hover:bg-gray-50">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={(product.images?.length >= 2 ? product.images[1].url : product.images?.[0]?.url) || 'https://via.placeholder.com/40x40'}
                      alt=""
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div>
                      <p className="font-medium truncate max-w-[200px]">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.unit}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-gray-600">{product.category?.name || '-'}</td>
                <td className="p-3">
                  <span className="font-medium">₹{product.price}</span>
                  {product.mrp > product.price && (
                    <span className="text-xs text-gray-400 line-through ml-1">₹{product.mrp}</span>
                  )}
                </td>
                <td className="p-3">
                  <span className={`font-medium ${product.stock <= 5 ? 'text-red-600' : 'text-green-600'}`}>
                    {product.stock}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`badge ${product.isFeatured ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-500'}`}>
                    {product.isFeatured ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => handleEdit(product)} className="p-2 hover:bg-gray-100 rounded-lg" title="Edit">
                      <HiOutlinePencil className="w-4 h-4 text-gray-600" />
                    </button>
                    <button onClick={() => handleDelete(product._id)} className="p-2 hover:bg-red-50 rounded-lg" title="Delete">
                      <HiOutlineTrash className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-gray-500">No products found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageProducts;
