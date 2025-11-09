import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar-arcade sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-2xl font-arcade text-glow-strong">
              ARCADE
            </div>
            <div className="text-lg font-bold text-purple-300">
              STORE
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-purple-300 hover:text-white transition-colors">
              Juegos
            </Link>
            
            {isAuthenticated && (
              <>
                <Link to="/profile" className="text-purple-300 hover:text-white transition-colors">
                  Perfil
                </Link>
                <Link to="/cart" className="text-purple-300 hover:text-white transition-colors">
                  Carriito
                </Link>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="text-yellow-400 hover:text-yellow-300 transition-colors">
                    Admin
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <div className="text-sm text-purple-300">
                  Bienvenido, {user?.fullName}
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-arcade-secondary text-sm py-2 px-4"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-purple-300 hover:text-white transition-colors">
                  Login
                </Link>
                <Link to="/register" className="btn-arcade text-sm py-2 px-4">
                  Registro
                </Link>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-purple-300 hover:text-white focus:outline-none"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden border-t border-purple-500/30 mt-4 pt-4 pb-4">
            <div className="flex flex-col space-y-4">
              <Link
                to="/"
                className="text-purple-300 hover:text-white transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Juegos
              </Link>
              
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    className="text-purple-300 hover:text-white transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Perfil
                  </Link>
                  <Link
                    to="/cart"
                    className="text-purple-300 hover:text-white transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Carrito
                  </Link>
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="text-yellow-400 hover:text-yellow-300 transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="text-left text-purple-300 hover:text-white transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-purple-300 hover:text-white transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="btn-arcade text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Registro
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;