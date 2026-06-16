'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import './AccountPanel.css';

export default function AccountPanel() {
  const [panelOpen, setPanelOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function loadUser(session) {
      if (session?.user) {
        setIsLoggedIn(true);
        setUserEmail(session.user.email);

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', session.user.id)
          .single();

        setUserName(profile?.full_name || '');
      } else {
        setIsLoggedIn(false);
        setUserName('');
        setUserEmail('');
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      loadUser(session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUser(session);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  function getInitials(name) {
    if (!name) return '?';
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  function openPanel() {
    setPanelOpen(true);
  }

  function closePanel() {
    setPanelOpen(false);
  }

  function handleProtectedNav(path) {
  if (!isLoggedIn) {
    router.push('/login');
  } else {
    router.push(path);
  }
  closePanel();
}

    function handleLogin() {
    router.push('/login');
    }

  async function handleLogout() {
    await supabase.auth.signOut();
    closePanel();
    router.push('/');
  }

  return (
    <>
      {/* Profile icon trigger — drop this anywhere in your navbar */}
      <div
        className={`iconBtn profileBtn ${isLoggedIn ? 'loggedIn' : ''}`}
        title="My Account"
        onClick={openPanel}
      >
        {isLoggedIn ? <span>{getInitials(userName)}</span> : <i className="ti ti-user-circle" />}
      </div>

      {/* Overlay */}
      <div
        className={`overlay ${panelOpen ? 'show' : ''}`}
        onClick={closePanel}
      />

      {/* Account Panel */}
      <div className={`panelWrap ${panelOpen ? 'open' : ''}`}>
        <div className="panel">
          <div className="panelTopbar">
            <span className="panelTopbarTitle">My account</span>
            <button className="closeBtn" onClick={closePanel}>
              <i className="ti ti-x" />
            </button>
          </div>

          {!isLoggedIn ? (
            <div className="identityStrip">
              <div className="identityRow">
                <div className="guestAvatar">
                  <i className="ti ti-user" />
                </div>
                <div>
                  <div className="identityName">Hello, Guest!</div>
                  <div className="identitySub">
                    Sign in to track orders &amp; more
                  </div>
                </div>
              </div>
              <div className="authRow">
                <button className="btnLogin" onClick={handleLogin}>
                  Login
                </button>
                <button className="btnSignup" onClick={() => router.push('/login')}>Sign up</button>
              </div>
            </div>
          ) : (
            <div className="identityStrip">
              <div className="identityRow">
                <div className="userAvatar">{getInitials(userName)}</div>
                <div>
                  <div className="identityName">{userName || 'User'}</div>
                  <div className="identitySub">{userEmail}</div>
                </div>
              </div>
            </div>
          )}

          <div className="navGroups">
            {isLoggedIn && (
              <>
                <div className="groupLabel">Orders</div>

                <Link
                  href="/account"
                  className="navItem"
                  onClick={closePanel}
                >
                  <div className="navIcon niRed">
                    <i className="ti ti-user" />
                  </div>
                  <div className="navText">
                    <div className="navLabel">My account</div>
                    <div className="navSub">Profile &amp; preferences</div>
                  </div>
                  <i className="ti ti-chevron-right navChevron" />
                </Link>
              </>
            )}

            <button className="navItem" onClick={() => handleProtectedNav('/orders')}>
              <div className="navIcon niAmber">
                <i className="ti ti-receipt" />
              </div>
              <div className="navText">
                <div className="navLabel">Orders &amp; returns</div>
                <div className="navSub">Track, reorder, return</div>
              </div>
              <i className="ti ti-chevron-right navChevron" />
            </button>

            <button className="navItem" onClick={() => handleProtectedNav('/wishlist')}>
              <div className="navIcon niRed">
                <i className="ti ti-heart" />
              </div>
              <div className="navText">
                <div className="navLabel">My wishlist</div>
                <div className="navSub">Saved items</div>
              </div>
              <i className="ti ti-chevron-right navChevron" />
            </button>

            {isLoggedIn && (
              <>
                <div className="divider" style={{ margin: '6px 0' }} />
                <div className="groupLabel">Account</div>

                <Link
                  href="/address"
                  className="navItem"
                  onClick={closePanel}
                >
                  <div className="navIcon niBlue">
                    <i className="ti ti-map-pin" />
                  </div>
                  <div className="navText">
                    <div className="navLabel">Address book</div>
                    <div className="navSub">Saved delivery locations</div>
                  </div>
                  <i className="ti ti-chevron-right navChevron" />
                </Link>

                <Link
                  href="/profile"
                  className="navItem"
                  onClick={closePanel}
                >
                  <div className="navIcon niGreen">
                    <i className="ti ti-settings" />
                  </div>
                  <div className="navText">
                    <div className="navLabel">My profile</div>
                    <div className="navSub">Edit personal details</div>
                  </div>
                  <i className="ti ti-chevron-right navChevron" />
                </Link>
              </>
            )}

            <Link href="/contact" className="navItem" onClick={closePanel}>
              <div className="navIcon niGray">
                <i className="ti ti-headset" />
              </div>
              <div className="navText">
                <div className="navLabel">Contact us</div>
                <div className="navSub">Help &amp; support</div>
              </div>
              <i className="ti ti-chevron-right navChevron" />
            </Link>
          </div>

          {isLoggedIn && (
            <>
              <div className="divider" />
              <div className="logoutRow" onClick={handleLogout}>
                <div className="navIcon niGray">
                  <i className="ti ti-logout" />
                </div>
                <span className="logoutLabel">Logout</span>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}