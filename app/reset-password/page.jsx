'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (password !== confirm) {
      setError('Passwords do not match.');
      setStatus('error');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      setStatus('error');
      return;
    }

    setStatus('loading');
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setStatus('success');
      setTimeout(() => router.push('/'), 2000);
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
      setStatus('error');
    }
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Set new password</h1>
        <p style={{ marginBottom: '1.5rem', color: '#666' }}>Enter a new password for your account.</p>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input
            type="password"
            className="pf-input"
            placeholder="New password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            type="password"
            className="pf-input"
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />

          {status === 'error' && <p style={{ color: 'red' }}>⚠ {error}</p>}
          {status === 'success' && <p style={{ color: 'green' }}>✓ Password updated! Redirecting…</p>}

          <button
            type="submit"
            className="pf-btn pf-btn--primary"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </div>
    </main>
  );
}