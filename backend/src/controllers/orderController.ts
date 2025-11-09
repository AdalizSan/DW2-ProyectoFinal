import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Order from '../models/Order';
import User from '../models/User';
import Game from '../models/Game';

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { paymentMethod } = req.body;
    
    const user = await User.findById(userId).populate('cart.gameId');
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
      return;
    }
    
    if (user.cart.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Carrito está vacío'
      });
      return;
    }
    
    const orderItems = user.cart.map(item => ({
      game: (item.gameId as any)._id,
      quantity: item.quantity,
      price: (item.gameId as any).price
    }));
    
    const totalAmount = orderItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    const order = new Order({
      user: userId,
      games: orderItems,
      totalAmount,
      paymentMethod,
      paymentStatus: 'completed', 
      orderStatus: 'completed'
    });
    
    await order.save();
    
    const gameIds = orderItems.map(item => item.game);
    user.gamesPurchased.push(...gameIds);
    
    user.cart = [];
    
    await user.save();
    
    await order.populate('games.game', 'title icon price description');
    
    res.status(201).json({
      success: true,
      message: 'Orden creada exitosamente',
      data: order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al crear la orden'
    });
  }
};

export const getUserOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    
    const orders = await Order.find({ user: userId })
      .populate('games.game', 'title icon price description')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al obtener las órdenes'
    });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    
    const order = await Order.findOne({ _id: id, user: userId })
      .populate('games.game', 'title icon price description')
      .populate('user', 'fullName email');
    
    if (!order) {
      res.status(404).json({
        success: false,
        message: 'Order not found'
      });
      return;
    }
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al obtener la orden'
    });
  }
};

export const simulatePayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { cardNumber, expiryDate, cvv, cardholderName } = req.body;
    
    if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
      res.status(400).json({
        success: false,
        message: 'Todos los detalles de pago son requeridos'
      });
      return;
    }
    
    const success = Math.random() > 0.1;
    
    if (success) {
      const transactionId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
      
      res.json({
        success: true,
        message: 'Pago procesado exitosamente', 
        data: {
          transactionId,
          paymentDate: new Date(),
          cardLast4: cardNumber.slice(-4)
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Pago fallido. Por favor, inténtelo de nuevo.'
      });
    }
  } catch (error) {
    console.error('Payment simulation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor durante el procesamiento de pago'
    });
  }
};