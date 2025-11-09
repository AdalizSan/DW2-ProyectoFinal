import express from 'express';
import { body } from 'express-validator';
import { 
  createOrder, 
  getUserOrders, 
  getOrderById, 
  simulatePayment 
} from '../controllers/orderController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.use(authenticate);

const paymentValidation = [
  body('paymentMethod')
    .isIn(['credit_card', 'paypal', 'stripe'])
    .withMessage('Método de pago inválido. Debe ser credit_card, paypal, o stripe')
];

const simulatePaymentValidation = [
  body('cardNumber')
    .isCreditCard()
    .withMessage('Número de tarjeta inválido'),
  body('expiryDate')
    .matches(/^(0[1-9]|1[0-2])\/\d{2}$/)
    .withMessage('Fecha de expiración inválida. Debe ser en formato MM/YY'),
  body('cvv')
    .isLength({ min: 3, max: 4 })
    .isNumeric()
    .withMessage('CVV inválido. Debe ser 3 o 4 dígitos numéricos'),
  body('cardholderName')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Nombre del titular de la tarjeta es requerido')   
];

router.get('/', getUserOrders);
router.get('/:id', getOrderById);
router.post('/create', paymentValidation, createOrder);
router.post('/simulate-payment', simulatePaymentValidation, simulatePayment);

export default router;