import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gamesAPI } from '../services/api';
import GamesShowcase from '../components/games/GamesShowcase';

interface Game {
  _id: string;
  title: string;
  description: string;
  price: number;
  icon: string;
  category: {
    name: string;
    color: string;
  };
  ratings: {
    average: number;
    count: number;
  };
}

const Home: React.FC = () => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchGames();
  }, [searchTerm, selectedCategory]);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (searchTerm) params.search = searchTerm;
      if (selectedCategory) params.category = selectedCategory;
      
      const response = await gamesAPI.getAllGames(params);
      setGames(response.data.data.games);

      const uniqueCategories = [...new Set(response.data.data.games.map((game: Game) => game.category.name))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching games:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredGames = games.filter(game => {
    const matchesSearch = game.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         game.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || game.category.name === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen">
      <section className="hero-section">
        <div className="text-center">
          <h1 className="hero-title">
            ARCADE
            <br />
            <span className="text-purple-400">STORE</span>
          </h1>
          <p className="hero-subtitle">
            Descubra juegos increíbles • Compite por gloria • Construya su colección
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/register" className="btn-arcade">
              Comience a jugar
            </Link>
            <Link to="#games" className="btn-arcade-secondary">
              Explora juegos
            </Link>
          </div>
        </div>
      </section>

      <section className="py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search games..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-arcade w-full"
              />
            </div>

            <div className="md:w-48">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input-arcade w-full"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section id="games" className="py-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-glow">
            Juegos Destacados
          </h2>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="loading-spinner"></div>
              <span className="ml-3 text-purple-300 text-xl">Cargando juegos...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredGames.map((game) => (
                <GameCard key={game._id} game={game} />
              ))}
            </div>
          )}

          {!loading && filteredGames.length === 0 && (
            <div className="py-8">
              <div className="text-center mb-8">
                <div className="text-6xl mb-2">🎮</div>
                <h3 className="text-2xl font-bold text-purple-300">
                  No se encontraron juegos en la tienda
                </h3>
                <p className="text-slate-400">
                  Mientras tanto, prueba estos juegos locales:
                </p>
              </div>
              <GamesShowcase />
            </div>
          )}
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-8 text-glow">
            Únete a la Revolución de Juegos y Disfruta de la Experiencia
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card-arcade p-6">
              <div className="text-4xl font-bold text-purple-400 mb-2">
                {games.length}
              </div>
              <div className="text-slate-300">Juegos Increíbles Disponibles</div> 
            </div>
            <div className="card-arcade p-6">
              <div className="text-4xl font-bold text-green-400 mb-2">
                Gratis
              </div>
              <div className="text-slate-300">Regístrese para Jugar Gratis</div>
            </div>
            <div className="card-arcade p-6">
              <div className="text-4xl font-bold text-blue-400 mb-2">
                TOP 10
              </div>
              <div className="text-slate-300">Ranking Disponible</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

interface GameCardProps {
  game: Game;
}

const GameCard: React.FC<GameCardProps> = ({ game }) => {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={`text-lg ${
          i < Math.floor(rating) ? 'text-yellow-400' : 'text-slate-600'
        }`}
      >
        ★
      </span>
    ));
  };

  return (
    <Link to={`/games/${game._id}`} className="group">
      <div className="game-card h-full flex flex-col">
        <div className="relative overflow-hidden">
          <img
            src={game.icon || 'https://via.placeholder.com/300x200/9333ea/ffffff?text=Game+Icon'}
            alt={game.title}
            className="game-card-image"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-4 left-4 right-4">
              <button className="btn-arcade w-full text-sm">
                Ver Detalles
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span
              className="px-2 py-1 text-xs font-bold rounded-full"
              style={{ backgroundColor: game.category.color + '20', color: game.category.color }}
            >
              {game.category.name}
            </span>
            <div className="flex items-center">
              {renderStars(game.ratings.average)}
              <span className="ml-1 text-xs text-slate-400">
                ({game.ratings.count})
              </span>
            </div>
          </div>

          <h3 className="game-card-title mb-2">
            {game.title}
          </h3>

          <p className="text-slate-400 text-sm mb-4 line-clamp-2 flex-1">
            {game.description}
          </p>

          <div className="flex items-center justify-between">
            <div className="game-card-price">
              ${game.price}
            </div>
            <div className="text-xs text-slate-500">
              Click para ver
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default Home;