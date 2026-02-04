export interface Question {
  id: string;
  question: string;
  answers: Answer[];
  round: number;
}

export interface Answer {
  text: string;
  points: number;
  revealed: boolean;
}

export interface Team {
  id: string;
  name: string;
  score: number;
  strikes: number;
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  isConnected: boolean;
}

export interface Game {
  id: string;
  code: string;
  hostId: string;
  teams: Team[];
  players: Player[];
  questions: Question[];
  currentQuestionIndex: number;
  currentRound: number;
  totalRounds: number;
  questionsPerRound: number;
  gameState: GameState;
  currentTurn: string | null; // team id
  buzzedPlayer: string | null; // player id
  createdAt: Date;
  updatedAt: Date;
}

export enum GameState {
  WAITING = 'waiting',
  TEAM_SELECTION = 'team_selection',
  PLAYING = 'playing',
  QUESTION_REVEAL = 'question_reveal',
  ANSWER_REVEAL = 'answer_reveal',
  ROUND_END = 'round_end',
  GAME_END = 'game_end'
}

export interface BuzzerEvent {
  playerId: string;
  playerName: string;
  teamId: string;
  timestamp: number;
}

export interface SocketEvents {
  // Host events
  'create-game': () => void;
  'start-game': (gameCode: string) => void;
  'reveal-answer': (gameCode: string, answerIndex: number) => void;
  'next-question': (gameCode: string) => void;
  'assign-teams': (gameCode: string, assignments: { playerId: string; teamId: string }[]) => void;
  'reset-buzzers': (gameCode: string) => void;
  'add-strike': (gameCode: string, teamId: string) => void;
  'award-points': (gameCode: string, teamId: string, points: number) => void;
  
  // Player events
  'join-game': (gameCode: string, playerName: string) => void;
  'buzz': (gameCode: string, playerId: string) => void;
  
  // Common events
  'game-created': (game: Game) => void;
  'game-updated': (game: Game) => void;
  'player-joined': (player: Player) => void;
  'buzzer-pressed': (buzzerEvent: BuzzerEvent) => void;
  'error': (message: string) => void;
}