import React from "react";
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function SidebarLink({ href, children, active = false }) {
  return (
    <a className={`sidebar-link${active ? ' is-active' : ''}`} href={href} aria-current={active ? 'page' : undefined}>
      <span className="sidebar-link-mark" aria-hidden="true" />{children}
    </a>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError('');
    try {
      const response = await fetch('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Logout failed. Please try again.');
      }
      navigate('/login', { replace: true });
    } catch (error) {
      setLogoutError(error instanceof TypeError
        ? 'Unable to connect to the server. Please try again.'
        : error.message);
    } finally {
      setIsLoggingOut(false);
    }
  }

  useEffect(() => {
    let isCurrent = true;

    async function loadCurrentUser() {
      let isRedirecting = false;
      try {
        const response = await fetch('http://localhost:3000/api/auth/me', {
          method: 'GET',
          credentials: 'include',
        });
        const data = await response.json().catch(() => ({}));

        if (response.status === 401 || response.status === 403) {
          isRedirecting = true;
          navigate('/login', { replace: true });
          return;
        }
        if (!response.ok) {
          throw new Error(data.message || 'Unable to load your account.');
        }
        if (!data.user) {
          throw new Error('The server did not return user information.');
        }

        if (isCurrent) setUser(data.user);
      } catch (error) {
        if (isCurrent) setLoadError(error instanceof TypeError
          ? 'Unable to connect to the server. Please try again.'
          : error.message);
      } finally {
        if (isCurrent && !isRedirecting) setIsLoading(false);
      }
    }

    loadCurrentUser();
    return () => { isCurrent = false; };
  }, [navigate]);

  if (isLoading) {
    return <main className="dashboard-main"><div className="dashboard-content" role="status" aria-live="polite">Loading your dashboard…</div></main>;
  }

  if (loadError) {
    return <main className="dashboard-main"><div className="dashboard-content"><p className="dashboard-notice" role="alert">{loadError}</p></div></main>;
  }

  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link className="wordmark" to="/dashboard" aria-label="Commonplace dashboard">
          <span className="wordmark-mark" aria-hidden="true">c.</span>
          <span>commonplace</span>
        </Link>
        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <SidebarLink href="#overview" active>Overview</SidebarLink>
          <SidebarLink href="#projects">Projects</SidebarLink>
          <SidebarLink href="#notes">Notes</SidebarLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-section-label">YOUR ACCOUNT</div>
          <a className="sidebar-profile" href="#account">
            <span className="avatar avatar-small">{initials}</span>
            <span><strong>{user.name}</strong><small>Personal workspace</small></span>
          </a>
          <button className="sidebar-signout" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? 'Signing out…' : 'Sign out'} <span aria-hidden="true">↗</span>
          </button>
        </div>
      </aside>

      <main className="dashboard-main" id="overview">
        <header className="dashboard-topbar">
          <p>PERSONAL WORKSPACE <span>/</span> OVERVIEW</p>
          <button className="topbar-user" type="button" onClick={() => document.getElementById('account')?.scrollIntoView({ behavior: 'smooth' })}>
            <span className="avatar avatar-small">{initials}</span><span>{user.name}</span>
          </button>
        </header>

        <div className="dashboard-content">
          <section className="welcome-block">
            <p className="eyebrow">MONDAY, OCTOBER 14</p>
            <h1>Welcome back, {user.name}<span>.</span></h1>
            <p>Your space is ready when you are.</p>
          </section>

          <section className="dashboard-section" id="projects">
            <div className="section-heading">
              <div><p className="eyebrow">YOUR SPACE</p><h2>A little room to think.</h2></div>
              <span className="section-count">01 — 03</span>
            </div>
            <div className="workspace-list">
              <a className="workspace-row" href="#projects">
                <span className="workspace-number">01</span>
                <span className="workspace-main"><strong>Projects</strong><small>Keep your current work moving.</small></span>
                <span className="workspace-meta">A place for the work in progress</span>
                <span className="row-arrow" aria-hidden="true">↗</span>
              </a>
              <a className="workspace-row" id="notes" href="#notes">
                <span className="workspace-number">02</span>
                <span className="workspace-main"><strong>Notes</strong><small>Save a thought before it passes.</small></span>
                <span className="workspace-meta">An open page for your ideas</span>
                <span className="row-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </section>

          <section className="account-section" id="account">
            <div className="account-heading">
              <div><p className="eyebrow">ACCOUNT</p><h2>Your details</h2></div>
              <button className="text-button" type="button" onClick={() => setNotice('Profile editing will be available in a future update.')}>Edit profile <span aria-hidden="true">↗</span></button>
            </div>
            <div className="account-card">
              <div className="account-person">
                <span className="avatar avatar-large">{initials}</span>
                <div><h3>{user.name}</h3><p>Member since October 2024</p></div>
              </div>
              <dl className="account-details">
                <div><dt>FULL NAME</dt><dd>{user.name}</dd></div>
                <div><dt>EMAIL ADDRESS</dt><dd>{user.email}</dd></div>
                <div><dt>WORKSPACE</dt><dd>Personal</dd></div>
              </dl>
            </div>
          </section>
          {logoutError && <p className="dashboard-notice" role="alert">{logoutError}</p>}
          {notice && <p className="dashboard-notice" role="status">{notice}</p>}
          <footer className="dashboard-footer"><span>COMMONPLACE © 2024</span><span>A quieter space for your work.</span></footer>
        </div>
      </main>
    </div>
  );
}
