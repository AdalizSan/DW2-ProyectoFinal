import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { register } = useAuth();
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

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Contraseñas no coinciden');
      setIsLoading(false);
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError('Minimo 6 caracteres');
      setIsLoading(false);
      return;
    }

    try {
      await register(formData.fullName, formData.email, formData.password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Error al registrar, por favor intente de nuevo');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-glow mb-2">
            Join ARCADESTORE
          </h2>
          <p className="text-purple-300">
            Crear tu cuneta y juega 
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
              <label htmlFor="fullName" className="block text-sm font-medium text-purple-300 mb-2">
                Nombre Completo
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                value={formData.fullName}
                onChange={handleChange}
                className="input-arcade w-full"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-purple-300 mb-2">
                Contraseña email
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
              <p className="text-xs text-slate-400 mt-1">
                Deben ser minimo 6 caracteres
              </p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-purple-300 mb-2">
                Confirma la contraseña
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="input-arcade w-full"
                placeholder="••••••••"
              />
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
                    Creating Account...
                  </div>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>

            <div className="text-center">
              <p className="text-slate-400">
                ¿Ya tienes una cuenta?{' '}
                <Link to="/login" className="text-purple-400 hover:text-purple-300 font-medium">
                  Iniciar sesión aquí
                </Link>
              </p>
            </div>
          </form>
        </div>

        <div className="card-arcade p-6 bg-slate-800/50">
          <h3 className="text-lg font-bold text-purple-300 mb-4 text-center">
            Lo que se obtendrá
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center space-x-3">
              <span className="text-green-400">✓</span>
              <span className="text-slate-300">Accede a jugar a juegos</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-green-400">✓</span>
              <span className="text-slate-300">Compite en rankings</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-green-400">✓</span>
              <span className="text-slate-300">Construye tu colección de juegos</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-green-400">✓</span>
              <span className="text-slate-300">Plataforma segura y confiable</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;