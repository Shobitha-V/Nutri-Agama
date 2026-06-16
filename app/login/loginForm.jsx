'use client';
import './loginForm.css';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';

// ─── Product carousel data ───────────────────────────────────────────────────
// Replace src values with your actual product image paths in /public/
const lgProducts = [
  { id: 1, name: 'Kashaya Powder', src: '/images/brand-image-1.png', tag: 'Popular' },
  { id: 2, name: 'Nuts & Seeds Mix', src: '/images/brand-image-2.png', tag: 'Best Seller' },
  { id: 3, name: 'Moringa Leaf Soup Mix', src: '/images/brand-image-3.png', tag: 'New' },
];

export default function LoginForm() {
  const router = useRouter();
  // ── Tab state: 'login' | 'signup' ──────────────────────────────────────────
  const [lgTab, setLgTab] = useState('login');

  // ── Login form fields ──────────────────────────────────────────────────────
  const [lgEmail, setLgEmail] = useState('');
  const [lgPassword, setLgPassword] = useState('');
  const [lgShowPassword, setLgShowPassword] = useState(false);
  const [lgRemember, setLgRemember] = useState(false);

  // ── Signup form fields ────────────────────────────────────────────────────
  const [lgSuName, setLgSuName] = useState('');
  const [lgSuEmail, setLgSuEmail] = useState('');
  const [lgSuPhone, setLgSuPhone] = useState('');
  const [lgSuPassword, setLgSuPassword] = useState('');
  const [lgSuConfirm, setLgSuConfirm] = useState('');
  const [lgSuShowPassword, setLgSuShowPassword] = useState(false);
  const [lgSuShowConfirm, setLgSuShowConfirm] = useState(false);
  const [lgSuAgree, setLgSuAgree] = useState(false);

  // ── UI state ───────────────────────────────────────────────────────────────
  const [lgStatus, setLgStatus] = useState('idle'); // idle | loading | success | error
  const [lgError, setLgError] = useState('');
  const [lgModalOpen, setLgModalOpen] = useState(false); // forgot password modal
  const [lgForgotEmail, setLgForgotEmail] = useState('');
  const [lgForgotStatus, setLgForgotStatus] = useState('idle');

  // ── Carousel state ────────────────────────────────────────────────────────
  const [lgSlide, setLgSlide] = useState(0);
  const carouselRef = useRef(null);
  const intervalRef = useRef(null);

  // Auto-advance carousel
  const lgNextSlide = useCallback(() => {
    setLgSlide((prev) => (prev + 1) % lgProducts.length);
  }, []);

  useEffect(() => {
    intervalRef.current = setInterval(lgNextSlide, 3500);
    return () => clearInterval(intervalRef.current);
  }, [lgNextSlide]);

  function lgGoSlide(idx) {
    clearInterval(intervalRef.current);
    setLgSlide(idx);
    intervalRef.current = setInterval(lgNextSlide, 3500);
  }

  // ── Handlers ─────────────────────────────────────────────────────────────
  async function lgHandleSubmit(e) {
    e.preventDefault();
    setLgStatus('loading');
    setLgError('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: lgEmail,
        password: lgPassword,
        options: {
          persistSession: lgRemember,
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes('email not confirmed')) {
          throw new Error('Please verify your email first — check your inbox for the confirmation link.');
        }
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          // Check if the email exists by attempting a dummy signup
          const { data: signUpData } = await supabase.auth.signUp({
            email: lgEmail,
            password: 'dummy-check-password-123',
          });

          // If user is new (no identities), email doesn't exist
          if (signUpData?.user?.identities?.length === 0) {
            throw new Error("Looks like you don't have an account yet. Please sign up first!");
          }

          throw new Error('Incorrect password. Please try again or use "Forgot password?" to reset it.');
        }
        throw new Error(error.message || 'Login failed. Please try again.');
      }

      setLgStatus('success');
      router.push('/');
    } catch (err) {
      setLgStatus('error');
      setLgError(err.message || 'Login failed. Please try again.');
    }
  }

  async function lgHandleSignup(e) {
    e.preventDefault();
    if (lgSuPassword !== lgSuConfirm) {
      setLgError('Passwords do not match.');
      setLgStatus('error');
      return;
    }
    setLgStatus('loading');
    setLgError('');

    try {
      const { error } = await supabase.auth.signUp({
        email: lgSuEmail,
        password: lgSuPassword,
        options: {
          data: {
            full_name: lgSuName,
            phone: lgSuPhone,
          },
        },
      });

      if (error) throw error;
      setLgStatus('success');

      // Try to auto-login immediately after signup
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: lgSuEmail,
        password: lgSuPassword,
      });

      if (!signInError) {
        // Email confirmation is off — log them in directly
        router.push('/');
      } else {
        // Email confirmation is on — ask them to verify first
        setTimeout(() => {
          setLgTab('login');
          setLgStatus('idle');
          setLgError('');
          setLgEmail(lgSuEmail);
        }, 2500);
      }
    } catch (err) {
      setLgStatus('error');
      setLgError(err.message || 'Signup failed. Please try again.');
    }
  }

  async function lgHandleForgot(e) {
    e.preventDefault();
    setLgForgotStatus('loading');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(lgForgotEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setLgForgotStatus('success');
    } catch {
      setLgForgotStatus('error');
    }
  }

  function lgHandleSocial(provider) {
    // TODO: replace with supabase.auth.signInWithOAuth({ provider })
    alert(`Social login with ${provider} — wire up Supabase OAuth here.`);
  }

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Forgot Password Modal ─────────────────────────────────────── */}
      {lgModalOpen && (
        <div className="lg-modal-backdrop" onClick={() => setLgModalOpen(false)}>
          <div className="lg-modal" onClick={(e) => e.stopPropagation()}>
            <button className="lg-modal-close" onClick={() => setLgModalOpen(false)} aria-label="Close">
              ✕
            </button>
            <h3 className="lg-modal-title">Reset your password</h3>
            <p className="lg-modal-sub">
              Enter your email and we'll send you a reset link.
            </p>
            {lgForgotStatus === 'success' ? (
              <p className="lg-msg lg-msg--success">
                ✓ Check your inbox — reset link sent!
              </p>
            ) : (
              <form onSubmit={lgHandleForgot} className="lg-modal-form">
                <input
                  type="email"
                  className="lg-input"
                  placeholder="your@email.com"
                  value={lgForgotEmail}
                  onChange={(e) => setLgForgotEmail(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="lg-btn lg-btn--primary"
                  disabled={lgForgotStatus === 'loading'}
                >
                  {lgForgotStatus === 'loading' ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ── Main layout: left panel + right form ─────────────────────── */}
      <div className="lg-wrap">

        {/* LEFT: product carousel / brand panel */}
        <aside className="lg-panel">
          <div className="lg-panel-brand">
            <span className="lg-brand-logo">🥗</span>
            <span className="lg-brand-name">Nuti-Agma</span>
          </div>
          <p className="lg-panel-tagline">
            Eat well. Live better.<br />Plans built around <em>you</em>.
          </p>

          {/* Carousel */}
          <div className="lg-carousel" ref={carouselRef}>
            <div
              className="lg-carousel-track"
              style={{ transform: `translateX(-${lgSlide * 100}%)` }}
            >
              {lgProducts.map((p) => (
                <div key={p.id} className="lg-carousel-slide">
                  <div className="lg-carousel-img-wrap">
                    {/* Replace with <Image> from next/image for production */}
                    <img src={p.src} alt={p.name} className="lg-carousel-img" />
                    <span className="lg-carousel-tag">{p.tag}</span>
                  </div>
                  <p className="lg-carousel-name">{p.name}</p>
                </div>
              ))}
            </div>

            {/* Dots */}
            <div className="lg-carousel-dots">
              {lgProducts.map((_, i) => (
                <button
                  key={i}
                  className={`lg-dot ${i === lgSlide ? 'lg-dot--active' : ''}`}
                  onClick={() => lgGoSlide(i)}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <p className="lg-panel-foot">
            Trusted by 50,000+ families across India
          </p>
        </aside>

        {/* RIGHT: form area */}
        <section className="lg-form-area">

          {/* Tabs */}
          <div className="lg-tabs">
            <button
              className={`lg-tab ${lgTab === 'login' ? 'lg-tab--active' : ''}`}
              onClick={() => { setLgTab('login'); setLgStatus('idle'); setLgError(''); }}
            >
              Log in
            </button>
            <button
              className={`lg-tab ${lgTab === 'signup' ? 'lg-tab--active' : ''}`}
              onClick={() => { setLgTab('signup'); setLgStatus('idle'); setLgError(''); }}
            >
              Sign up
            </button>
          </div>

          {/* ── LOGIN FORM ─────────────────────────────────────────────── */}
          {lgTab === 'login' && (
            <form className="lg-form" onSubmit={lgHandleSubmit} noValidate>
              <h2 className="lg-form-title">Welcome back</h2>
              <p className="lg-form-sub">Sign in to continue your healthy journey.</p>

              <div className="lg-field">
                <label className="lg-label" htmlFor="lg-email">Email address</label>
                <input
                  id="lg-email"
                  type="email"
                  className="lg-input"
                  placeholder="you@example.com"
                  value={lgEmail}
                  onChange={(e) => setLgEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="lg-field">
                <div className="lg-label-row">
                  <label className="lg-label" htmlFor="lg-password">Password</label>
                  <button
                    type="button"
                    className="lg-link"
                    onClick={() => setLgModalOpen(true)}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="lg-input-wrap">
                  <input
                    id="lg-password"
                    type={lgShowPassword ? 'text' : 'password'}
                    className="lg-input lg-input--icon-r"
                    placeholder="••••••••"
                    value={lgPassword}
                    onChange={(e) => setLgPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="lg-eye-btn"
                    onClick={() => setLgShowPassword((v) => !v)}
                    aria-label={lgShowPassword ? 'Hide password' : 'Show password'}
                  >
                    {lgShowPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <label className="lg-checkbox-row">
                <input
                  type="checkbox"
                  className="lg-checkbox"
                  checked={lgRemember}
                  onChange={(e) => setLgRemember(e.target.checked)}
                />
                <span className="lg-checkbox-label">Remember me for 30 days</span>
              </label>

              {lgStatus === 'error' && lgError && (
                <p className="lg-msg lg-msg--error">⚠ {lgError}</p>
              )}
              {lgStatus === 'success' && (
                <p className="lg-msg lg-msg--success">✓ Logged in successfully!</p>
              )}

              <button
                type="submit"
                className="lg-btn lg-btn--primary"
                disabled={lgStatus === 'loading'}
              >
                {lgStatus === 'loading' ? 'Signing in…' : 'Sign in'}
              </button>

              <div className="lg-divider"><span>or continue with</span></div>

              <div className="lg-social-row">
                <button type="button" className="lg-social-btn" onClick={() => lgHandleSocial('google')}>
                  <span>G</span> Google
                </button>
                <button type="button" className="lg-social-btn" onClick={() => lgHandleSocial('facebook')}>
                  <span>f</span> Facebook
                </button>
              </div>

              <p className="lg-switch-text">
                Don&apos;t have an account?{' '}
                <button type="button" className="lg-link" onClick={() => { setLgTab('signup'); setLgStatus('idle'); setLgError(''); }}>
                  Sign up free
                </button>
              </p>
            </form>
          )}

          {/* ── SIGNUP FORM ────────────────────────────────────────────── */}
          {lgTab === 'signup' && (
            <form className="lg-form" onSubmit={lgHandleSignup} noValidate>
              <h2 className="lg-form-title">Create your account</h2>
              <p className="lg-form-sub">Join 50,000+ people eating better every day.</p>

              <div className="lg-form-row">
                <div className="lg-field">
                  <label className="lg-label" htmlFor="lg-su-name">Full name</label>
                  <input
                    id="lg-su-name"
                    type="text"
                    className="lg-input"
                    placeholder="Your full name"
                    value={lgSuName}
                    onChange={(e) => setLgSuName(e.target.value)}
                    required
                    autoComplete="name"
                  />
                </div>
                <div className="lg-field">
                  <label className="lg-label" htmlFor="lg-su-phone">Phone number</label>
                  <input
                    id="lg-su-phone"
                    type="text"
                    inputMode="tel"
                    className="lg-input"
                    placeholder="+91 XXXXX XXXXX"
                    value={lgSuPhone}
                    onChange={(e) => setLgSuPhone(e.target.value)}
                    autoComplete="tel"
                  />
                </div>
              </div>

              <div className="lg-field">
                <label className="lg-label" htmlFor="lg-su-email">Email address</label>
                <input
                  id="lg-su-email"
                  type="email"
                  className="lg-input"
                  placeholder="you@example.com"
                  value={lgSuEmail}
                  onChange={(e) => setLgSuEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="lg-form-row">
                <div className="lg-field">
                  <label className="lg-label" htmlFor="lg-su-pw">Password</label>
                  <div className="lg-input-wrap">
                    <input
                      id="lg-su-pw"
                      type={lgSuShowPassword ? 'text' : 'password'}
                      className="lg-input lg-input--icon-r"
                      placeholder="Min 8 characters"
                      value={lgSuPassword}
                      onChange={(e) => setLgSuPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="lg-eye-btn"
                      onClick={() => setLgSuShowPassword((v) => !v)}
                      aria-label={lgSuShowPassword ? 'Hide password' : 'Show password'}
                    >
                      {lgSuShowPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>
                <div className="lg-field">
                  <label className="lg-label" htmlFor="lg-su-confirm">Confirm password</label>
                  <div className="lg-input-wrap">
                    <input
                      id="lg-su-confirm"
                      type={lgSuShowConfirm ? 'text' : 'password'}
                      className="lg-input lg-input--icon-r"
                      placeholder="Re-enter password"
                      value={lgSuConfirm}
                      onChange={(e) => setLgSuConfirm(e.target.value)}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="lg-eye-btn"
                      onClick={() => setLgSuShowConfirm((v) => !v)}
                      aria-label={lgSuShowConfirm ? 'Hide password' : 'Show password'}
                    >
                      {lgSuShowConfirm ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>
              </div>

              <label className="lg-checkbox-row">
                <input
                  type="checkbox"
                  className="lg-checkbox"
                  checked={lgSuAgree}
                  onChange={(e) => setLgSuAgree(e.target.checked)}
                  required
                />
                <span className="lg-checkbox-label">
                  I agree to the{' '}
                  <a href="/terms" className="lg-link">Terms of Service</a>{' '}
                  and{' '}
                  <a href="/privacy" className="lg-link">Privacy Policy</a>
                </span>
              </label>

              {lgStatus === 'error' && lgError && (
                <p className="lg-msg lg-msg--error">⚠ {lgError}</p>
              )}
              {lgStatus === 'success' && (
                <p className="lg-msg lg-msg--success">✓ Account created! Check your email to verify.</p>
              )}

              <button
                type="submit"
                className="lg-btn lg-btn--primary"
                disabled={lgStatus === 'loading' || !lgSuAgree}
              >
                {lgStatus === 'loading' ? 'Creating account…' : 'Create account'}
              </button>

              <div className="lg-divider"><span>or sign up with</span></div>

              <div className="lg-social-row">
                <button type="button" className="lg-social-btn" onClick={() => lgHandleSocial('google')}>
                  <span>G</span> Google
                </button>
                <button type="button" className="lg-social-btn" onClick={() => lgHandleSocial('facebook')}>
                  <span>f</span> Facebook
                </button>
              </div>

              <p className="lg-switch-text">
                Already have an account?{' '}
                <button type="button" className="lg-link" onClick={() => { setLgTab('login'); setLgStatus('idle'); setLgError(''); }}>
                  Log in
                </button>
              </p>
            </form>
          )}

        </section>
      </div>
    </>
  );
}