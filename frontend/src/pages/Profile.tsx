import React, { useState, useEffect } from 'react';
import { ordersAPI, authAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Order {
  _id: string;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  items: Array<{
    game: {
      title: string;
      price: number;
      icon: string;
    };
    quantity: number;
  }>;
}

interface Game {
  _id: string;
  title: string;
  icon: string;
  price: number;
  category: {
    name: string;
    color: string;
  };
}

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [purchasedGames, setPurchasedGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: ''
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  useEffect(() => {
    if (user) {
      fetchOrders();
      fetchPurchasedGames();
      setEditForm({ name: user.name, email: user.email });
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      const response = await ordersAPI.getUserOrders();
      setOrders(response.data.data);
    } catch (error: any) {
      console.error('Error fetching orders:', error); 
    }
  };

  const fetchPurchasedGames = async () => {
    try {
      const response = await authAPI.getProfile();
      setPurchasedGames(response.data.data.purchasedGames || []);
    } catch (error: any) {
      console.error('Error fetching purchased games:', error); 
    }
  };

  const handleEditProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError('');

    try {
      const response = await authAPI.updateProfile(editForm);
      updateUser(response.data.data);
      setIsEditing(false);
    } catch (error: any) {
      setEditError(error.response?.data?.message || 'Error al actualizar el perfil');
    } finally {
      setEditLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'text-green-400';
      case 'pending':
        return 'text-yellow-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-slate-400';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
        <span className="ml-3 text-purple-300 text-xl">Cargando perfil...</span>    
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card-arcade p-8 text-center">
          <h2 className="text-2xl font-bold text-purple-300 mb-4">Acceso Denegado</h2>
          <p className="text-slate-400">Por favor, inicie sesión para ver su perfil.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="card-arcade p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-purple-800 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {(user.fullName || user.email || '').charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-glow">
                  {user.fullName || user.email}
                </h1>
                <p className="text-slate-400">{user.email}</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold mt-2 ${
                  user.role === 'admin' ? 'bg-red-500 text-white' : 'bg-purple-600 text-purple-100'
                }`}>
                  {user.role.toUpperCase()}
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="btn-arcade"
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {isEditing && (
            <form onSubmit={handleEditProfile} className="border-t border-slate-600 pt-6">
              {editError && (
                <div className="error-message mb-4">
                  {editError}
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="input-arcade"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="input-arcade"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={editLoading}
                  className="btn-arcade"
                >
                  {editLoading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="btn-arcade bg-slate-600 hover:bg-slate-700"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card-arcade p-6">
            <h2 className="text-2xl font-bold text-purple-300 mb-6">
              Juegos Comprados
            </h2>
            
            {purchasedGames.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">🎮</div>
                <p className="text-slate-400">No se han comprado juegos aún</p>
                <p className="text-sm text-slate-500 mt-2">
                  Comienza a construir tu colección!
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {purchasedGames.map((game) => (
                  <div key={game._id} className="flex items-center space-x-3 p-3 bg-slate-800 rounded-lg">
                    <img
                      src={game.icon || 'https://via.placeholder.com/50x50/9333ea/ffffff?text=Game'}
                      alt={game.title}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-bold text-white text-sm">
                        {game.title}
                      </h4>
                      <span
                        className="text-xs px-2 py-1 rounded-full"
                        style={{ backgroundColor: game.category.color + '20', color: game.category.color }}
                      >
                        {game.category.name}
                      </span>
                    </div>
                    <div className="text-green-400 font-bold text-sm">
                      ${game.price}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-arcade p-6">
            <h2 className="text-2xl font-bold text-purple-300 mb-6">
              Historial de Órdenes  
            </h2>
            
            {orders.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">📦</div>
                <p className="text-slate-400">No se han realizado órdenes aún</p>
                <p className="text-sm text-slate-500 mt-2">
                  Tu historial de órdenes aparecerá aquí  
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {orders.map((order) => (
                  <div key={order._id} className="border border-slate-600 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-bold text-white">
                          Orden #{order._id.slice(-6).toUpperCase()}
                        </h4>
                        <p className="text-sm text-slate-400">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-400">
                          ${order.totalAmount.toFixed(2)}
                        </div>
                        <span className={`text-sm ${getStatusColor(order.status)}`}>
                          {order.status.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span className="text-slate-300">
                            {item.game.title} x{item.quantity}
                          </span>
                          <span className="text-slate-400">
                            ${(item.game.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-600">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Payment Method</span>
                        <span className="text-slate-300 capitalize">
                          {order.paymentMethod.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="card-arcade p-6 text-center">
            <div className="text-3xl font-bold text-purple-300 mb-2">
              {purchasedGames.length}
            </div>
            <div className="text-slate-400">Juegos Comprados</div>
          </div>
          <div className="card-arcade p-6 text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">
              {orders.length}
            </div>
            <div className="text-slate-400">Total Órdenes</div>
          </div>
          <div className="card-arcade p-6 text-center">
            <div className="text-3xl font-bold text-yellow-400 mb-2">
              ${orders.reduce((total, order) => total + order.totalAmount, 0).toFixed(2)}
            </div>
            <div className="text-slate-400">Total Gasto</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;