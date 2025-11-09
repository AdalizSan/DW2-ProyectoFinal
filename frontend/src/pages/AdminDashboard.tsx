import React, { useState, useEffect } from 'react';
import { gamesAPI, authAPI } from '../services/api';

interface Game {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: {
    _id: string;
    name: string;
    color: string;
  };
  icon: string;
  screenshots: string[];
  systemRequirements: {
    minimum: string;
    recommended: string;
  };
  featured: boolean;
  createdAt: string;
}

interface GameFormData {
  title: string;
  description: string;
  price: string;
  category: string;
  icon: string;
  screenshots: string[];
  systemRequirements: {
    minimum: string;
    recommended: string;
  };
  featured: boolean;
}

const AdminDashboard: React.FC = () => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [formData, setFormData] = useState<GameFormData>({
    title: '',
    description: '',
    price: '',
    category: '',
    icon: '',
    screenshots: ['', '', '', ''],
    systemRequirements: {
      minimum: '',
      recommended: ''
    },
    featured: false
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const response = await gamesAPI.getAllGames({ limit: 100 });
      setGames(response.data.data.games);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al cargar el juego');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    try {
      setFormLoading(true);
      const gameData = {
        ...formData,
        price: parseFloat(formData.price),
        screenshots: formData.screenshots.filter(url => url.trim() !== '')
      };

    

      setShowForm(false);
      setEditingGame(null);
      resetForm();
      fetchGames();
    } catch (error: any) {
      setFormError(error.response?.data?.message || 'Error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = (game: Game) => {
    setEditingGame(game);
    setFormData({
      title: game.title,
      description: game.description,
      price: game.price.toString(),
      category: game.category._id,
      icon: game.icon,
      screenshots: [...game.screenshots, '', '', '', ''].slice(0, 4),
      systemRequirements: game.systemRequirements,
      featured: game.featured
    });
    setShowForm(true);
  };

  const handleDelete = async (gameId: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar este juego? Esta acción no se puede deshacer.')) {
      try {
        await gamesAPI.deleteGame(gameId);
        fetchGames();
      } catch (error: any) {
        setError(error.response?.data?.message || 'Error al eliminar el juego');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      price: '',
      category: '',
      icon: '',
      screenshots: ['', '', '', ''],
      systemRequirements: {
        minimum: '',
        recommended: ''
      },
      featured: false
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingGame(null);
    resetForm();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
        <span className="ml-3 text-purple-300 text-xl">Cargando panel de administración...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-glow mb-2">
              Panel de Administración
            </h1>
            <p className="text-slate-400">
              Administra tu colección de juegos y configura la tienda
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="btn-arcade"
          >
            + Añadir Nuevo Juego  
          </button>
        </div>

        {error && (
          <div className="error-message mb-6">
            {error}
          </div>
        )}

        {/* Game Form */}
        {showForm && (
          <div className="card-arcade p-6 mb-8">
            <h2 className="text-2xl font-bold text-purple-300 mb-6">
              {editingGame ? 'Editar Juego' : 'Añadir Nuevo Juego'}
            </h2>

            {formError && (
              <div className="error-message mb-4">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Título del Juego *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="input-arcade"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Precio ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="input-arcade"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-purple-300 mb-2">
                  Descripción *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="input-arcade"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Categoría *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input-arcade"
                    required
                  >
                    <option value="">Select a category</option>
                    <option value="action">Action</option>
                    <option value="adventure">Adventure</option>
                    <option value="puzzle">Puzzle</option>
                    <option value="strategy">Strategy</option>
                    <option value="racing">Racing</option>
                    <option value="sports">Sports</option>
                    <option value="rpg">RPG</option>
                    <option value="simulation">Simulation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Icon URL *
                  </label>
                  <input
                    type="url"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="input-arcade"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Requisitos Mínimos
                  </label>
                  <textarea
                    value={formData.systemRequirements.minimum}
                    onChange={(e) => setFormData({
                      ...formData,
                      systemRequirements: { ...formData.systemRequirements, minimum: e.target.value }
                    })}
                    rows={3}
                    className="input-arcade"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Requisitos Recomendados
                  </label>
                  <textarea
                    value={formData.systemRequirements.recommended}
                    onChange={(e) => setFormData({
                      ...formData,
                      systemRequirements: { ...formData.systemRequirements, recommended: e.target.value }
                    })}
                    rows={3}
                    className="input-arcade"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-purple-300 mb-2">
                  URLs de Capturas de Pantalla (máximo 4)
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formData.screenshots.map((url, index) => (
                    <input
                      key={index}
                      type="url"
                      value={url}
                      onChange={(e) => {
                        const newScreenshots = [...formData.screenshots];
                        newScreenshots[index] = e.target.value;
                        setFormData({ ...formData, screenshots: newScreenshots });
                      }}
                      placeholder={`Screenshot ${index + 1} URL`}
                      className="input-arcade"
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="mr-3 text-purple-600 focus:ring-purple-500"
                />
                <label htmlFor="featured" className="text-sm font-medium text-purple-300">
                  Featured Game (show on homepage)
                </label>
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="btn-arcade"
                >
                  {formLoading ? 'Saving...' : (editingGame ? 'Update Game' : 'Create Game')}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn-arcade bg-slate-600 hover:bg-slate-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {games.map((game) => (
            <div key={game._id} className="card-arcade p-4">
              <div className="relative mb-4">
                <img
                  src={game.icon || 'https://via.placeholder.com/200x200/9333ea/ffffff?text=Game'}
                  alt={game.title}
                  className="w-full h-32 object-cover rounded-lg"
                />
                {game.featured && (
                  <div className="absolute top-2 right-2 bg-yellow-500 text-black px-2 py-1 rounded-full text-xs font-bold">
                    Featured
                  </div>
                )}
              </div>

              <h3 className="font-bold text-white mb-2 truncate">
                {game.title}
              </h3>
              
              <p className="text-slate-400 text-sm mb-3 line-clamp-2">
                {game.description}
              </p>

              <div className="flex items-center justify-between mb-3">
                <span className="text-green-400 font-bold">
                  ${game.price}
                </span>
                <span
                  className="px-2 py-1 text-xs font-bold rounded-full"
                  style={{ backgroundColor: game.category.color + '20', color: game.category.color }}
                >
                  {game.category.name}
                </span>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(game)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-bold transition-colors"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(game._id)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-bold transition-colors"
                >
                  Eliminar
                </button>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-600">
                <div className="text-xs text-slate-400">
                  Creado: {new Date(game.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>

        {games.length === 0 && (
          <div className="text-center py-12">
            <div className="text-8xl mb-6">🎮</div>
            <h3 className="text-2xl font-bold text-purple-300 mb-4">
              Sin juegos disponibles
            </h3>
            <p className="text-slate-400 mb-6">
              Comienza a construir tu colección de juegos agregando tu primer juego!
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="btn-arcade"
            >
              Añadir tu primer juego
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;