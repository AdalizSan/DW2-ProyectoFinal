import express from 'express';
import { body } from 'express-validator';
import { 
  getGameRankings, 
  updateUserScore, 
  getUserRankings 
} from '../controllers/rankingController';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

router.get('/game/:gameId', getGameRankings);

router.get('/my-rankings', authenticate, getUserRankings);

const updateScoreValidation = [
  body('gameId')
    .isMongoId()
    .withMessage('ID juego inválido'),
  body('score')
    .isNumeric()
    .isInt({ min: 0 })
    .withMessage('Puntuación inválida. Debe ser un número no negativo'),
  body('timeSpent')
    .optional()
    .isNumeric()
    .isInt({ min: 0 })
    .withMessage('Tiempo transcurrido inválido. Debe ser un número no negativo'),
  body('levelReached')
    .optional()
    .isNumeric()
    .isInt({ min: 1 })
    .withMessage('Nivel alcanzado inválido. Debe ser un número positivo'),
  body('achievements')
    .optional()
    .isArray()
    .withMessage('Logros inválidos. Debe ser un array'),
  body('achievements.*')
    .isString()
    .withMessage('Cada logro debe ser una cadena de texto')
];

router.post('/update-score', authenticate, updateScoreValidation, updateUserScore);

export default router;