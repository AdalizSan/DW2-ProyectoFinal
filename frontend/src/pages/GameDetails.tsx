import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { gamesAPI, cartAPI } from '../services/api';

interface Game {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: {
    name: string;
    color: string;
  };
  developer: string;
  ratings: {
    average: number;
    count: number;
  };
  systemRequirements: {
    minimum: string;
    recommended: string;
  };
  screenshots: string[];
  gameUrl: string;
}

const GameDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  useEffect(() => {
    fetchGameDetails();
  }, [id]);

  const fetchGameDetails = async () => {
    try {
      setLoading(true);
      const response = await gamesAPI.getGameById(id!);
      setGame(response.data.data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load game details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setIsAddingToCart(true);
      await cartAPI.addToCart(game!._id);
      navigate('/cart');
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al agregar al carrito');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handlePlayGame = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/play/${game!._id}`);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={`text-2xl ${
          i < Math.floor(rating) ? 'text-yellow-400' : 'text-slate-600'
        }`}
      >
        ★
      </span>
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
        <span className="ml-3 text-purple-300 text-xl">Cargando juego...</span>   
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card-arcade p-8 text-center">
          <div className="text-6xl mb-4">❌</div>
          <h3 className="text-2xl font-bold text-red-400 mb-2">
            Error al Cargar el Juego
          </h3>
          <p className="text-slate-400 mb-4">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="btn-arcade"
          >
            Volver a Juegos
          </button>
        </div>
      </div>
    );
  }

  if (!game) {
    return null;
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center space-x-2 text-sm mb-6">
          <button
            onClick={() => navigate('/')}
            className="text-purple-400 hover:text-purple-300"
          >
            Juegos
          </button>
          <span className="text-slate-500">/</span>
          <span className="text-slate-300">{game.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="relative">
              <img
                src={game.screenshots[0] || 'https://via.placeholder.com/600x400/9333ea/ffffff?text=Game+Screenshot'}
                alt={game.title}
                className="w-full h-96 object-cover rounded-xl neon-border"
              />
              <div className="absolute top-4 left-4">
                <span
                  className="px-3 py-1 text-sm font-bold rounded-full"
                  style={{ backgroundColor: game.category.color + '20', color: game.category.color }}
                >
                  {game.category.name}
                </span>
              </div>
            </div>

            {game.screenshots.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {game.screenshots.slice(1, 5).map((screenshot, index) => (
                  <img
                    key={index}
                    src={screenshot}
                    alt={`${game.title} screenshot ${index + 2}`}
                    className="w-full h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold text-glow mb-4">
                {game.title}
              </h1>
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center">
                  {renderStars(game.ratings.average)}
                  <span className="ml-2 text-slate-400">
                    ({game.ratings.count} reviews)
                  </span>
                </div>
              </div>
              <p className="text-slate-300 text-lg leading-relaxed">
                {game.description}
              </p>
            </div>

            <div className="card-arcade p-4">
              <h3 className="text-lg font-bold text-purple-300 mb-2">Desarrollador</h3>
              <p className="text-slate-300">{game.developer}</p>
            </div>

            <div className="card-arcade p-4">
              <h3 className="text-lg font-bold text-purple-300 mb-4">Requisitos del Sistema</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-400 mb-1">Mínimos</h4>
                  <p className="text-slate-300 text-sm">{game.systemRequirements.minimum}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-400 mb-1">Recomendados</h4>
                  <p className="text-slate-300 text-sm">{game.systemRequirements.recommended}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold text-green-400">
                  ${game.price}
                </span>
                <span className="text-slate-400">Compra única</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={isAddingToCart}
                  className="btn-arcade py-3"
                >
                  {isAddingToCart ? (
                    <div className="flex items-center justify-center">
                      <div className="loading-spinner mr-2"></div>
                      Agregando...
                    </div>
                  ) : (
                    'Añadir al Carrito'
                  )}
                </button>

                <button
                  onClick={handlePlayGame}
                  className="btn-arcade-secondary py-3"
                >
                  Jugar Demostración
                </button>
              </div>

              <div className="text-center">
                <Link
                  to={`/rankings/${game._id}`}
                  className="text-purple-400 hover:text-purple-300 text-sm"
                >
                  Ver Puntuaciones →
                </Link>
              </div>
            </div>

            {error && (
              <div className="error-message text-center">
                {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameDetails;