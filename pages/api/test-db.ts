import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import Game from '@/models/Game';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await connectDB();
    console.log('✅ Database connected successfully');
    
    // Try to find all games
    const games = await Game.find({});
    console.log('📊 Found games:', games.length);
    
    res.status(200).json({ 
      success: true, 
      message: 'Database connection successful',
      gamesCount: games.length,
      games: games.map(g => ({ code: g.code, players: g.players.length }))
    });
  } catch (error) {
    console.error('❌ Database test failed:', error);
    res.status(500).json({ 
      success: false, 
      error: (error as Error).message 
    });
  }
}