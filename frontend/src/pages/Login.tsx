import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); 
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(formData.email, formData.password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Inicio de sesión fallido. Por favor, inténtelo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-glow mb-2">
            Login
          </h2>
          <p className="text-purple-300">
            Inicie sesión en su cuenta ARCADESTORE
          </p>
        </div>

        <div className="card-arcade p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="error-message text-center">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-purple-300 mb-2">
                Dirección de correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="input-arcade w-full"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-purple-300 mb-2">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="input-arcade w-full"
                placeholder="••••••••"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-600 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-400">
                  Recordarme
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="text-purple-400 hover:text-purple-300">
                  ¿Olvidó su contraseña?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-arcade w-full py-3"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="loading-spinner mr-2"></div>
                    Iniciando sesión...
                  </div>
                ) : (
                  'Login'
                )}
              </button>
            </div>

            <div className="text-center">
              <p className="text-slate-400">
                ¿No tiene una cuenta?{' '}
                <Link to="/register" className="text-purple-400 hover:text-purple-300 font-medium">
                  Regístrese aquí
                </Link>
              </p>
            </div>
          </form>
        </div>

        <div className="card-arcade p-6 bg-slate-800/50">
          <h3 className="text-lg font-bold text-purple-300 mb-4 text-center">
            Cuentas de demostración
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Cuenta de usuario:</span>
              <div className="text-right">
                <div className="text-purple-300">user@demo.com</div>
                <div className="text-slate-500">password123</div>
              </div>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Admin Account:</span>
              <div className="text-right">
                <div className="text-purple-300">admin@arcadestore.com</div>
                <div className="text-slate-500">admin123</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;