import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Ranking from '../models/Ranking';
import User from '../models/User';
import Game from '../models/Game';

export const getGameRankings = async (req: Request, res: Response): Promise<void> => {
  try {
    const { gameId } = req.params;
    const { limit = 10 } = req.query;
    
    const game = await Game.findById(gameId);
    if (!game) {
      res.status(404).json({
        success: false,
        message: 'Juego no encontrado'
      });
      return;
    }
    
    const limitNum = parseInt(limit as string);
    
    const rankings = await Ranking.find({ game: gameId })
      .populate('user', 'fullName avatar')
      .sort({ score: -1 })
      .limit(limitNum);
    
    const formattedRankings = rankings.map((ranking, index) => ({
      rank: index + 1,
      user: {
        id: (ranking.user as any)._id,
        fullName: (ranking.user as any).fullName,
        avatar: (ranking.user as any).avatar
      },
      score: ranking.score,
      timeSpent: ranking.timeSpent,
      levelReached: ranking.levelReached,
      achievements: ranking.achievements
    }));
    
    res.json({
      success: true,
      data: {
        game: {
          id: game._id,
          title: game.title,
          icon: game.icon
        },
        rankings: formattedRankings,
        totalPlayers: await Ranking.countDocuments({ game: gameId })
      }
    });
  } catch (error) {
    console.error('Error obteniendo puntuaciones del juego:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener puntuaciones'
    });
  }
};

export const updateUserScore = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { gameId, score, timeSpent, levelReached, achievements } = req.body;
    
    const game = await Game.findById(gameId);
    if (!game) {
      res.status(404).json({
        success: false,
        message: 'Juego no encontrado'  
      });
      return;
    }
    
    const user = await User.findById(userId);
    if (!user || !user.gamesPurchased.includes(gameId)) {
      res.status(403).json({
        success: false,
        message: 'Usuario no tiene permiso para actualizar este juego'
      });
      return;
    }
    
    let ranking = await Ranking.findOne({ user: userId, game: gameId });
    
    if (ranking) {
      if (score > ranking.score) {
        ranking.score = score;
        ranking.timeSpent = timeSpent || ranking.timeSpent;
        ranking.levelReached = levelReached || ranking.levelReached;
        if (achievements && achievements.length > 0) {
          ranking.achievements = [...new Set([...ranking.achievements, ...achievements])];
        }
      }
    } else {
      ranking = new Ranking({
        user: userId,
        game: gameId,
        score,
        timeSpent: timeSpent || 0,
        levelReached: levelReached || 1,
        achievements: achievements || []
      });
    }
    
    await ranking.save();
    
    const higherScores = await Ranking.countDocuments({ 
      game: gameId, 
      score: { $gt: score } 
    });
    const userRank = higherScores + 1;
    
    res.json({
      success: true,
      message: 'Puntuación actualizada exitosamente',
      data: {
        score: ranking.score,
        rank: userRank,
        levelReached: ranking.levelReached,
        achievements: ranking.achievements
      }
    });
  } catch (error) {
    console.error('Error actualizando puntuación del usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al actualizar puntuación'
    });
  }
};

export const getUserRankings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    
    const rankings = await Ranking.find({ user: userId })
      .populate('game', 'title icon')
      .sort({ score: -1 });
    const userRankings = await Promise.all(
      rankings.map(async (ranking) => {
        const higherScores = await Ranking.countDocuments({ 
          game: ranking.game, 
          score: { $gt: ranking.score } 
        });
        const rank = higherScores + 1;
        
        return {
          game: {
            id: (ranking.game as any)._id,
            title: (ranking.game as any).title,
            icon: (ranking.game as any).icon
          },
          score: ranking.score,
          rank,
          timeSpent: ranking.timeSpent,
          levelReached: ranking.levelReached,
          achievements: ranking.achievements
        };
      })
    );
    
    res.json({
      success: true,
      data: userRankings
    });
  } catch (error) {
    console.error('Error obteniendo puntuaciones del usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener puntuaciones del usuario'
    });
  }
};