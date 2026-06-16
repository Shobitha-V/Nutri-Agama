'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';

const EMPTY_FORM = {
  label: 'Home',
  name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
};

const LABEL_COLORS = {
  Home: 'ab-tag--green',
  Work: 'ab-tag--maroon',
  Other: 'ab-tag--gray',
};

export default function AddressBook() {
  const [addresses, setAddresses] = useState([]);
  const [userId, setUserId] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null); // null = adding new
  const [form, setForm] = useState(EMPTY_FORM);
  const [formStatus, setFormStatus] = useState('idle'); // idle | loading | success | error
  const [deleteId, setDeleteId] = useState(null); // confirm delete

  // ── Load addresses from Supabase ────────────────────────────────────
  useEffect(() => {
    async function loadAddresses() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { setPageLoading(false); return; }

      setUserId(session.user.id);

      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: true });

      if (!error && data) {
        setAddresses(data.map(toLocal));
      }
      setPageLoading(false);
    }
    loadAddresses();
  }, []);

  // ── Shape converters (Supabase ↔ local) ────────────────────────────
  function toLocal(row) {
    return {
      id: row.id,
      label: row.type,
      name: row.full_name,
      phone: row.phone,
      line1: row.address_line,
      line2: row.address_line2 || '',
      city: row.city,
      state: row.state,
      pincode: row.pincode,
      isDefault: row.is_default,
    };
  }

  function toRow(form, uid) {
    return {
      user_id: uid,
      type: form.label,
      full_name: form.name,
      phone: form.phone,
      address_line: form.line1,
      address_line2: form.line2,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
    };
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function openAddForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
    setFormStatus('idle');
  }

  function openEditForm(address) {
    setForm({ ...address });
    setEditingId(address.id);
    setShowForm(true);
    setFormStatus('idle');
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormStatus('idle');
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setFormStatus('loading');

    try {
      if (editingId !== null) {
        // ── Update existing ──────────────────────────────────────
        const { error } = await supabase
          .from('addresses')
          .update(toRow(form, userId))
          .eq('id', editingId);

        if (error) throw error;

        setAddresses((prev) =>
          prev.map((a) => (a.id === editingId ? { ...a, ...form } : a))
        );
      } else {
        // ── Insert new ───────────────────────────────────────────
        const isFirst = addresses.length === 0;
        const { data, error } = await supabase
          .from('addresses')
          .insert({ ...toRow(form, userId), is_default: isFirst })
          .select()
          .single();

        if (error) throw error;

        setAddresses((prev) => [...prev, toLocal(data)]);
      }

      setFormStatus('success');
      setTimeout(() => closeForm(), 800);
    } catch {
      setFormStatus('error');
    }
  }

  async function handleSetDefault(id) {
    // Clear all defaults first, then set the chosen one
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId);

    await supabase
      .from('addresses')
      .update({ is_default: true })
      .eq('id', id);

    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  }

  async function handleDelete(id) {
    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', id);

    if (!error) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    }
    setDeleteId(null);
  }

  if (pageLoading) return <div className="ab-shell"><p style={{padding:'2rem'}}>Loading addresses…</p></div>;

  return (
    <div className="ab-shell">
      {/* ── Page title + Add button ──────────────────────────── */}
      <div className="ab-topbar">
        <div>
          <h1 className="ab-title">Address book</h1>
          <p className="ab-sub">Manage your saved delivery addresses.</p>
        </div>
        {!showForm && (
          <button className="ab-btn-add" onClick={openAddForm}>
            <i className="ti ti-plus" /> Add address
          </button>
        )}
      </div>

      {/* ── Add / Edit form ──────────────────────────────────── */}
      {showForm && (
        <div className="ab-form-card">
          <div className="ab-form-header">
            <h2 className="ab-form-title">
              {editingId !== null ? 'Edit address' : 'New address'}
            </h2>
            <button className="ab-form-close" onClick={closeForm} aria-label="Close">
              <i className="ti ti-x" />
            </button>
          </div>

          <form className="ab-form" onSubmit={handleFormSubmit} noValidate>

            {/* Label selector */}
            <div className="ab-field">
              <span className="ab-label">Address type</span>
              <div className="ab-label-row">
                {['Home', 'Work', 'Other'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`ab-type-btn ${form.label === type ? 'ab-type-btn--active' : ''}`}
                    onClick={() => setForm((prev) => ({ ...prev, label: type }))}
                  >
                    {type === 'Home' && <i className="ti ti-home" />}
                    {type === 'Work' && <i className="ti ti-briefcase" />}
                    {type === 'Other' && <i className="ti ti-map-pin" />}
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="ab-form-row">
              <div className="ab-field">
                <label className="ab-label" htmlFor="ab-name">Full name</label>
                <input
                  id="ab-name"
                  name="name"
                  type="text"
                  className="ab-input"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="ab-field">
                <label className="ab-label" htmlFor="ab-phone">Phone number</label>
                <input
                  id="ab-phone"
                  name="phone"
                  type="tel"
                  className="ab-input"
                  placeholder="+91 XXXXX XXXXX"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="ab-field">
              <label className="ab-label" htmlFor="ab-line1">Address line 1</label>
              <input
                id="ab-line1"
                name="line1"
                type="text"
                className="ab-input"
                placeholder="House / Flat no., Street"
                value={form.line1}
                onChange={handleChange}
                required
              />
            </div>

            <div className="ab-field">
              <label className="ab-label" htmlFor="ab-line2">Address line 2 (optional)</label>
              <input
                id="ab-line2"
                name="line2"
                type="text"
                className="ab-input"
                placeholder="Landmark, Area"
                value={form.line2}
                onChange={handleChange}
              />
            </div>

            <div className="ab-form-row ab-form-row--3">
              <div className="ab-field">
                <label className="ab-label" htmlFor="ab-city">City</label>
                <input
                  id="ab-city"
                  name="city"
                  type="text"
                  className="ab-input"
                  placeholder="Bengaluru"
                  value={form.city}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="ab-field">
                <label className="ab-label" htmlFor="ab-state">State</label>
                <input
                  id="ab-state"
                  name="state"
                  type="text"
                  className="ab-input"
                  placeholder="Karnataka"
                  value={form.state}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="ab-field">
                <label className="ab-label" htmlFor="ab-pincode">Pincode</label>
                <input
                  id="ab-pincode"
                  name="pincode"
                  type="text"
                  className="ab-input"
                  placeholder="560001"
                  value={form.pincode}
                  onChange={handleChange}
                  required
                  maxLength={6}
                />
              </div>
            </div>

            {formStatus === 'error' && (
              <p className="ab-msg ab-msg--error">⚠ Something went wrong. Please try again.</p>
            )}
            {formStatus === 'success' && (
              <p className="ab-msg ab-msg--success">✓ Address saved!</p>
            )}

            <div className="ab-form-actions">
              <button type="button" className="ab-btn ab-btn--ghost" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="ab-btn ab-btn--primary" disabled={formStatus === 'loading'}>
                {formStatus === 'loading' ? 'Saving…' : editingId !== null ? 'Save changes' : 'Add address'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Address list ─────────────────────────────────────── */}
      {addresses.length === 0 && !showForm && (
        <div className="ab-empty">
          <i className="ti ti-map-off" />
          <p>No saved addresses yet.</p>
          <button className="ab-btn ab-btn--primary" onClick={openAddForm}>
            Add your first address
          </button>
        </div>
      )}

      <div className="ab-list">
        {addresses.map((address) => (
          <div key={address.id} className={`ab-card ${address.isDefault ? 'ab-card--default' : ''}`}>

            <div className="ab-card-top">
              <div className="ab-card-tags">
                <span className={`ab-tag ${LABEL_COLORS[address.label] ?? 'ab-tag--gray'}`}>
                  {address.label === 'Home' && <i className="ti ti-home" />}
                  {address.label === 'Work' && <i className="ti ti-briefcase" />}
                  {address.label === 'Other' && <i className="ti ti-map-pin" />}
                  {address.label}
                </span>
                {address.isDefault && (
                  <span className="ab-tag ab-tag--default">Default</span>
                )}
              </div>

              <div className="ab-card-actions">
                <button className="ab-icon-btn" onClick={() => openEditForm(address)} title="Edit">
                  <i className="ti ti-pencil" />
                </button>
                <button
                  className="ab-icon-btn ab-icon-btn--danger"
                  onClick={() => setDeleteId(address.id)}
                  title="Delete"
                >
                  <i className="ti ti-trash" />
                </button>
              </div>
            </div>

            <div className="ab-card-name">{address.name}</div>
            <div className="ab-card-body">
              {address.line1}{address.line2 ? `, ${address.line2}` : ''}<br />
              {address.city}, {address.state} – {address.pincode}
            </div>
            <div className="ab-card-phone">
              <i className="ti ti-phone" /> {address.phone}
            </div>

            {!address.isDefault && (
              <button
                className="ab-set-default"
                onClick={() => handleSetDefault(address.id)}
              >
                Set as default
              </button>
            )}

            {/* Delete confirm */}
            {deleteId === address.id && (
              <div className="ab-delete-confirm">
                <span>Remove this address?</span>
                <div className="ab-delete-actions">
                  <button className="ab-btn ab-btn--ghost ab-btn--sm" onClick={() => setDeleteId(null)}>
                    Cancel
                  </button>
                  <button className="ab-btn ab-btn--danger ab-btn--sm" onClick={() => handleDelete(address.id)}>
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

    </div>
  );
}