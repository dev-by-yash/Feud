'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Game, GameState, Player, BuzzerEvent } from '@/types/game';
import { Toaster, toast } from 'sonner';

export default function HostPage() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [selectedQuestions, setSelectedQuestions] = useState<any[]>([]);

  useEffect(() => {
    const socketInstance = io({
      path: '/api/socket',
      transports: ['websocket', 'polling'],
      timeout: 10000,
      forceNew: true
    });

    socketInstance.on('connect', () => {
      setIsConnected(true);
      console.log('✅ Host connected to server with ID:', socketInstance.id);
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
      console.log('❌ Host disconnected from server');
    });

    socketInstance.on('game-created', (gameData: Game) => {
      console.log('✅ Game created successfully:', gameData);
      setGame(gameData);
      toast.success(`Game created! Code: ${gameData.code}`);
    });

    socketInstance.on('game-updated', (gameData: Game) => {
      console.log('🔄 Game updated:', gameData);
      setGame(gameData);
    });

    socketInstance.on('buzzer-pressed', (buzzerEvent: BuzzerEvent) => {
      console.log('🔔 Buzzer pressed:', buzzerEvent);
      toast.info(`${buzzerEvent.playerName} buzzed!`);
    });

    socketInstance.on('error', (message: string) => {
      console.error('❌ Socket error:', message);
      toast.error(message);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('❌ Connection error:', error);
      toast.error('Failed to connect to server');
    });

    setSocket(socketInstance);

    // Load questions from database
    loadQuestions();

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const loadQuestions = async () => {
    try {
      console.log('🔄 Loading questions from API...');
      // Add cache-busting parameter
      const response = await fetch(`/api/questions?t=${Date.now()}`, {
        method: 'GET',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      console.log('📡 Questions API response status:', response.status);
      
      const data = await response.json();
      console.log('📊 Questions API response:', data);
      
      if (data.success && data.questions) {
        setSelectedQuestions(data.questions);
        console.log('✅ Questions loaded successfully:', data.questions.length);
        if (data.seeded) {
          toast.success(`Auto-seeded ${data.questions.length} questions!`);
        } else {
          toast.success(`Loaded ${data.questions.length} questions!`);
        }
      } else {
        console.error('❌ Failed to load questions:', data);
        toast.error('Failed to load questions: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('❌ Error loading questions:', error);
      toast.error('Error loading questions: ' + error.message);
    }
  };

  const seedQuestions = async () => {
    try {
      console.log('🌱 Seeding default questions...');
      const response = await fetch('/api/questions/seed', { method: 'POST' });
      const data = await response.json();
      
      if (data.success) {
        setSelectedQuestions(data.questions);
        console.log('✅ Questions seeded successfully:', data.questions.length);
        toast.success('Questions loaded successfully!');
      } else {
        console.error('❌ Failed to seed questions:', data);
        toast.error('Failed to load questions');
      }
    } catch (error) {
      console.error('❌ Error seeding questions:', error);
      toast.error('Failed to seed questions');
    }
  };

  const createGame = async () => {
    console.log('🎮 Create game button clicked');
    console.log('Socket connected:', isConnected);
    console.log('Socket instance:', !!socket);
    console.log('Questions loaded:', selectedQuestions.length);

    if (!socket) {
      console.error('❌ No socket connection');
      toast.error('Not connected to server');
      return;
    }

    if (!isConnected) {
      console.error('❌ Socket not connected');
      toast.error('Not connected to server');
      return;
    }

    try {
      toast.info('Creating game...');
      
      // Set a timeout to detect if server doesn't respond
      const timeout = setTimeout(() => {
        console.error('⏰ Game creation timeout - server not responding');
        toast.error('Server not responding. Please try again.');
      }, 10000);

      // Listen for game-created response (one-time listener)
      socket.once('game-created', (gameData) => {
        clearTimeout(timeout);
        console.log('✅ Received game-created response:', gameData);
      });

      // Listen for error response (one-time listener)
      socket.once('error', (errorMessage) => {
        clearTimeout(timeout);
        console.error('❌ Received error response:', errorMessage);
      });

      if (selectedQuestions.length > 0) {
        // Create game with questions from database
        console.log('📤 Emitting create-game-with-questions with', selectedQuestions.length, 'questions');
        socket.emit('create-game-with-questions', selectedQuestions);
      } else {
        // Fallback to default questions
        console.log('📤 Emitting create-game with default questions');
        socket.emit('create-game');
      }
      
    } catch (error) {
      console.error('❌ Error in createGame:', error);
      toast.error('Failed to create game');
    }
  };

  const assignTeams = () => {
    if (!game || !socket) return;

    const assignments = game.players.map((player, index) => ({
      playerId: player.id,
      teamId: game.teams[index % 2].id
    }));

    socket.emit('assign-teams', game.code, assignments);
    toast.success('Teams assigned! Game started!');
  };

  const revealAnswer = (answerIndex: number) => {
    if (!game || !socket) return;
    socket.emit('reveal-answer', game.code, answerIndex);
  };

  const awardPoints = (teamId: string, points: number) => {
    if (!game || !socket) return;
    socket.emit('award-points', game.code, teamId, points);
  };

  const addStrike = (teamId: string) => {
    if (!game || !socket) return;
    socket.emit('add-strike', game.code, teamId);
  };

  const resetBuzzers = () => {
    if (!game || !socket) return;
    socket.emit('reset-buzzers', game.code);
  };

  const nextQuestion = () => {
    if (!game || !socket) return;
    socket.emit('next-question', game.code);
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Connecting to server...</div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 text-center max-w-md w-full">
          <h1 className="text-3xl font-bold text-white mb-6">Host Feud.Exe</h1>
          
          <div className="mb-6">
            <p className="text-blue-200 mb-4">
              Questions loaded: <span className="font-bold text-green-300">{selectedQuestions.length}</span>
            </p>
            
            <div className="space-y-2">
              {selectedQuestions.length === 0 && (
                <button
                  onClick={seedQuestions}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg mb-2"
                >
                  📚 Load Default Questions
                </button>
              )}
              
              <button
                onClick={loadQuestions}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg"
              >
                🔄 Refresh Questions
              </button>
            </div>
          </div>

          <button
            onClick={createGame}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            🎮 Create New Game
          </button>
          
          <p className="text-blue-200 text-sm mt-4">
            {selectedQuestions.length === 0 
              ? 'Questions will be loaded automatically when creating game'
              : 'Ready to create game!'
            }
          </p>
        </div>
        <Toaster position="top-right" />
      </div>
    );
  }

  const currentQuestion = game.questions[game.currentQuestionIndex];
  const buzzedPlayer = game.players.find(p => p.id === game.buzzedPlayer);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white">Feud.Exe Host</h1>
              <p className="text-blue-200">Game Code: <span className="font-mono text-3xl font-bold text-yellow-300">{game.code}</span></p>
            </div>
            <div className="text-right">
              <p className="text-white">Round {game.currentRound} of {game.totalRounds}</p>
              <p className="text-blue-200">Question {game.currentQuestionIndex + 1} of {game.questions.length}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Players & Teams */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-xl font-bold text-white mb-4">Players ({game.players.length})</h2>
            
            {game.gameState === GameState.WAITING && (
              <div className="mb-4">
                <button
                  onClick={assignTeams}
                  disabled={game.players.length < 2}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors text-lg"
                >
                  🚀 Assign Teams & Start Game
                </button>
                <p className="text-blue-200 text-sm mt-2 text-center">
                  {game.players.length < 2 ? 'Need at least 2 players' : 'Ready to start!'}
                </p>
              </div>
            )}

            <div className="space-y-4">
              {game.teams.map((team) => (
                <div key={team.id} className="bg-white/10 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold text-white text-lg">{team.name}</h3>
                    <div className="text-yellow-300 font-bold text-2xl">{team.score} pts</div>
                  </div>
                  <div className="flex items-center mb-2">
                    <span className="text-red-400 mr-2">Strikes:</span>
                    {[...Array(3)].map((_, i) => (
                      <span key={i} className={`text-2xl ${i < team.strikes ? 'text-red-500' : 'text-gray-600'}`}>
                        ❌
                      </span>
                    ))}
                    <button
                      onClick={() => addStrike(team.id)}
                      className="ml-2 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                    >
                      +Strike
                    </button>
                  </div>
                  <div className="space-y-1">
                    {game.players
                      .filter(p => p.teamId === team.id)
                      .map(player => (
                        <div key={player.id} className={`text-sm p-2 rounded ${
                          player.id === game.buzzedPlayer ? 'bg-yellow-500 text-black font-bold' : 'text-blue-200'
                        }`}>
                          {player.name} {player.id === game.buzzedPlayer && '🔔'}
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Unassigned Players */}
            {game.players.filter(p => !p.teamId).length > 0 && (
              <div className="mt-4 bg-gray-700 rounded-lg p-4">
                <h4 className="font-bold text-white mb-2">Waiting to Join:</h4>
                {game.players
                  .filter(p => !p.teamId)
                  .map(player => (
                    <div key={player.id} className="text-gray-300 text-sm p-1">
                      {player.name}
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Current Question */}
          <div className="lg:col-span-2 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            {currentQuestion && (
              <>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white mb-4">{currentQuestion.question}</h2>
                  
                  {buzzedPlayer && (
                    <div className="bg-yellow-500 text-black p-4 rounded-lg mb-4">
                      <strong>{buzzedPlayer.name}</strong> buzzed in!
                      <button
                        onClick={resetBuzzers}
                        className="ml-4 bg-gray-700 hover:bg-gray-800 text-white px-3 py-1 rounded text-sm"
                      >
                        Reset Buzzers
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 mb-6">
                  {currentQuestion.answers.map((answer, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        answer.revealed
                          ? 'bg-green-500 border-green-400 text-white'
                          : 'bg-white/10 border-white/30 text-white hover:bg-white/20'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <span className="font-bold mr-3 text-2xl">{index + 1}.</span>
                          <span className={`text-xl ${answer.revealed ? 'block' : 'hidden'}`}>
                            {answer.text}
                          </span>
                          <span className={`text-xl text-gray-400 ${answer.revealed ? 'hidden' : 'block'}`}>
                            Hidden Answer
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-yellow-300 text-xl">{answer.points} pts</span>
                          {!answer.revealed && (
                            <button
                              onClick={() => revealAnswer(index)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-bold"
                            >
                              Reveal
                            </button>
                          )}
                          {answer.revealed && (
                            <div className="space-x-1">
                              {game.teams.map(team => (
                                <button
                                  key={team.id}
                                  onClick={() => awardPoints(team.id, answer.points)}
                                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-xs"
                                >
                                  → {team.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-center space-x-4">
                  <button
                    onClick={resetBuzzers}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                  >
                    🔄 Reset Buzzers
                  </button>
                  <button
                    onClick={nextQuestion}
                    disabled={game.currentQuestionIndex >= game.questions.length - 1}
                    className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                  >
                    {game.currentQuestionIndex >= game.questions.length - 1 ? '🏁 Game Complete!' : '➡️ Next Question'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}