import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import Game from '@/models/Game';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();
    
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'Game code is required' });
    }

    const game = await Game.findOne({ code: code });
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    res.status(200).json({
      success: true,
      game: {
        ...game.toObject(),
        id: game._id.toString()
      }
    });

  } catch (error) {
    console.error('❌ REST API Error:', error);
    res.status(500).json({ error: 'Failed to get game' });
  }
}