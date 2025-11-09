import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartAPI, ordersAPI } from '../services/api';

interface CartItem {
  _id: string;
  game: {
    _id: string;
    title: string;
    price: number;
    icon: string;
    category: {
      name: string;
      color: string;
    };
  };
  quantity: number;
}

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('credit_card');

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await cartAPI.getCart();
      setCartItems(response.data.data.items);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al cargar el carrito ');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromCart = async (gameId: string) => {
    try {
      await cartAPI.removeFromCart(gameId);
      fetchCart(); 
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al eliminar el juego del carrito');
    }
  };

  const handleClearCart = async () => {
    try {
      await cartAPI.clearCart();
      setCartItems([]);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al vaciar el carrito');
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;

    try {
      setIsProcessing(true);
      setError('');
      
      const response = await ordersAPI.createOrder(selectedPaymentMethod);
      const orderId = response.data.data._id;

      navigate(`/payment/${orderId}`);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al crear la orden');
    } finally {
      setIsProcessing(false);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (item.game.price * item.quantity), 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
        <span className="ml-3 text-purple-300 text-xl">Cargando carrito...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-glow">
            Carrito de Compras
          </h1>
          {cartItems.length > 0 && (
            <button
              onClick={handleClearCart}
              className="text-red-400 hover:text-red-300 text-sm"
            >
              Vaciar Carrito    
            </button>
          )}
        </div>

        {error && (
          <div className="error-message mb-6">
            {error}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="card-arcade p-12 text-center">
            <div className="text-8xl mb-6">🛒</div>
            <h3 className="text-2xl font-bold text-purple-300 mb-4">
              Tu carrito está vacío
            </h3>
            <p className="text-slate-400 mb-8">
              Comienza a agregar algunos juegos increíbles a tu colección!
            </p>
            <button
              onClick={() => navigate('/')}
              className="btn-arcade"
            >
              Explorar Juegos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <CartItemCard
                  key={item._id}
                  item={item}
                  onRemove={handleRemoveFromCart}
                />
              ))}
            </div>

            <div className="lg:col-span-1">
              <div className="card-arcade p-6 sticky top-8">
                <h3 className="text-xl font-bold text-purple-300 mb-6">
                  Resumen de la Orden
                </h3>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Subtotal</span>
                    <span className="text-white">${calculateTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tax</span>
                    <span className="text-white">${(calculateTotal() * 0.08).toFixed(2)}</span>
                  </div>
                  <div className="border-t border-slate-600 pt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span className="text-purple-300">Total</span>
                      <span className="text-green-400">
                        ${(calculateTotal() * 1.08).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-purple-300 mb-3">
                    Método de Pago
                  </label>
                  <div className="space-y-2">
                    {[
                      { value: 'credit_card', label: 'Tarjeta de Crédito' },
                      { value: 'paypal', label: 'PayPal' },
                      { value: 'stripe', label: 'Stripe' }
                    ].map((method) => (
                      <label key={method.value} className="flex items-center">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.value}
                          checked={selectedPaymentMethod === method.value}
                          onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                          className="mr-3 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="text-slate-300">{method.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={isProcessing || cartItems.length === 0}
                  className="btn-arcade w-full py-3 mb-4"
                >
                  {isProcessing ? (
                    <div className="flex items-center justify-center">
                      <div className="loading-spinner mr-2"></div>
                      Procesando...
                    </div>
                  ) : (
                    'Proceder al Pago'
                  )}
                </button>

                <p className="text-xs text-slate-400 text-center">
                  Procesamiento seguro de pagos
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface CartItemCardProps {
  item: CartItem;
  onRemove: (gameId: string) => void;
}

const CartItemCard: React.FC<CartItemCardProps> = ({ item, onRemove }) => {
  return (
    <div className="card-arcade p-4 flex items-center space-x-4">
      <img
        src={item.game.icon || 'https://via.placeholder.com/80x80/9333ea/ffffff?text=Game'}
        alt={item.game.title}
        className="w-20 h-20 object-cover rounded-lg"
      />
      
      <div className="flex-1">
        <h3 className="font-bold text-white mb-1">
          {item.game.title}
        </h3>
        <div className="flex items-center space-x-2 mb-2">
          <span
            className="px-2 py-1 text-xs font-bold rounded-full"
            style={{ backgroundColor: item.game.category.color + '20', color: item.game.category.color }}
          >
            {item.game.category.name}
          </span>
          <span className="text-slate-400 text-sm">
            Qty: {item.quantity}
          </span>
        </div>
        <div className="text-green-400 font-bold">
          ${(item.game.price * item.quantity).toFixed(2)}
        </div>
      </div>

      <button
        onClick={() => onRemove(item.game._id)}
        className="text-red-400 hover:text-red-300 p-2"
        title="Remove from cart"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
};

export default Cart;