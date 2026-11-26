import { NavLink, Outlet } from 'react-router';

export default function Layout() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-badge">UIT S3T · LAB 04 HOMEWORK</span>
            <h1 className="brand-title">Multi-Route React 19 Full-Stack Suite</h1>
          </div>
          <nav className="main-nav" aria-label="Homework modules">
            <NavLink
              to="/gallery"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              HW1 · Photo Gallery
            </NavLink>
            <NavLink
              to="/swipe"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              HW2 · Swipe Deck
            </NavLink>
            <NavLink
              to="/appeal/dossier/himass"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              HW3 · Appeal Tribunal
            </NavLink>
          </nav>
        </div>
      </header>

      <main id="main-content" className="main-container">
        <Outlet />
      </main>

      <footer className="app-footer">
        <span>Dang Hoang Long · 24520995 · React 19 + React Router v7 + Express &amp; Mongoose 8</span>
        <span>&ldquo;Generate with AI. Verify with Engineering.&rdquo;</span>
      </footer>
    </div>
  );
}
