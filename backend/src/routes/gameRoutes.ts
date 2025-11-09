import express from 'express';
import { body } from 'express-validator';
import { 
  getAllGames, 
  getGameById, 
  createGame, 
  updateGame, 
  deleteGame 
} from '../controllers/gameController';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

const gameValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Título debe tener entre 1 y 100 caracteres'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Descripción debe tener entre 10 y 2000 caracteres'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Precio debe ser un número positivo'),
  body('isFree')
    .optional()
    .isBoolean()
    .withMessage('isFree debe ser un valor booleano'),
  body('icon')
    .trim()
    .isURL()
    .withMessage('Icono debe ser una URL válida'),
  body('category')
    .isMongoId()
    .withMessage('Categoría debe ser un ID de MongoDB válido'),
  body('developer')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Desarrollador debe tener entre 1 y 50 caracteres'),
  body('gameUrl')
    .trim()
    .isURL()
    .withMessage('Game URL debe ser una URL válida')
];

router.get('/', getAllGames);
router.get('/:id', getGameById);

router.post('/', authenticate, authorize('admin'), gameValidation, createGame);
router.put('/:id', authenticate, authorize('admin'), updateGame);
router.delete('/:id', authenticate, authorize('admin'), deleteGame);

export default router;