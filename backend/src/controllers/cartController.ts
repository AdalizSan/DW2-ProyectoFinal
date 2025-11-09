import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';
import Game from '../models/Game';

export const getCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    
    const user = await User.findById(userId).populate({
      path: 'cart.gameId',
      populate: {
        path: 'category',
        select: 'name color'
      }
    });
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    let total = 0;
    const cartItems = user.cart.map(item => {
      const game = item.gameId as any;
      const subtotal = game.price * item.quantity;
      total += subtotal;
      
      return {
        game: {
          id: game._id,
          title: game.title,
          price: game.price,
          icon: game.icon,
          category: game.category
        },
        quantity: item.quantity,
        subtotal
      };
    });

    res.json({
      success: true,
      data: {
        items: cartItems,
        total,
        itemCount: user.cart.length
      }
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};

export const addToCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { gameId } = req.body;
    
    const game = await Game.findById(gameId);
    if (!game || !game.isActive) {
      res.status(404).json({
        success: false,
        message: 'Juego no encontrado o no disponible'
      });
      return;
    }
    
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
      return;
    }
    
    const alreadyOwned = user.gamesPurchased.includes(gameId);
    if (alreadyOwned) {
      res.status(400).json({
        success: false,
        message: 'Ya tienes este juego en tu carrito'
      });
      return;
    }
    
    const existingItem = user.cart.find(item => item.gameId.toString() === gameId);
    if (existingItem) {
      res.status(400).json({
        success: false,
        message: 'Juego ya está en tu carrito'
      });
      return;
    }
    
    user.cart.push({
      gameId,
      quantity: 1
    });
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Juego agregado al carrito exitosamente'
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al agregar al carrito'
    });
  }
};

export const removeFromCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { gameId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
      return;
    }
    
    user.cart = user.cart.filter(item => item.gameId.toString() !== gameId);
    await user.save();
    
    res.json({
      success: true,
      message: 'Juego eliminado del carrito exitosamente'
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al eliminar del carrito'
    });
  }
};

export const clearCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }
    
    user.cart = [];
    await user.save();
    
    res.json({
      success: true,
      message: 'Carrito eliminado exitosamente'
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al eliminar el carrito'
    });
  }
};