import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import Game from '../models/Game';
import Category from '../models/Category';
import { AuthRequest } from '../middleware/auth';

export const getAllGames = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      category, 
      search, 
      sortBy = 'createdAt',
      sortOrder = 'desc',
      isFree
    } = req.query;

    const query: any = { isActive: true };
    
    if (category) {
      const categoryDoc = await Category.findOne({ name: category });
      if (categoryDoc) {
        query.category = categoryDoc._id;
      }
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search as string, 'i')] } }
      ];
    }
    
    if (isFree === 'true') {
      query.isFree = true;
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const sortObj: any = {};
    sortObj[sortBy as string] = sortOrder === 'desc' ? -1 : 1;

    const games = await Game.find(query)
      .populate('category', 'name icon color')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    const total = await Game.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        games,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1
        }
      }
    });
  } catch (error) {
    console.error('Get games error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};

export const getGameById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const game = await Game.findById(id)
      .populate('category', 'name icon color description');
    
    if (!game) {
      res.status(404).json({
        success: false,
        message: 'Juego no encontrado'  
      });
      return;
    }

    res.json({
      success: true,
      data: game
    });
  } catch (error) {
    console.error('Get game error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};

export const createGame = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        message: 'Errores de validación', 
        errors: errors.array()
      });
      return;
    }

    const gameData = req.body;
    
    const category = await Category.findById(gameData.category);
    if (!category) {
      res.status(400).json({
        success: false,
        message: 'Categoría no encontrada'
      });
      return;
    }

    const game = new Game(gameData);
    await game.save();

    await game.populate('category', 'name icon color');

    res.status(201).json({
      success: true,
      message: 'Juego creado exitosamente',
      data: game
    });
  } catch (error) {
    console.error('Create game error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};

export const updateGame = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (updateData.category) {
      const category = await Category.findById(updateData.category);
      if (!category) {
        res.status(400).json({
          success: false,
          message: 'Categoría no encontrada'
        });
        return;
      }
    }

    const game = await Game.findByIdAndUpdate(id, updateData, { 
      new: true,
      runValidators: true 
    }).populate('category', 'name icon color');

    if (!game) {
      res.status(404).json({
        success: false,
        message: 'Juego no encontrado'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Juego actualizado exitosamente',
      data: game
    });
  } catch (error) {
    console.error('Update game error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};

export const deleteGame = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const game = await Game.findByIdAndDelete(id);

    if (!game) {
      res.status(404).json({
        success: false,
        message: 'Juego no encontrado'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Juego eliminado exitosamente'
    });
  } catch (error) {
    console.error('Delete game error:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};