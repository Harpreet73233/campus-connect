import { lazy, Suspense, useState } from 'react';
import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';
import { useAuth } from './AuthContext';
import Predict from './pages/Predict';

// These pages are downloaded only when the user visits them
const EventDetails = lazy(() => import('./pages/EventDetails'));
const CreateEvent = lazy(() => import('./pages/CreateEvent'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

export default function App() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const initials = user?.name
    ? user.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    : '';

  return (
    <ToastProvider>
      <div className='app-shell'>
        <aside className='sidebar'>
          <div className='sidebar-head'>
            <Link to='/' className='logo' onClick={() => setOpen(false)}>
              <span className='logo-mark' aria-hidden='true'>
                <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round'>
                  <polygon points='13 2 3 14 12 14 11 22 21 10 12 10 13 2' />
                </svg>
              </span>
              <span className='logo-text'>
                <strong>CampusConnect</strong>
                <span>Campus OS</span>
              </span>
            </Link>
            <button className='burger' aria-label='Menu' aria-expanded={open} onClick={() => setOpen(!open)}>
              <span />
              <span />
            </button>
          </div>

          <nav className={open ? 'sidebar-nav open' : 'sidebar-nav'} onClick={() => setOpen(false)}>
            <span className='nav-section-label'>Workspace</span>
            <div className='links'>
              <NavLink to='/' end className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                  <rect x='3' y='4' width='18' height='18' rx='2' />
                  <line x1='16' y1='2' x2='16' y2='6' />
                  <line x1='8' y1='2' x2='8' y2='6' />
                  <line x1='3' y1='10' x2='21' y2='10' />
                </svg>
                Events
              </NavLink>
              <NavLink to='/predict' className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                  <path d='M3 3v18h18' />
                  <path d='m19 9-5 5-4-4-3 3' />
                </svg>
                Placement Predictor
              </NavLink>
              {user && user.role === 'admin' && (
                <NavLink to='/create' className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                  <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                    <circle cx='12' cy='12' r='9' />
                    <path d='M12 8v8' />
                    <path d='M8 12h8' />
                  </svg>
                  Create Event
                </NavLink>
              )}
            </div>

            <div className='sidebar-footer'>
              {user ? (
                <>
                  <div className='user-card'>
                    <div className='user-avatar'>{initials}</div>
                    <div className='user-meta'>
                      <strong>{user.name}</strong>
                      <span>{user.role}</span>
                    </div>
                  </div>
                  <button className='btn ghost full' onClick={logout}>
                    Logout · {user.name.split(' ')[0]} ({user.role})
                  </button>
                </>
              ) : (
                <div className='auth-actions'>
                  <NavLink to='/login' className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                      <path d='M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4' />
                      <polyline points='10 17 15 12 10 7' />
                      <line x1='15' y1='12' x2='3' y2='12' />
                    </svg>
                    Login
                  </NavLink>
                  <Link className='btn y full' to='/register'>Join <span>→</span></Link>
                </div>
              )}
            </div>
          </nav>
        </aside>

        <div className='main-stage'>
          <Suspense fallback={<main className='wrap'><div className='sk' style={{ height: 240 }} /></main>}>
            <div className='page' key={loc.pathname}>
              <Routes>
                <Route path='/' element={<Home />} />
                <Route path='/events/:id' element={<EventDetails />} />
                <Route path='/create' element={<ProtectedRoute role='admin'><CreateEvent /></ProtectedRoute>} />
                <Route path='/events/:id/edit' element={<ProtectedRoute role='admin'><CreateEvent /></ProtectedRoute>} />
                <Route path='/login' element={<Login />} />
                <Route path='/register' element={<Register />} />
                <Route path='/predict' element={<Predict />} />
                <Route path='*' element={<main className='wrap'><div className='empty'><h2>Page not found</h2><Link className='btn y' to='/'>Back home <span>→</span></Link></div></main>} />
              </Routes>
            </div>
          </Suspense>
        </div>
      </div>
    </ToastProvider>
  );
}
