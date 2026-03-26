import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Dashboard({ setAuth }) {
  const [contacts, setContacts] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });
  const [editId, setEditId] = useState(null);

  const getContacts = async () => {
    try {
      const res = await axios.get('/api/contacts', {
        headers: { Authorization: `Bearer ${localStorage.token}` }
      });
      setContacts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    getContacts();
  }, []);

  const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.token}` } };
      if (editId) {
        await axios.put(`/api/contacts/${editId}`, formData, config);
        setEditId(null);
      } else {
        await axios.post('/api/contacts', formData, config);
      }
      setFormData({ name: '', email: '', phone: '', address: '' });
      getContacts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (contact) => {
    setEditId(contact._id);
    setFormData({ name: contact.name, email: contact.email || '', phone: contact.phone || '', address: contact.address || '' });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/contacts/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.token}` }
      });
      getContacts();
    } catch (err) {
      console.error(err);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setAuth(false);
  };

  return (
    <div>
      <div className="header">
        <h1>Contact Manager</h1>
        <button onClick={logout} className="btn btn-danger">Logout</button>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 className="title">{editId ? 'Edit Contact' : 'Add Contact'}</h2>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <input type="text" name="name" placeholder="Name" value={formData.name} onChange={onChange} className="form-input" required />
          </div>
          <div className="form-group">
            <input type="email" name="email" placeholder="Email" value={formData.email} onChange={onChange} className="form-input" />
          </div>
          <div className="form-group">
            <input type="text" name="phone" placeholder="Phone" value={formData.phone} onChange={onChange} className="form-input" />
          </div>
          <div className="form-group">
            <input type="text" name="address" placeholder="Address" value={formData.address} onChange={onChange} className="form-input" />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            {editId ? 'Update Contact' : 'Save Contact'}
          </button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setFormData({ name: '', email: '', phone: '', address: '' }) }} className="btn" style={{ width: '100%', marginTop: '0.5rem', background: '#6B7280' }}>
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      <div className="contact-list">
        {contacts.length === 0 ? (
          <p className="text-center" style={{ color: '#6B7280' }}>No contacts found. Add one!</p>
        ) : (
          contacts.map(contact => (
            <div key={contact._id} className="contact-item">
              <div className="contact-info">
                <h3>{contact.name}</h3>
                <p>📧 {contact.email || 'N/A'} | 📱 {contact.phone || 'N/A'}</p>
                <p>📍 {contact.address || 'N/A'}</p>
              </div>
              <div className="contact-actions">
                <button onClick={() => handleEdit(contact)} className="btn" style={{ padding: '0.5rem 1rem', background: '#10B981' }}>Edit</button>
                <button onClick={() => handleDelete(contact._id)} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
