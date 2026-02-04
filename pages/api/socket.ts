import { NextApiRequest, NextApiResponse } from 'next';
import { Server as ServerIO } from 'socket.io';
import { Server as NetServer } from 'http';
import connectDB from '@/lib/mongodb';
import Game from '@/models/Game';
import { generateGameCode, generatePlayerId, generateTeamId } from '@/lib/gameUtils';
import { generateGameQuestions } from '@/lib/gameQuestions';
import { GameState } from '@/types/game';

export const config = {
  api: {
    bodyParser: false,
  },
};

const SocketHandler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (res.socket.server.io) {
    console.log('✅ Socket is already running');
    res.end();
    return;
  }

  console.log('🚀 Socket is initializing');
  const httpServer: NetServer = res.socket.server as any;
  const io = new ServerIO(httpServer, {
    path: '/api/socket',
    addTrailingSlash: false,
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  res.socket.server.io = io;

  // Connect to MongoDB once
  try {
    await connectDB();
    console.log('✅ MongoDB connected for Socket.IO');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
  }

  io.on('connection', (socket) => {
    console.log('🔌 New client connected:', socket.id);

    // Join room for real-time updates (after REST API join)
    socket.on('join-room', (gameCode) => {
      console.log('🏠 Client joining room for updates:', gameCode);
      socket.join(`game-${gameCode}`);
      socket.emit('room-joined', { gameCode });
    });

    // Create game (host only) - Original method
    socket.on('create-game', async () => {
      console.log('🎯 Creating new game with default questions...');
      try {
        await connectDB();
        
        const gameCode = generateGameCode();
        const hostId = generatePlayerId();
        const questions = generateGameQuestions();
        
        console.log('📝 Generated game code:', gameCode);
        
        const team1Id = generateTeamId();
        const team2Id = generateTeamId();
        
        const newGame = new Game({
          code: gameCode,
          hostId,
          teams: [
            { id: team1Id, name: 'Team Alpha', score: 0, strikes: 0 },
            { id: team2Id, name: 'Team Beta', score: 0, strikes: 0 }
          ],
          players: [],
          questions,
          currentQuestionIndex: 0,
          currentRound: 1,
          totalRounds: 3,
          questionsPerRound: 3,
          gameState: GameState.WAITING,
          currentTurn: null,
          buzzedPlayer: null
        });

        const savedGame = await newGame.save();
        console.log('✅ Game saved to database with ID:', savedGame._id);
        
        socket.join(`game-${gameCode}`);
        socket.join(`host-${gameCode}`);
        
        const gameResponse = {
          ...savedGame.toObject(),
          id: savedGame._id.toString(),
          hostId
        };
        
        console.log('📤 Sending game-created event');
        socket.emit('game-created', gameResponse);
        
      } catch (error) {
        console.error('❌ Error creating game:', error);
        socket.emit('error', 'Failed to create game: ' + (error as Error).message);
      }
    });

    // Create game with questions from database (host only)
    socket.on('create-game-with-questions', async (questions) => {
      console.log('🎯 RECEIVED create-game-with-questions event with', questions?.length, 'questions');
      console.log('📋 Questions preview:', questions?.slice(0, 2));
      
      try {
        await connectDB();
        console.log('✅ Database connected for game creation');
        
        const gameCode = generateGameCode();
        const hostId = generatePlayerId();
        
        console.log('📝 Generated game code:', gameCode, 'hostId:', hostId);
        
        const team1Id = generateTeamId();
        const team2Id = generateTeamId();
        
        // Convert database questions to game format
        const gameQuestions = questions.map((q, index) => ({
          id: `q${index + 1}`,
          question: q.question,
          answers: q.answers.map(a => ({ ...a, revealed: false })),
          round: q.round
        }));
        
        console.log('🔄 Converted questions for game:', gameQuestions.length);
        
        const newGame = new Game({
          code: gameCode,
          hostId,
          teams: [
            { id: team1Id, name: 'Team Alpha', score: 0, strikes: 0 },
            { id: team2Id, name: 'Team Beta', score: 0, strikes: 0 }
          ],
          players: [],
          questions: gameQuestions,
          currentQuestionIndex: 0,
          currentRound: 1,
          totalRounds: 3,
          questionsPerRound: 3,
          gameState: GameState.WAITING,
          currentTurn: null,
          buzzedPlayer: null
        });

        console.log('💾 Saving game to database...');
        const savedGame = await newGame.save();
        console.log('✅ Game saved to database with ID:', savedGame._id);
        
        socket.join(`game-${gameCode}`);
        socket.join(`host-${gameCode}`);
        console.log('🏠 Socket joined rooms for game:', gameCode);
        
        const gameResponse = {
          ...savedGame.toObject(),
          id: savedGame._id.toString(),
          hostId
        };
        
        console.log('📤 Sending game-created event to client');
        socket.emit('game-created', gameResponse);
        console.log('✅ Game creation process completed successfully');
        
      } catch (error) {
        console.error('❌ Error creating game with questions:', error);
        console.error('❌ Error stack:', error.stack);
        socket.emit('error', 'Failed to create game: ' + (error as Error).message);
      }
    });

    // Join game (player) - FIXED VERSION
    socket.on('join-game', async (gameCode, playerName) => {
      console.log('👤 RECEIVED join-game event:', { gameCode, playerName, socketId: socket.id });
      
      // Immediate acknowledgment
      socket.emit('join-game-received', { gameCode, playerName });
      
      try {
        await connectDB();
        console.log('🔍 Looking for game with code:', gameCode);
        
        const game = await Game.findOne({ code: gameCode });
        console.log('🔍 Game lookup result:', game ? `Found game with ${game.players.length} players` : 'Not found');
        
        if (!game) {
          console.log('❌ Game not found:', gameCode);
          socket.emit('error', 'Game not found');
          return;
        }

        console.log('✅ Game found, adding player...');
        const playerId = generatePlayerId();
        const newPlayer = {
          id: playerId,
          name: playerName,
          teamId: '',
          isConnected: true
        };

        game.players.push(newPlayer);
        const updatedGame = await game.save();
        console.log('✅ Player added to game, total players now:', updatedGame.players.length);

        socket.join(`game-${gameCode}`);
        console.log('✅ Socket joined game room:', `game-${gameCode}`);
        
        const gameResponse = {
          ...updatedGame.toObject(),
          id: updatedGame._id.toString()
        };
        
        console.log('📤 Sending player-joined event');
        socket.emit('player-joined', { ...newPlayer, gameCode });
        
        console.log('📤 Broadcasting game-updated to room');
        io.to(`game-${gameCode}`).emit('game-updated', gameResponse);
        
        console.log('✅ Join game process completed successfully');
        
      } catch (error) {
        console.error('❌ Error in join-game:', error);
        socket.emit('error', 'Failed to join game: ' + (error as Error).message);
      }
    });

    // Assign teams (host only)
    socket.on('assign-teams', async (gameCode, assignments) => {
      console.log('👥 Assigning teams:', { gameCode, assignments });
      try {
        await connectDB();
        
        const game = await Game.findOne({ code: gameCode });
        if (!game) {
          socket.emit('error', 'Game not found');
          return;
        }

        assignments.forEach(assignment => {
          const player = game.players.find(p => p.id === assignment.playerId);
          if (player) {
            player.teamId = assignment.teamId;
          }
        });

        game.gameState = GameState.PLAYING;
        await game.save();

        io.to(`game-${gameCode}`).emit('game-updated', {
          ...game.toObject(),
          id: game._id.toString()
        });
        
      } catch (error) {
        console.error('❌ Error assigning teams:', error);
        socket.emit('error', 'Failed to assign teams');
      }
    });

    // Buzz (player)
    socket.on('buzz', async (gameCode, playerId) => {
      console.log('🔔 Player buzzing:', { gameCode, playerId });
      try {
        await connectDB();
        
        const game = await Game.findOne({ code: gameCode });
        if (!game) {
          socket.emit('error', 'Game not found');
          return;
        }

        if (game.buzzedPlayer) {
          socket.emit('error', 'Someone already buzzed');
          return;
        }

        const player = game.players.find(p => p.id === playerId);
        if (!player) {
          socket.emit('error', 'Player not found');
          return;
        }

        game.buzzedPlayer = playerId;
        await game.save();

        const buzzerEvent = {
          playerId,
          playerName: player.name,
          teamId: player.teamId,
          timestamp: Date.now()
        };

        console.log('📤 Broadcasting buzzer-pressed');
        io.to(`game-${gameCode}`).emit('buzzer-pressed', buzzerEvent);
        io.to(`game-${gameCode}`).emit('game-updated', {
          ...game.toObject(),
          id: game._id.toString()
        });
        
      } catch (error) {
        console.error('❌ Error processing buzz:', error);
        socket.emit('error', 'Failed to process buzz');
      }
    });

    // Reset buzzers (host only)
    socket.on('reset-buzzers', async (gameCode) => {
      console.log('🔄 Resetting buzzers for game:', gameCode);
      try {
        await connectDB();
        
        const game = await Game.findOne({ code: gameCode });
        if (!game) {
          socket.emit('error', 'Game not found');
          return;
        }

        game.buzzedPlayer = null;
        await game.save();

        io.to(`game-${gameCode}`).emit('game-updated', {
          ...game.toObject(),
          id: game._id.toString()
        });
        
      } catch (error) {
        console.error('❌ Error resetting buzzers:', error);
        socket.emit('error', 'Failed to reset buzzers');
      }
    });

    // Reveal answer (host only)
    socket.on('reveal-answer', async (gameCode, answerIndex) => {
      console.log('👁️ Revealing answer:', { gameCode, answerIndex });
      try {
        await connectDB();
        
        const game = await Game.findOne({ code: gameCode });
        if (!game) {
          socket.emit('error', 'Game not found');
          return;
        }

        const currentQuestion = game.questions[game.currentQuestionIndex];
        if (currentQuestion && currentQuestion.answers[answerIndex]) {
          currentQuestion.answers[answerIndex].revealed = true;
          await game.save();

          io.to(`game-${gameCode}`).emit('game-updated', {
            ...game.toObject(),
            id: game._id.toString()
          });
        }
        
      } catch (error) {
        console.error('❌ Error revealing answer:', error);
        socket.emit('error', 'Failed to reveal answer');
      }
    });

    // Award points (host only)
    socket.on('award-points', async (gameCode, teamId, points) => {
      console.log('🏆 Awarding points:', { gameCode, teamId, points });
      try {
        await connectDB();
        
        const game = await Game.findOne({ code: gameCode });
        if (!game) {
          socket.emit('error', 'Game not found');
          return;
        }

        const team = game.teams.find(t => t.id === teamId);
        if (team) {
          team.score += points;
          await game.save();

          io.to(`game-${gameCode}`).emit('game-updated', {
            ...game.toObject(),
            id: game._id.toString()
          });
        }
        
      } catch (error) {
        console.error('❌ Error awarding points:', error);
        socket.emit('error', 'Failed to award points');
      }
    });

    // Add strike (host only)
    socket.on('add-strike', async (gameCode, teamId) => {
      console.log('❌ Adding strike:', { gameCode, teamId });
      try {
        await connectDB();
        
        const game = await Game.findOne({ code: gameCode });
        if (!game) {
          socket.emit('error', 'Game not found');
          return;
        }

        const team = game.teams.find(t => t.id === teamId);
        if (team && team.strikes < 3) {
          team.strikes += 1;
          await game.save();

          io.to(`game-${gameCode}`).emit('game-updated', {
            ...game.toObject(),
            id: game._id.toString()
          });
        }
        
      } catch (error) {
        console.error('❌ Error adding strike:', error);
        socket.emit('error', 'Failed to add strike');
      }
    });

    // Next question (host only)
    socket.on('next-question', async (gameCode) => {
      console.log('➡️ Moving to next question:', gameCode);
      try {
        await connectDB();
        
        const game = await Game.findOne({ code: gameCode });
        if (!game) {
          socket.emit('error', 'Game not found');
          return;
        }

        game.teams.forEach(team => {
          team.strikes = 0;
        });

        game.currentQuestionIndex += 1;
        game.buzzedPlayer = null;

        const questionsInCurrentRound = game.questions.filter(q => q.round === game.currentRound).length;
        const currentRoundQuestionIndex = game.currentQuestionIndex % questionsInCurrentRound;
        
        if (currentRoundQuestionIndex === 0 && game.currentQuestionIndex > 0) {
          game.currentRound += 1;
        }

        if (game.currentQuestionIndex >= game.questions.length) {
          game.gameState = GameState.GAME_END;
        }

        await game.save();

        io.to(`game-${gameCode}`).emit('game-updated', {
          ...game.toObject(),
          id: game._id.toString()
        });
        
      } catch (error) {
        console.error('❌ Error moving to next question:', error);
        socket.emit('error', 'Failed to move to next question');
      }
    });

    socket.on('disconnect', () => {
      console.log('🔌 Client disconnected:', socket.id);
    });
  });

  console.log('✅ Socket.IO server initialized successfully');
  res.end();
};

export default SocketHandler;