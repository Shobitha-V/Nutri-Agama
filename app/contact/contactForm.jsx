'use client';
import './contactForm.css'
import { useState } from 'react';

const initialState = {
  name: '',
  email: '',
  subject: '',
  orderId: '',
  message: '',
};

export default function ContactForm() {
  const [form, setForm] = useState(initialState);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('loading');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error('Request failed');

      setStatus('success');
      setForm(initialState);
    } catch (err) {
      setStatus('error');
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="formRow">
        <div className="inputGroup">
          <label className="inputLabel" htmlFor="name">
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            className="input"
            placeholder=" Your full name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="inputGroup">
          <label className="inputLabel" htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="input"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="formRow">
        <div className="inputGroup">
          <label className="inputLabel" htmlFor="subject">
            Subject
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            className="input"
            placeholder="What's this about?"
            value={form.subject}
            onChange={handleChange}
            required
          />
        </div>

        <div className="inputGroup">
          <label className="inputLabel" htmlFor="orderId">
            Order ID (optional)
          </label>
          <input
            id="orderId"
            name="orderId"
            type="text"
            className="input"
            placeholder="e.g. #ORD-20480"
            value={form.orderId}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="inputGroup">
        <label className="inputLabel" htmlFor="message">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          className="textarea"
          placeholder="Describe your issue in detail..."
          value={form.message}
          onChange={handleChange}
          required
        />
      </div>

      <button type="submit" className="submitBtn" disabled={status === 'loading'}>
        {status === 'loading' ? 'Sending...' : 'Send message'}
      </button>

      {status === 'success' && (
        <p className="statusMsgSuccess">
          <i className="ti ti-circle-check" /> Message sent! We&apos;ll get
          back to you shortly.
        </p>
      )}
      {status === 'error' && (
        <p className="statusMsgError">
          <i className="ti ti-alert-circle" /> Something went wrong. Please
          try again.
        </p>
      )}
    </form>
  );
}