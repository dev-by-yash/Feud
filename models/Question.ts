import mongoose, { Schema, Document } from 'mongoose';

interface QuestionDocument extends Document {
  question: string;
  answers: {
    text: string;
    points: number;
  }[];
  round: number;
  category?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AnswerSchema = new Schema({
  text: { type: String, required: true },
  points: { type: Number, required: true }
});

const QuestionSchema = new Schema({
  question: { type: String, required: true },
  answers: [AnswerSchema],
  round: { type: Number, required: true, min: 1, max: 3 },
  category: { type: String, default: 'General' },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

export default mongoose.models.Question || mongoose.model<QuestionDocument>('Question', QuestionSchema);