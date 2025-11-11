import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Main Layout Component
 * Provides navigation and consistent page structure
 */
export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-gray-200 sticky top-0 bg-white/95 backdrop-blur-sm shadow-sm z-10">
        <nav className="nav">
          <Link to="/" className="brand text-2xl">
            Edunexus
          </Link>
          <div className="flex-1" />
          
          {user ? (
            <div className="flex items-center gap-3 sm:gap-5 text-sm">
              <Link className="linklike" to="/">
                Courses
              </Link>
              
              {user.role === 'student' && (
                <Link className="linklike" to="/me/enrollments">
                  My Enrollments
                </Link>
              )}
              
              {(user.role === 'instructor' || user.role === 'admin') && (
                <Link className="linklike" to="/instructor">
                  Instructor Dashboard
                </Link>
              )}
              
              {user.role === 'admin' && (
                <Link className="linklike" to="/admin">
                  Admin Panel
                </Link>
              )}
              
              <span className="text-gray-300 hidden sm:inline">|</span>
              
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-gray-600 text-xs">
                  {user.name}
                </span>
                <button 
                  className="linklike text-accent hover:text-accent-dark font-semibold" 
                  onClick={handleLogout}
                  aria-label="Logout"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 sm:gap-4 text-sm">
              <Link className="linklike" to="/login">
                Login
              </Link>
              <Link className="btn btn-accent" to="/register">
                Sign Up
              </Link>
            </div>
          )}
        </nav>
      </header>
      
      <main className="container py-8 sm:py-10 flex-1">
        <Outlet />
      </main>
      
      <footer className="border-t border-gray-200 bg-white mt-auto py-6">
        <div className="container text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Edunexus. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}


