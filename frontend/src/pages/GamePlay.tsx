import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gamesAPI, rankingsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import BalloonGame from '../components/games/BalloonGame';
import PuzzleGame from '../components/games/PuzzleGame';

interface Game {
  _id: string;
  title: string;
  description: string;
  category: {
    name: string;
    color: string;
  };
  icon: string;
  screenshots: string[];
}

const GamePlay: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedGame, setSelectedGame] = useState<'balloon' | 'puzzle'>('balloon');
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [scoreSaved, setScoreSaved] = useState(false);

  useEffect(() => {
    const isLocal = gameId === 'balloon' || gameId === 'puzzle';
    if (!gameId) return;
    if (isLocal) {
      // Set local game metadata and selection
      if (gameId === 'balloon') {
        setSelectedGame('balloon');
        setGame({
          _id: 'local-balloon',
          title: 'Globos',
          description: 'Revienta globos antes de que se escapen. ¡Prueba tus reflejos!',
          category: { name: 'Arcade', color: '#ef4444' },
          icon: 'https://via.placeholder.com/100x100/ef4444/ffffff?text=Globos',
          screenshots: []
        });
      } else {
        setSelectedGame('puzzle');
        setGame({
          _id: 'local-puzzle',
          title: 'Rompecabezas',
          description: 'Ordena las piezas para completar el rompecabezas. ¡Desafía tu mente!',
          category: { name: 'Lógico', color: '#f59e0b' },
          icon: 'https://via.placeholder.com/100x100/f59e0b/ffffff?text=Puzzle',
          screenshots: []
        });
      }
      setLoading(false);
      setError('');
    } else {
      fetchGame();
    }
  }, [gameId]);

  const fetchGame = async () => {
    try {
      setLoading(true);
      const response = await gamesAPI.getGameById(gameId!);
      setGame(response.data.data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load game');
    } finally {
      setLoading(false);
    }
  };

  const handleGameOver = async (score: number) => {
    setFinalScore(score);
    const isLocal = gameId === 'balloon' || gameId === 'puzzle';
    if (!isLocal && user && score > 0) {
      try {
        await rankingsAPI.updateUserScore(gameId!, score);
        setScoreSaved(true);
      } catch (error) {
        console.error('Failed to save score:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
        <span className="ml-3 text-purple-300 text-xl">Loading game...</span>
      </div>
    );
  }

  if (!game && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card-arcade p-8 text-center">
          <h2 className="text-2xl font-bold text-red-400 mb-4">Game Not Found</h2>
          <p className="text-slate-400 mb-6">The game you're looking for doesn't exist or you don't have access to it.</p>
          <button
            onClick={() => navigate('/games')}
            className="btn-arcade"
          >
            Browse Games
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="card-arcade p-6 mb-8">
          <div className="flex items-center space-x-6">
            <img
              src={game.icon || 'https://via.placeholder.com/100x100/9333ea/ffffff?text=Game'}
              alt={game.title}
              className="w-24 h-24 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-glow mb-2">
                {game.title}
              </h1>
              <p className="text-slate-400 mb-4">
                {game.description}
              </p>
              <div className="flex items-center space-x-4">
                <span
                  className="px-3 py-1 text-sm font-bold rounded-full"
                  style={{ backgroundColor: game.category.color + '20', color: game.category.color }}
                >
                  {game.category.name}
                </span>
                <button
                  onClick={() => navigate('/rankings')}
                  className="text-purple-400 hover:text-purple-300 text-sm"
                >
                  View Rankings →
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="card-arcade p-6 mb-8">
          <h2 className="text-2xl font-bold text-purple-300 mb-6 text-center">Elige tu juego</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => setSelectedGame('balloon')}
              className={`p-6 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                selectedGame === 'balloon'
                  ? 'border-red-500 bg-red-500/20'
                  : 'border-slate-600 bg-slate-800 hover:border-red-400'
              }`}
            >
              <div className="text-4xl mb-4">🎈</div>
              <h3 className="text-xl font-bold text-white mb-2">Globos</h3>
              <p className="text-slate-400 text-sm">Revienta globos antes de que se escapen.</p>
            </button>
            <button
              onClick={() => setSelectedGame('puzzle')}
              className={`p-6 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                selectedGame === 'puzzle'
                  ? 'border-yellow-500 bg-yellow-500/20'
                  : 'border-slate-600 bg-slate-800 hover:border-yellow-400'
              }`}
            >
              <div className="text-4xl mb-4">🧩</div>
              <h3 className="text-xl font-bold text-white mb-2">Rompecabezas</h3>
              <p className="text-slate-400 text-sm">Ordena las piezas para completar el rompecabezas.</p>
            </button>
          </div>
        </div>

        <div className="card-arcade p-8">
          <h2 className="text-2xl font-bold text-purple-300 mb-6 text-center">
            {selectedGame === 'balloon' ? '🎈 Balloon Game' : '🧩 Puzzle Game'}
          </h2>

          {selectedGame === 'balloon' ? (
            <BalloonGame onGameOver={handleGameOver} />
          ) : (
            <PuzzleGame onGameOver={handleGameOver} />
          )}
        </div>

        {finalScore !== null && (
          <div className="card-arcade p-6 mt-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-2xl font-bold text-green-400 mb-2">
              Game Over!
            </h3>
            <p className="text-xl text-white mb-4">
              Your Score: <span className="font-bold">{finalScore}</span>
            </p>
            {user && (
              <p className="text-slate-400 mb-6">
                {scoreSaved ? '✅ Puntuación guardada en rankings!' : '❌ No se pudo guardar la puntuación'}
              </p>
            )}
            <div className="space-x-4">
              <button
                onClick={() => setFinalScore(null)}
                className="btn-arcade"
              >
                Jugar de Nuevo
              </button>
              <button
                onClick={() => navigate('/rankings')}
                className="btn-arcade bg-purple-600 hover:bg-purple-700"
              >
                Ver Rankings
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GamePlay;