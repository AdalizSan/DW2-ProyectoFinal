import express from 'express';
import { body } from 'express-validator';
import { 
  getCart, 
  addToCart, 
  removeFromCart, 
  clearCart 
} from '../controllers/cartController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.use(authenticate);

const addToCartValidation = [
  body('gameId')
    .isMongoId()
    .withMessage('Game ID debe ser un ID de MongoDB válido')
];

router.get('/', getCart);
router.post('/add', addToCartValidation, addToCart);
router.delete('/remove/:gameId', removeFromCart);
router.delete('/clear', clearCart);

export default router;