import mongoose, { Document, Schema } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  description: string;
  icon: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>({
  name: {
    type: String,
    required: [true, 'Nombre categoría es requerido'],
    unique: true,
    trim: true,
    maxlength: [30, 'Nombre categoría no puede exceder 30 caracteres']
  },
  description: {
    type: String,
    required: [true, 'Descripción categoría es requerida'],
    maxlength: [200, 'Descripción categoría no puede exceder 200 caracteres']
  },
  icon: {
    type: String,
    required: [true, 'Icono categoría es requerido']
  },
  color: {
    type: String,
    required: [true, 'Color categoría es requerido'],
    match: [/^#[0-9A-F]{6}$/i, 'Por favor ingrese un color hexadecimal válido']
  }
}, {
  timestamps: true
});

categorySchema.index({ name: 1 });

export default mongoose.model<ICategory>('Category', categorySchema);