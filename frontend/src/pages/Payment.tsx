import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';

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

const Payment: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'form' | 'processing' | 'success' | 'failed'>('form');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getOrderById(orderId!);
      setOrder(response.data.data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'No se pudo cargar el pedido');
      setPaymentStep('failed');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!cardNumber || cardNumber.replace(/\s/g, '').length !== 16) {
      setError('Por favor, ingrese un número de tarjeta válido de 16 dígitos');
      return;
    }
    if (!expiryDate || expiryDate.length !== 5) {
      setError('Por favor, ingrese una fecha de expiración válida (MM/YY)');
      return;
    }
    if (!cvv || cvv.length < 3) {
      setError('Por favor, ingrese un CVV válido'); 
      return;
    }
    if (!cardholderName) {
      setError('Por favor, ingrese el nombre del titular de la tarjeta'); 
      return;
    }

    setPaymentStep('processing');

    setTimeout(async () => {
      try {
        setIsProcessing(true);
        const response = await ordersAPI.simulatePayment(orderId!, {
          paymentMethod: order?.paymentMethod || 'credit_card',
          cardNumber: cardNumber.replace(/\s/g, ''),
          expiryDate,
          cvv
        });

        if (response.data.success) {
          setPaymentStep('success');
          setTimeout(() => {
            navigate('/profile');
          }, 3000);
        } else {
          setError('Pago fallido. Por favor, inténtelo de nuevo.');
          setPaymentStep('failed');
        }
      } catch (error: any) {
        setError(error.response?.data?.message || 'Error al procesar el pago');
        setPaymentStep('failed');
      } finally {
        setIsProcessing(false);
      }
    }, 2000); 
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
        <span className="ml-3 text-purple-300 text-xl">Cargando detalles de pago...</span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card-arcade p-8 text-center">
          <h2 className="text-2xl font-bold text-red-400 mb-4">Orden No Encontrada</h2>
          <p className="text-slate-400 mb-6">La orden que estás buscando no existe.</p>
          <button
            onClick={() => navigate('/cart')}
            className="btn-arcade"
          >
            Volver al Carrito 
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-glow mb-2">
            Pago Seguro
          </h1>
          <p className="text-slate-400">
            Complete su compra de forma segura y segura
          </p>
        </div>

        {error && (
          <div className="error-message mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card-arcade p-6">
            {paymentStep === 'form' && (
              <>
                <h2 className="text-2xl font-bold text-purple-300 mb-6">
                  Información de Pago
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-2">
                      Nombre del Titular de la Tarjeta
                    </label>
                    <input
                      type="text"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
                      placeholder="John Doe"
                      className="input-arcade"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-2">
                      Número de Tarjeta
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      className="input-arcade"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-2">
                        Fecha de Expiración
                      </label>
                      <input
                        type="text"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="input-arcade"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                        placeholder="123"
                        maxLength={4}
                        className="input-arcade"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="btn-arcade w-full py-3"
                  >
                    {isProcessing ? (
                      <div className="flex items-center justify-center">
                        <div className="loading-spinner mr-2"></div>
                        Procesando...
                      </div>
                    ) : (
                      'Completar Pago'
                    )}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <p className="text-xs text-slate-400">
                    🔒 La información de pago está cifrada y segura
                  </p>
                </div>
              </>
            )}

            {paymentStep === 'processing' && (
              <div className="text-center py-12">
                <div className="text-8xl mb-6 animate-pulse">💳</div>
                <h3 className="text-2xl font-bold text-purple-300 mb-4">
                  Procesando Pago
                </h3>
                <p className="text-slate-400 mb-6">
                  Por favor, espere mientras procesamos su pago...
                </p>
                <div className="loading-spinner mx-auto"></div>
              </div>
            )}

            {paymentStep === 'success' && (
              <div className="text-center py-12">
                <div className="text-8xl mb-6 text-green-400">✅</div>
                <h3 className="text-2xl font-bold text-green-400 mb-4">
                  Pago Completado con Éxito!
                </h3>
                <p className="text-slate-400 mb-6">
                  Su pedido ha sido procesado con éxito. Redirigiendo a su perfil...
                </p>
                <div className="loading-spinner mx-auto"></div>
              </div>
            )}

            {paymentStep === 'failed' && (
              <div className="text-center py-12">
                <div className="text-8xl mb-6 text-red-400">❌</div>
                <h3 className="text-2xl font-bold text-red-400 mb-4">
                  Pago Fallido
                </h3>
                <p className="text-slate-400 mb-6">
                  {error || 'Algo salió mal. Por favor, inténtelo de nuevo.'}
                </p>
                <div className="space-y-4">
                  <button
                    onClick={() => setPaymentStep('form')}
                    className="btn-arcade"
                  >
                    Intentar de Nuevo
                  </button>
                  <button
                    onClick={() => navigate('/cart')}
                    className="btn-arcade bg-slate-600 hover:bg-slate-700"
                  >
                    Volver al Carrito
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="card-arcade p-6">
            <h2 className="text-2xl font-bold text-purple-300 mb-6">
              Resumen del Pedido
            </h2>

            <div className="space-y-4 mb-6">
              {order.items.map((item, index) => (
                <div key={index} className="flex items-center space-x-4 p-3 bg-slate-800 rounded-lg">
                  <img
                    src={item.game.icon || 'https://via.placeholder.com/60x60/9333ea/ffffff?text=Game'}
                    alt={item.game.title}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h4 className="font-bold text-white text-sm">
                      {item.game.title}
                    </h4>
                    <p className="text-slate-400 text-xs">
                      Cantidad: {item.quantity}
                    </p>
                  </div>
                  <div className="text-green-400 font-bold">
                    ${(item.game.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-600 pt-4">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="text-white">${order.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Tax (8%)</span>
                  <span className="text-white">${(order.totalAmount * 0.08).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Method</span>
                  <span className="text-white capitalize">
                    {order.paymentMethod.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="border-t border-slate-600 pt-4">
                <div className="flex justify-between text-xl font-bold">
                  <span className="text-purple-300">Total</span>
                  <span className="text-green-400">
                    ${(order.totalAmount * 1.08).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-slate-800 rounded-lg">
              <h4 className="font-bold text-purple-300 mb-2">Demo Payment Info</h4>
              <p className="text-xs text-slate-400">
                Use cualquier número de tarjeta válido en formato de 16 dígitos para probar. Esto es una simulación.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Ejemplo: 4242 4242 4242 4242
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;