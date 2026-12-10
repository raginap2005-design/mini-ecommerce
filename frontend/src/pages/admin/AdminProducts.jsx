import { useEffect, useState } from 'react';
import api from '../../services/api';
import ProductImage from '../../components/ProductImage';

const empty = { name: '', description: '', price: '', stock: '', category_id: '' };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [image, setImage] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imageInputKey, setImageInputKey] = useState(0);
  const load = async () => {
    const [p, c] = await Promise.all([api.get('/products'), api.get('/categories')]);
    setProducts(p.data.data); setCategories(c.data.data);
  };
  useEffect(() => {
    let active = true;
    Promise.all([api.get('/products'), api.get('/categories')])
      .then(([productResponse, categoryResponse]) => {
        if (!active) return;
        setProducts(productResponse.data.data);
        setCategories(categoryResponse.data.data);
      })
      .catch(() => {
        if (active) setError('Could not load products');
      });
    return () => { active = false; };
  }, []);
  const submit = async (event) => {
    event.preventDefault(); setError(''); setSuccess('');
    if (image && image.size > 5 * 1024 * 1024) {
      setError('Images must be 5 MB or smaller.');
      return;
    }
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (image) data.append('image', image);
    try {
      if (editing) await api.put(`/products/${editing}`, data);
      else await api.post('/products', data);
      setForm(empty); setImage(null); setEditing(null); setImageInputKey(key => key + 1);
      setSuccess(editing ? 'Product updated.' : 'Product added.');
      await load();
    } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
  };
  const edit = (product) => {
    setEditing(product.id);
    setForm({ name: product.name, description: product.description || '', price: product.price, stock: product.stock, category_id: product.category_id });
  };
  const remove = async (product) => {
    if (!window.confirm(`Delete product "${product.name}"?`)) return;
    setError(''); setSuccess('');
    try { await api.delete(`/products/${product.id}`); setSuccess('Product deleted.'); await load(); }
    catch (err) { setError(err.response?.data?.message || 'Delete failed'); }
  };
  return (
    <div>
      <div className="admin-heading"><div><span>INVENTORY</span><h2>Products</h2></div></div>
      {error && <div className="notice notice-error" role="alert">{error}<button className="button button-sm button-danger ml-2" onClick={()=>{setError('');load().catch(err=>setError(err.response?.data?.message || 'Could not load products'))}}>Try again</button></div>}
      {success && <div className="notice notice-success" role="status">{success}</div>}
      <form className="product-admin-form" onSubmit={submit}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
          <div className="md:col-span-3"><label className="field-label">Product name</label><input className="field" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
          <div className="md:col-span-2"><label className="field-label">Price</label><input className="field" type="number" min="0.01" step="0.01" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required /></div>
          <div className="md:col-span-1"><label className="field-label">Stock</label><input className="field" type="number" min="0" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} required /></div>
          <div className="md:col-span-6"><label className="field-label" htmlFor="admin-product-description">Description</label><textarea id="admin-product-description" className="field field-textarea" maxLength="4000" rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div>
          <div className="md:col-span-3"><label className="field-label">Category</label><select className="field" value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})} required><option value="">Select category</option>{categories.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></div>
          <div className="md:col-span-3"><label className="field-label" htmlFor="admin-product-image">Image (JPG, PNG or WEBP, up to 5 MB)</label><input key={imageInputKey} id="admin-product-image" className="field" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={e=>setImage(e.target.files[0] || null)} /></div>
          <div className="md:col-span-6"><button className="button button-primary">{editing ? 'Update product' : 'Add product'}</button>{editing && <button type="button" className="button button-muted ml-2" onClick={()=>{setEditing(null);setForm(empty);setImage(null);setImageInputKey(key => key + 1)}}>Cancel</button>}</div>
        </div>
      </form>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
        <tbody>{products.map(p=><tr key={p.id}><td><ProductImage className="table-product-image" image={p.image} name={p.name} /></td><td>{p.name}</td><td>{p.category_name}</td><td>${Number(p.price).toFixed(2)}</td><td>{p.stock}</td><td><button className="button button-sm button-outline mr-2" onClick={()=>edit(p)}>Edit</button><button className="button button-sm button-danger" onClick={()=>remove(p)}>Delete</button></td></tr>)}</tbody></table></div>
    </div>
  );
}
