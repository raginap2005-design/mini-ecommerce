import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const load = () => api.get('/categories').then(({data}) => setCategories(data.data));
  useEffect(() => { load().catch(() => setError('Could not load categories')); }, []);
  const submit = async (event) => {
    event.preventDefault(); setError(''); setSuccess('');
    try {
      if (editing) await api.put(`/categories/${editing.id}`, { name });
      else await api.post('/categories', { name });
      setName(''); setEditing(null); setSuccess(editing ? 'Category updated.' : 'Category created.'); await load();
    } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
  };
  const remove = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setError(''); setSuccess('');
    try { await api.delete(`/categories/${category.id}`); setSuccess('Category deleted.'); await load(); }
    catch (err) { setError(err.response?.data?.message || 'Delete failed'); }
  };
  return (
    <div>
      <div className="admin-heading"><div><span>MANAGEMENT</span><h2>Categories</h2></div></div>
      {error && <div className="notice notice-error">{error}</div>}
      {success && <div className="notice notice-success" role="status">{success}</div>}
      <form className="admin-form-inline" onSubmit={submit}>
        <input className="field" placeholder="Category name" value={name} onChange={e => setName(e.target.value)} required minLength="2" />
        <button className="button button-primary">{editing ? 'Update' : 'Add Category'}</button>
        {editing && <button type="button" className="button button-muted" onClick={() => {setEditing(null);setName('')}}>Cancel</button>}
      </form>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ID</th><th>Name</th><th>Created</th><th>Actions</th></tr></thead>
        <tbody>{categories.map(c => <tr key={c.id}><td>#{c.id}</td><td>{c.name}</td><td>{new Date(c.created_at).toLocaleDateString()}</td><td>
          <button className="button button-sm button-outline mr-2" onClick={() => {setEditing(c);setName(c.name)}}>Edit</button>
          <button className="button button-sm button-danger" onClick={() => remove(c)}>Delete</button>
        </td></tr>)}</tbody></table></div>
    </div>
  );
}
