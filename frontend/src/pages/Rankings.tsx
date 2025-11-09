import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { rankingsAPI, gamesAPI } from '../services/api';

interface Game {
  _id: string;
  title: string;
  icon: string;
  category: {
    name: string;
    color: string;
  };
}

interface Ranking {
  _id: string;
  user: {
    name: string;
  };
  game: {
    title: string;
    icon: string;
  };
  score: number;
  rank: number;
  createdAt: string;
}

const Rankings: React.FC = () => {
  const navigate = useNavigate();
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGame, setSelectedGame] = useState<string>('');
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchGames();
  }, []);

  useEffect(() => {
    if (selectedGame) {
      fetchRankings(selectedGame);
    }
  }, [selectedGame]);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const response = await gamesAPI.getAllGames({ limit: 50 });
      setGames(response.data.data.games);
      
      if (response.data.data.games.length > 0) {
        setSelectedGame(response.data.data.games[0]._id);
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al cargar juegos');
    } finally {
      setLoading(false);
    }
  };

  const fetchRankings = async (gameId: string) => {
    try {
      setLoading(true);
      const response = await rankingsAPI.getGameRankings(gameId);
      setRankings(response.data.data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al cargar rankings');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return '🏆';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return `#${rank}`;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'text-yellow-400 bg-yellow-400/10';
      case 2:
        return 'text-slate-300 bg-slate-300/10';
      case 3:
        return 'text-orange-400 bg-orange-400/10';
      default:
        return 'text-purple-300 bg-purple-300/10';
    }
  };

  if (loading && games.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
        <span className="ml-3 text-purple-300 text-xl">Cargando rankings...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-glow mb-4">
            Rankings
          </h1>
          <p className="text-slate-400 text-lg">
            Compara tu puntuación con otros jugadores y consigue el puesto 1!
          </p>
        </div>

        {error && (
          <div className="error-message mb-6">
            {error}
          </div>
        )}

        <div className="card-arcade p-6 mb-8">
          <h2 className="text-xl font-bold text-purple-300 mb-4">
            Selecciona un juego
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {games.map((game) => (
              <button
                key={game._id}
                onClick={() => setSelectedGame(game._id)}
                className={`p-4 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                  selectedGame === game._id
                    ? 'border-purple-500 bg-purple-500/20'
                    : 'border-slate-600 bg-slate-800 hover:border-purple-400'
                }`}
              >
                <img
                  src={game.icon || 'https://via.placeholder.com/80x80/9333ea/ffffff?text=Game'}
                  alt={game.title}
                  className="w-16 h-16 object-cover rounded-lg mx-auto mb-3"
                />
                <h3 className="font-bold text-white text-sm mb-2">
                  {game.title}
                </h3>
                <span
                  className="inline-block px-2 py-1 text-xs font-bold rounded-full"
                  style={{ backgroundColor: game.category.color + '20', color: game.category.color }}
                >
                  {game.category.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {selectedGame && (
          <div className="card-arcade p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-purple-300">
                Top 10 Jugadores
              </h2>
              <div className="text-slate-400">
                {loading ? (
                  <div className="loading-spinner"></div>
                ) : (
                  `${rankings.length} jugadores rankeados`
                )}
              </div>
            </div>

            {rankings.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-8xl mb-6">🎮</div>
                <h3 className="text-xl font-bold text-purple-300 mb-4">
                  Aún no hay rankings
                </h3>
                <p className="text-slate-400 mb-6">
                  Compara tu puntuación con otros jugadores y consigue el puesto 1!
                </p>
                <button
                  onClick={() => navigate('/games')}
                  className="btn-arcade"
                >
                  Jugar Ahora
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {rankings.map((ranking, index) => (
                  <div
                    key={ranking._id}
                    className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 hover:scale-105 ${
                      ranking.rank <= 3
                        ? 'border-yellow-500/30 bg-gradient-to-r from-yellow-500/10 to-transparent'
                        : 'border-slate-600 bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${getRankColor(ranking.rank)}`}>
                        {getRankIcon(ranking.rank)}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-lg">
                          {ranking.user.name}
                        </h4>
                        <p className="text-slate-400 text-sm">
                          {ranking.game.title}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-400">
                        {ranking.score.toLocaleString()}
                      </div>
                      <div className="text-slate-400 text-sm">
                        points
                      </div>
                    </div>

                    <div className="text-slate-500 text-xs">
                      {new Date(ranking.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {rankings.length > 0 && (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-400 mb-2">
                    {rankings[0]?.score.toLocaleString() || '0'}
                  </div>
                  <div className="text-slate-400 text-sm">Highest Score</div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-purple-400 mb-2">
                    {rankings.length}
                  </div>
                  <div className="text-slate-400 text-sm">Total Players</div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-400 mb-2">
                    {Math.round(rankings.reduce((sum, r) => sum + r.score, 0) / rankings.length).toLocaleString()}
                  </div>
                  <div className="text-slate-400 text-sm">Average Score</div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="card-arcade p-6 mt-8">
          <h2 className="text-2xl font-bold text-purple-300 mb-6 text-center">
            Cómo Subir al Ranking
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-4xl mb-4">🎮</div>
              <h3 className="font-bold text-white mb-2">Jugar Juegos</h3>
              <p className="text-slate-400 text-sm">
                Compra y juega juegos de nuestra colección
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="font-bold text-white mb-2">Logra Puntuaciones Altas</h3>
              <p className="text-slate-400 text-sm">
                Supera tu mejor puntuación personal y compite con otros jugadores
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">📈</div>
              <h3 className="font-bold text-white mb-2">Subir al Ranking</h3>
              <p className="text-slate-400 text-sm">
                Tus mejores puntuaciones se actualizarán automáticamente en el ranking  
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rankings;