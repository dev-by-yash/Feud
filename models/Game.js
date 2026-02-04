const mongoose = require('mongoose');

const GameState = {
  WAITING: 'waiting',
  TEAM_SELECTION: 'team_selection',
  PLAYING: 'playing',
  QUESTION_REVEAL: 'question_reveal',
  ANSWER_REVEAL: 'answer_reveal',
  ROUND_END: 'round_end',
  GAME_END: 'game_end'
};

const AnswerSchema = new mongoose.Schema({
  text: { type: String, required: true },
  points: { type: Number, required: true },
  revealed: { type: Boolean, default: false }
});

const QuestionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  question: { type: String, required: true },
  answers: [AnswerSchema],
  round: { type: Number, required: true }
});

const TeamSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  score: { type: Number, default: 0 },
  strikes: { type: Number, default: 0 }
});

const PlayerSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  teamId: { type: String, default: '' },
  isConnected: { type: Boolean, default: true }
});

const GameSchema = new mongoose.Schema({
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

module.exports = mongoose.models.Game || mongoose.model('Game', GameSchema);