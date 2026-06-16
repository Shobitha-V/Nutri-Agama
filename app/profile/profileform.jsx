'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';

function getInitials(firstName, lastName) {
  return `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase();
}

export default function ProfileForm() {
  // ── Personal info state ─────────────────────────────────────────────
  // ── Personal info state ─────────────────────────────────────────────
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [originalData, setOriginalData] = useState({});
  const [infoStatus, setInfoStatus] = useState('idle'); // idle | loading | success | error
  const [infoError, setInfoError] = useState('');
  const [infoEditing, setInfoEditing] = useState(false);

  // ── Password state ──────────────────────────────────────────────────
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwStatus, setPwStatus] = useState('idle');
  const [pwError, setPwError] = useState('');

  // ── Load real user data from Supabase ───────────────────────────────
  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      setEmail(session.user.email);

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('id', session.user.id)
        .single();

      if (profile) {
        const parts = (profile.full_name || '').split(' ');
        const first = parts[0] || '';
        const last = parts.slice(1).join(' ') || '';
        setFirstName(first);
        setLastName(last);
        setPhone(profile.phone || '');
        setOriginalData({ firstName: first, lastName: last, phone: profile.phone || '' });
      }
    }
    loadProfile();
  }, []);

  // ── Handlers ────────────────────────────────────────────────────────
  async function handleInfoSave(e) {
    e.preventDefault();
    setInfoStatus('loading');
    setInfoError('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) throw new Error('Not logged in.');

      const { error } = await supabase
        .from('profiles')
        .update({ full_name: `${firstName} ${lastName}`.trim(), phone })
        .eq('id', session.user.id);

      if (error) throw error;

      setOriginalData({ firstName, lastName, phone });
      setInfoStatus('success');
      setInfoEditing(false);
      setTimeout(() => setInfoStatus('idle'), 3000);
    } catch (err) {
      setInfoStatus('error');
      setInfoError(err.message || 'Failed to update. Please try again.');
    }
  }

  function handleInfoCancel() {
    setFirstName(originalData.firstName || '');
    setLastName(originalData.lastName || '');
    setPhone(originalData.phone || '');
    setInfoEditing(false);
    setInfoStatus('idle');
    setInfoError('');
  }

  async function handlePasswordSave(e) {
    e.preventDefault();
    setPwError('');

    if (newPw !== confirmPw) {
      setPwError('New passwords do not match.');
      setPwStatus('error');
      return;
    }
    if (newPw.length < 8) {
      setPwError('Password must be at least 8 characters.');
      setPwStatus('error');
      return;
    }

    setPwStatus('loading');
    try {
      // Step 1 — verify current password by re-signing in
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: currentPw,
      });

      if (signInError) {
        setPwStatus('error');
        setPwError('Current password is incorrect.');
        return;
      }

      // Step 2 — set the new password
      const { error: updateError } = await supabase.auth.updateUser({ password: newPw });
      if (updateError) throw updateError;

      setPwStatus('success');
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      setTimeout(() => setPwStatus('idle'), 3000);
    } catch (err) {
      setPwStatus('error');
      setPwError(err.message || 'Failed to update password.');
    }
  }

  const initials = getInitials(firstName, lastName);

  return (
    <div className="pf-shell">

      {/* ── Page header ───────────────────────────────────────────── */}
      <div className="pf-header">
        <div className="pf-avatar">{initials}</div>
        <div className="pf-header-text">
          <h1 className="pf-header-name">{firstName} {lastName}</h1>
          <p className="pf-header-email">{email}</p>
        </div>
      </div>

      {/* ── Personal info card ────────────────────────────────────── */}
      <div className="pf-card">
        <div className="pf-card-header">
          <div>
            <h2 className="pf-card-title">Personal information</h2>
            <p className="pf-card-sub">Update your name, email and phone number.</p>
          </div>
          {!infoEditing && (
            <button className="pf-btn-edit" onClick={() => setInfoEditing(true)}>
              <i className="ti ti-pencil" /> Edit
            </button>
          )}
        </div>

        {!infoEditing ? (
          // ── View mode ──────────────────────────────────────────────
          <div className="pf-info-grid">
            <div className="pf-info-item">
              <span className="pf-info-label">First name</span>
              <span className="pf-info-value">{firstName}</span>
            </div>
            <div className="pf-info-item">
              <span className="pf-info-label">Last name</span>
              <span className="pf-info-value">{lastName}</span>
            </div>
            <div className="pf-info-item pf-info-item--full">
              <span className="pf-info-label">Email address</span>
              <span className="pf-info-value">{email}</span>
            </div>
            <div className="pf-info-item pf-info-item--full">
              <span className="pf-info-label">Phone number</span>
              <span className="pf-info-value">{phone}</span>
            </div>
          </div>
        ) : (
          // ── Edit mode ──────────────────────────────────────────────
          <form className="pf-form" onSubmit={handleInfoSave} noValidate>
            <div className="pf-form-row">
              <div className="pf-field">
                <label className="pf-label" htmlFor="pf-first">First name</label>
                <input
                  id="pf-first"
                  type="text"
                  className="pf-input"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="pf-field">
                <label className="pf-label" htmlFor="pf-last">Last name</label>
                <input
                  id="pf-last"
                  type="text"
                  className="pf-input"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="pf-field">
              <label className="pf-label" htmlFor="pf-email">Email address</label>
              <input
                id="pf-email"
                type="email"
                className="pf-input pf-input--disabled"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled
              />
              <span className="pf-hint">Email cannot be changed here. Contact support.</span>
            </div>

            <div className="pf-field">
              <label className="pf-label" htmlFor="pf-phone">Phone number</label>
              <input
                id="pf-phone"
                type="tel"
                className="pf-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            {infoStatus === 'error' && infoError && (
              <p className="pf-msg pf-msg--error">⚠ {infoError}</p>
            )}
            {infoStatus === 'success' && (
              <p className="pf-msg pf-msg--success">✓ Profile updated successfully!</p>
            )}

            <div className="pf-btn-row">
              <button type="button" className="pf-btn pf-btn--ghost" onClick={handleInfoCancel}>
                Cancel
              </button>
              <button type="submit" className="pf-btn pf-btn--primary" disabled={infoStatus === 'loading'}>
                {infoStatus === 'loading' ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* ── Password card ─────────────────────────────────────────── */}
      <div className="pf-card">
        <div className="pf-card-header">
          <div>
            <h2 className="pf-card-title">Change password</h2>
            <p className="pf-card-sub">Choose a strong password of at least 8 characters.</p>
          </div>
        </div>

        <form className="pf-form" onSubmit={handlePasswordSave} noValidate>
          <div className="pf-field">
            <label className="pf-label" htmlFor="pf-cur-pw">Current password</label>
            <div className="pf-input-wrap">
              <input
                id="pf-cur-pw"
                type={showCurrentPw ? 'text' : 'password'}
                className="pf-input pf-input--icon-r"
                placeholder="Enter your current password..."
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="pf-eye-btn"
                onClick={() => setShowCurrentPw((v) => !v)}
                aria-label={showCurrentPw ? 'Hide' : 'Show'}
              >
                {showCurrentPw ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div className="pf-form-row">
            <div className="pf-field">
              <label className="pf-label" htmlFor="pf-new-pw">New password</label>
              <div className="pf-input-wrap">
                <input
                  id="pf-new-pw"
                  type={showNewPw ? 'text' : 'password'}
                  className="pf-input pf-input--icon-r"
                  placeholder="Min 8 characters"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="pf-eye-btn"
                  onClick={() => setShowNewPw((v) => !v)}
                  aria-label={showNewPw ? 'Hide' : 'Show'}
                >
                  {showNewPw ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="pf-field">
              <label className="pf-label" htmlFor="pf-confirm-pw">Confirm new password</label>
              <div className="pf-input-wrap">
                <input
                  id="pf-confirm-pw"
                  type={showConfirmPw ? 'text' : 'password'}
                  className="pf-input pf-input--icon-r"
                  placeholder="Re-enter password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="pf-eye-btn"
                  onClick={() => setShowConfirmPw((v) => !v)}
                  aria-label={showConfirmPw ? 'Hide' : 'Show'}
                >
                  {showConfirmPw ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
          </div>

          {pwStatus === 'error' && pwError && (
            <p className="pf-msg pf-msg--error">⚠ {pwError}</p>
          )}
          {pwStatus === 'success' && (
            <p className="pf-msg pf-msg--success">✓ Password updated successfully!</p>
          )}

          <div className="pf-btn-row">
            <button
              type="submit"
              className="pf-btn pf-btn--primary"
              disabled={pwStatus === 'loading'}
            >
              {pwStatus === 'loading' ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}