import mongoose, { Document, Schema } from 'mongoose';

export interface IOrder extends Document {
  user: mongoose.Types.ObjectId;
  games: [{
    game: mongoose.Types.ObjectId;
    quantity: number;
    price: number;
  }];
  totalAmount: number;
  paymentMethod: 'credit_card' | 'paypal' | 'stripe';
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentDetails: {
    transactionId?: string;
    paymentDate?: Date;
    cardLast4?: string;
  };
  orderStatus: 'pending' | 'processing' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Usuario es requerido']
  },
  games: [{
    game: {
      type: Schema.Types.ObjectId,
      ref: 'Game',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  totalAmount: {
    type: Number,
    required: [true, 'Total amount es requerido'],
    min: [0, 'Total amount no puede ser negativo']
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'paypal', 'stripe'],
    required: [true, 'Método de pago es requerido']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  paymentDetails: {
    transactionId: String,
    paymentDate: Date,
    cardLast4: String
  },
  orderStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'cancelled'],
    default: 'pending'
  }
}, {
  timestamps: true
});

orderSchema.index({ user: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ orderStatus: 1 });

export default mongoose.model<IOrder>('Order', orderSchema);