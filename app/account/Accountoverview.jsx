'use client';
import Link from 'next/link';

// ─── Account menu items ─────────────────────────────────────────────────────
const acItems = [
  {
    href: '/orders',
    title: 'My Orders & Return',
    desc: 'Track, return or buy things again',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
        <path d="M2.5 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6" />
      </svg>
    ),
  },
  {
    href: '/wishlist',
    title: 'My Wishlist',
    desc: 'View and manage your saved items',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20.5s-7.5-4.6-9.5-9.2C1.3 8.4 2.8 5.5 5.8 5c2-.3 3.7.8 4.7 2.3a.6.6 0 0 0 1 0C12.5 5.8 14.2 4.7 16.2 5c3 .5 4.5 3.4 3.3 6.3-2 4.6-9.5 9.2-9.5 9.2z" />
      </svg>
    ),
  },
  {
    href: '/address',
    title: 'Address Book',
    desc: 'Manage your delivery addresses',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="14" height="20" rx="2" />
        <path d="M9 7h5M9 11h5M9 15h3" />
        <circle cx="20" cy="12" r="0.6" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    href: '/profile',
    title: 'My Profile',
    desc: 'Edit your personal information',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" />
      </svg>
    ),
  },
  {
    href: '/contact',
    title: 'Contact Us',
    desc: 'Get in touch with our support team',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 5.5c0 8.3 6.7 15 15 15l1.5-3-4.5-2-1.5 1.5c-1.8-.9-3.6-2.7-4.5-4.5L11 11l-2-4.5-3 1.5z" />
      </svg>
    ),
  },
];

export default function AccountOverview() {
  return (
    <div className="ac-page">
      <h1 className="ac-title">My Account</h1>

      <div className="ac-grid">
        {acItems.map((item) => (
          <Link key={item.href} href={item.href} className="ac-card">
            <span className="ac-icon">{item.icon}</span>
            <span className="ac-text">
              <span className="ac-card-title">{item.title}</span>
              <span className="ac-card-desc">{item.desc}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}