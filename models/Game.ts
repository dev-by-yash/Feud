import mongoose, { Schema, Document } from 'mongoose';
import { Game as GameType, Team, Player, Question, GameState } from '@/types/game';

interface GameDocument extends Omit<GameType, 'id'>, Document {}

const AnswerSchema = new Schema({
  text: { type: String, required: true },
  points: { type: Number, required: true },
  revealed: { type: Boolean, default: false }
});

const QuestionSchema = new Schema({
  id: { type: String, required: true },
  question: { type: String, required: true },
  answers: [AnswerSchema],
  round: { type: Number, required: true }
});

const TeamSchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  score: { type: Number, default: 0 },
  strikes: { type: Number, default: 0 }
});

const PlayerSchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  teamId: { type: String, default: '' },
  isConnected: { type: Boolean, default: true }
});

const GameSchema = new Schema({
  code: { type: String, required: true, unique: true },
  hostId: { type: String, required: true },
  teams: [TeamSchema],
  players: [PlayerSchema],
  questions: [QuestionSchema],
  currentQuestionIndex: { type: Number, default: 0 },
  currentRound: { type: Number, default: 1 },
  totalRounds: { type: Number, default: 3 },
  questionsPerRound: { type: Number, default: 3 },
  gameState: { 
    type: String, 
    enum: Object.values(GameState),
    default: GameState.WAITING 
  },
  currentTurn: { type: String, default: null },
  buzzedPlayer: { type: String, default: null }
}, {
  timestamps: true
});

export default mongoose.models.Game || mongoose.model<GameDocument>('Game', GameSchema);