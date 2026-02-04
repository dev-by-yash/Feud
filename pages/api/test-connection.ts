import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import Question from '@/models/Question';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Disable caching
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  
  try {
    console.log('🔌 Testing database connection...');
    await connectDB();
    console.log('✅ Database connected');
    
    const questionCount = await Question.countDocuments();
    console.log('📊 Question count:', questionCount);
    
    res.status(200).json({ 
      success: true, 
      message: 'Database connection successful',
      questionCount,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}