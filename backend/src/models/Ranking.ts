import mongoose, { Document, Schema } from 'mongoose';

export interface IRanking extends Document {
  user: mongoose.Types.ObjectId;
  game: mongoose.Types.ObjectId;
  score: number;
  timeSpent: number; 
  levelReached: number;
  achievements: string[];
  createdAt: Date;
  updatedAt: Date;
}

const rankingSchema = new Schema<IRanking>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Usuario es requerido']
  },
  game: {
    type: Schema.Types.ObjectId,
    ref: 'Game',
    required: [true, 'Juego es requerido']
  },
  score: {
    type: Number,
    required: [true, 'Puntuación es requerida'],
    min: [0, 'Puntuación no puede ser negativa'],
    default: 0
  },
  timeSpent: {
    type: Number,
    required: [true, 'Tiempo jugado es requerido'],
    min: [0, 'Tiempo jugado no puede ser negativo'],
    default: 0
  },
  levelReached: {
    type: Number,
    default: 1,
    min: 1
  },
  achievements: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

rankingSchema.index({ user: 1, game: 1 }, { unique: true });
rankingSchema.index({ game: 1, score: -1 });
rankingSchema.index({ score: -1 });

export default mongoose.model<IRanking>('Ranking', rankingSchema);