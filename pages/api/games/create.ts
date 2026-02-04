import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import Game from '@/models/Game';
import Question from '@/models/Question';
import { generateGameCode, generatePlayerId, generateTeamId } from '@/lib/gameUtils';
import { GameState } from '@/types/game';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('🎯 Creating game via REST API...');
    await connectDB();
    
    const gameCode = generateGameCode();
    const hostId = generatePlayerId();
    
    console.log('📝 Generated game code:', gameCode);
    
    // Get questions from database
    const dbQuestions = await Question.find({ isActive: true }).sort({ round: 1, createdAt: 1 });
    console.log('📊 Found questions in DB:', dbQuestions.length);
    
    // Convert to game format
    const gameQuestions = dbQuestions.map((q, index) => ({
      id: `q${index + 1}`,
      question: q.question,
      answers: q.answers.map(a => ({ ...a, revealed: false })),
      round: q.round
    }));
    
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
      questions: gameQuestions,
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
    
    res.status(200).json({
      success: true,
      game: {
        ...savedGame.toObject(),
        id: savedGame._id.toString(),
        hostId
      }
    });

  } catch (error) {
    console.error('❌ Error creating game via REST:', error);
    res.status(500).json({ error: 'Failed to create game: ' + (error as Error).message });
  }
}