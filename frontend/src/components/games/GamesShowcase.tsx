import React from 'react';
import { Link } from 'react-router-dom';

const GamesShowcase: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Balloon (Globos) */}
      <Link to="/play/balloon" className="group">
        <div className="game-card h-full flex flex-col">
          <div className="relative overflow-hidden">
            <img
              src={"https://via.placeholder.com/300x200/ef4444/ffffff?text=Globos"}
              alt="Globos"
              className="game-card-image"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute bottom-4 left-4 right-4">
                <button className="btn-arcade w-full text-sm">Jugar Globos</button>
              </div>
            </div>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-1 text-xs font-bold rounded-full bg-red-500/20 text-red-500">
                Arcade
              </span>
              <div className="text-xs text-slate-500">Local</div>
            </div>
            <h3 className="game-card-title mb-2">Globos</h3>
            <p className="text-slate-400 text-sm mb-4 line-clamp-2 flex-1">
              Revienta globos antes de que se escapen. ¡Prueba tus reflejos!
            </p>
            <div className="flex items-center justify-between">
              <div className="game-card-price">Gratis</div>
              <div className="text-xs text-slate-500">Click para jugar</div>
            </div>
          </div>
        </div>
      </Link>

      {/* Puzzle (Rompecabezas) */}
      <Link to="/play/puzzle" className="group">
        <div className="game-card h-full flex flex-col">
          <div className="relative overflow-hidden">
            <img
              src={"https://via.placeholder.com/300x200/f59e0b/ffffff?text=Rompecabezas"}
              alt="Rompecabezas"
              className="game-card-image"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute bottom-4 left-4 right-4">
                <button className="btn-arcade w-full text-sm">Jugar Rompecabezas</button>
              </div>
            </div>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-1 text-xs font-bold rounded-full bg-yellow-500/20 text-yellow-500">
                Lógico
              </span>
              <div className="text-xs text-slate-500">Local</div>
            </div>
            <h3 className="game-card-title mb-2">Rompecabezas</h3>
            <p className="text-slate-400 text-sm mb-4 line-clamp-2 flex-1">
              Ordena las piezas para completar el rompecabezas. ¡Desafía tu mente!
            </p>
            <div className="flex items-center justify-between">
              <div className="game-card-price">Gratis</div>
              <div className="text-xs text-slate-500">Click para jugar</div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default GamesShowcase;