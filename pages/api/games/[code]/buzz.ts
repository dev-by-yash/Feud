import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import Game from '@/models/Game';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();
    
    const { code } = req.query;
    const { playerId } = req.body;

    console.log('🔔 REST API: Player buzzing:', { code, playerId });

    if (!code || !playerId) {
      return res.status(400).json({ error: 'Game code and player ID are required' });
    }

    const game = await Game.findOne({ code: code });
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    if (game.buzzedPlayer) {
      return res.status(400).json({ error: 'Someone already buzzed' });
    }

    const player = game.players.find(p => p.id === playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    game.buzzedPlayer = playerId;
    const updatedGame = await game.save();

    console.log('✅ REST API: Buzz registered successfully');

    res.status(200).json({
      success: true,
      buzzedPlayer: {
        id: playerId,
        name: player.name,
        teamId: player.teamId
      },
      game: {
        ...updatedGame.toObject(),
        id: updatedGame._id.toString()
      }
    });

  } catch (error) {
    console.error('❌ REST API Buzz Error:', error);
    res.status(500).json({ error: 'Failed to register buzz' });
  }
}