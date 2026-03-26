import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// Reusable API config helper
const getAuthConfig = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
});

export default function Dashboard({ setAuth }) {
  const [contacts, setContacts] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const userEmail = localStorage.getItem('userEmail') || 'User';

  // Show toast notification
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch contacts from API with optional search query
  const fetchContacts = useCallback(async (query = '') => {
    try {
      const url = query ? `/api/contacts?search=${encodeURIComponent(query)}` : '/api/contacts';
      const res = await axios.get(url, getAuthConfig());
      setContacts(res.data);
    } catch (err) {
      console.error('Failed to fetch contacts:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        setAuth(false);
      }
    } finally {
      setLoading(false);
    }
  }, [setAuth]);

  // Load contacts on mount
  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchContacts(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, fetchContacts]);

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // Handle form submit (Create or Update)
  const onSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setSubmitting(true);

    try {
      if (editId) {
        await axios.put(`/api/contacts/${editId}`, formData, getAuthConfig());
        showToast('Contact updated successfully');
        setEditId(null);
      } else {
        await axios.post('/api/contacts', formData, getAuthConfig());
        showToast('Contact added successfully');
      }
      setFormData({ name: '', email: '', phone: '', address: '' });
      fetchContacts(search);
    } catch (err) {
      showToast(err.response?.data?.msg || 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Set form for editing
  const handleEdit = (contact) => {
    setEditId(contact._id);
    setFormData({
      name: contact.name,
      email: contact.email || '',
      phone: contact.phone || '',
      address: contact.address || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Confirm and delete contact
  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/contacts/${id}`, getAuthConfig());
      showToast('Contact deleted');
      setConfirmDelete(null);
      fetchContacts(search);
    } catch (err) {
      showToast('Failed to delete contact', 'error');
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setFormData({ name: '', email: '', phone: '', address: '' });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    setAuth(false);
  };

  return (
    <div>
      {/* Header */}
      <div className="header">
        <h1>📇 ContactHub</h1>
        <div className="header-user">
          <span className="header-email">{userEmail}</span>
          <button onClick={logout} className="btn btn-ghost btn-sm">Logout</button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-number">{contacts.length}</div>
          <div className="stat-label">Total Contacts</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{contacts.filter(c => c.email).length}</div>
          <div className="stat-label">With Email</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{contacts.filter(c => c.phone).length}</div>
          <div className="stat-label">With Phone</div>
        </div>
      </div>

      {/* Add / Edit Contact Form */}
      <div className="card mb-2">
        <h2 className="title">{editId ? '✏️ Edit Contact' : '➕ Add New Contact'}</h2>
        <form onSubmit={onSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-name">Name *</label>
              <input id="contact-name" type="text" name="name" placeholder="John Doe" value={formData.name} onChange={onChange} className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-email">Email</label>
              <input id="contact-email" type="email" name="email" placeholder="john@example.com" value={formData.email} onChange={onChange} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-phone">Phone</label>
              <input id="contact-phone" type="tel" name="phone" placeholder="+91 98765 43210" value={formData.phone} onChange={onChange} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-address">Address</label>
              <input id="contact-address" type="text" name="address" placeholder="City, State" value={formData.address} onChange={onChange} className="form-input" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button type="submit" className={`btn ${editId ? 'btn-success' : ''}`} style={{ flex: 1 }} disabled={submitting}>
              {submitting ? 'Saving...' : (editId ? 'Update Contact' : 'Save Contact')}
            </button>
            {editId && (
              <button type="button" onClick={cancelEdit} className="btn btn-ghost">Cancel</button>
            )}
          </div>
        </form>
      </div>

      {/* Search Bar */}
      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="form-input"
          placeholder="Search contacts by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Contacts List */}
      {loading ? (
        <div className="spinner"></div>
      ) : contacts.length === 0 ? (
        <div className="empty-state">
          <div className="icon">{search ? '🔎' : '📭'}</div>
          <p>{search ? `No contacts found matching "${search}"` : 'No contacts yet. Add your first contact above!'}</p>
        </div>
      ) : (
        <div className="contact-list">
          {contacts.map(contact => (
            <div key={contact._id} className="contact-item">
              <div className="contact-info">
                <h3>{contact.name}</h3>
                <p>
                  {contact.email && `📧 ${contact.email}`}
                  {contact.email && contact.phone && ' · '}
                  {contact.phone && `📱 ${contact.phone}`}
                </p>
                {contact.address && <p>📍 {contact.address}</p>}
              </div>
              <div className="contact-actions">
                <button onClick={() => handleEdit(contact)} className="btn btn-success btn-sm">Edit</button>
                <button onClick={() => setConfirmDelete(contact)} className="btn btn-danger btn-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div className="overlay" onClick={() => setConfirmDelete(null)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>Delete Contact?</h3>
            <p>Are you sure you want to delete <strong>{confirmDelete.name}</strong>? This action cannot be undone.</p>
            <div className="confirm-actions">
              <button onClick={() => setConfirmDelete(null)} className="btn btn-ghost">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete._id)} className="btn btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
