import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import Game from '@/models/Game';
import { generatePlayerId } from '@/lib/gameUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();
    
    const { code } = req.query;
    const { playerName } = req.body;

    console.log('🎮 REST API: Player joining game:', { code, playerName });

    if (!code || !playerName) {
      return res.status(400).json({ error: 'Game code and player name are required' });
    }

    const game = await Game.findOne({ code: code });
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const playerId = generatePlayerId();
    const newPlayer = {
      id: playerId,
      name: playerName,
      teamId: '',
      isConnected: true
    };

    game.players.push(newPlayer);
    const updatedGame = await game.save();

    console.log('✅ REST API: Player added successfully');

    res.status(200).json({
      success: true,
      player: newPlayer,
      game: {
        ...updatedGame.toObject(),
        id: updatedGame._id.toString()
      }
    });

  } catch (error) {
    console.error('❌ REST API Error:', error);
    res.status(500).json({ error: 'Failed to join game' });
  }
}