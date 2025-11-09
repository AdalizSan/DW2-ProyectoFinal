import mongoose, { Document, Schema } from 'mongoose';

export interface IGame extends Document {
  title: string;
  description: string;
  price: number;
  isFree: boolean;
  icon: string;
  images: string[];
  category: mongoose.Types.ObjectId;
  developer: string;
  releaseDate: Date;
  rating: number;
  downloadCount: number;
  gameUrl: string;
  isActive: boolean;
  systemRequirements: {
    minimum: string;
    recommended: string;
  };
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const gameSchema = new Schema<IGame>({
  title: {
    type: String,
    required: [true, 'Título es requerido'],
    unique: true,
    trim: true,
    maxlength: [100, 'Título no puede exceder 100 caracteres']
  },
  description: {
    type: String,
    required: [true, 'Descripción es requerida'],
    maxlength: [2000, 'Descripción no puede exceder 2000 caracteres']
  },
  price: {
    type: Number,
    required: [true, 'Precio es requerido'],
    min: [0, 'Precio no puede ser negativo'],
    default: 0
  },
  isFree: {
    type: Boolean,
    default: false
  },
  icon: {
    type: String,
    required: [true, 'Icono es requerido']
  },
  images: [{
    type: String
  }],
  category: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Categoría es requerida']
  },
  developer: {
    type: String,
    required: [true, 'Desarrollador es requerido'],
    trim: true,
    maxlength: [50, 'Desarrollador no puede exceder 50 caracteres']
  },
  releaseDate: {
    type: Date,
    default: Date.now
  },
  rating: {
    type: Number,
    min: [0, 'Rating no puede ser menor a 0'],
    max: [5, 'Rating no puede exceder 5'],    
    default: 0
  },
  downloadCount: {
    type: Number,
    default: 0,
    min: 0
  },
  gameUrl: {
    type: String,
    required: [true, 'URL juego es requerida']    
  },
  isActive: {
    type: Boolean,
    default: true
  },
  systemRequirements: {
    minimum: {
      type: String,
      default: 'No requisitos mínimos especificados'
    },
    recommended: {
      type: String,
      default: 'No requisitos recomendados especificados'
    }
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

gameSchema.pre('save', function(next) {
  if (this.isFree) {
    this.price = 0;
  }
  next();
});

gameSchema.index({ title: 1 });
gameSchema.index({ category: 1 });
gameSchema.index({ isActive: 1 });

export default mongoose.model<IGame>('Game', gameSchema);