import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import Question from '@/models/Question';

const defaultQuestions = [
  // Round 1
  {
    question: "Name something students do during boring lectures",
    answers: [
      { text: "Sleep", points: 40 },
      { text: "Use phone/social media", points: 30 },
      { text: "Doodle/draw", points: 15 },
      { text: "Chat with friends", points: 10 },
      { text: "Daydream", points: 5 }
    ],
    round: 1,
    category: "Student Life"
  },
  {
    question: "Name a popular programming language among students",
    answers: [
      { text: "Python", points: 35 },
      { text: "Java", points: 25 },
      { text: "C++", points: 20 },
      { text: "JavaScript", points: 15 },
      { text: "C", points: 5 }
    ],
    round: 1,
    category: "Technology"
  },
  {
    question: "Name something students eat during exam season",
    answers: [
      { text: "Instant noodles/Maggi", points: 40 },
      { text: "Coffee", points: 25 },
      { text: "Energy drinks", points: 15 },
      { text: "Chips/snacks", points: 10 },
      { text: "Pizza", points: 10 }
    ],
    round: 1,
    category: "Student Life"
  },
  
  // Round 2
  {
    question: "Name a social media platform students use most",
    answers: [
      { text: "Instagram", points: 35 },
      { text: "WhatsApp", points: 30 },
      { text: "YouTube", points: 20 },
      { text: "Twitter/X", points: 10 },
      { text: "Snapchat", points: 5 }
    ],
    round: 2,
    category: "Technology"
  },
  {
    question: "Name something students do to procrastinate studying",
    answers: [
      { text: "Watch Netflix/movies", points: 30 },
      { text: "Scroll social media", points: 25 },
      { text: "Play games", points: 20 },
      { text: "Clean room", points: 15 },
      { text: "Chat with friends", points: 10 }
    ],
    round: 2,
    category: "Student Life"
  },
  {
    question: "Name a popular IDE/code editor",
    answers: [
      { text: "VS Code", points: 45 },
      { text: "IntelliJ IDEA", points: 20 },
      { text: "Eclipse", points: 15 },
      { text: "Sublime Text", points: 10 },
      { text: "Atom", points: 10 }
    ],
    round: 2,
    category: "Technology"
  },
  
  // Round 3
  {
    question: "Name something students do right before an exam",
    answers: [
      { text: "Panic/stress", points: 35 },
      { text: "Last minute studying", points: 30 },
      { text: "Pray", points: 15 },
      { text: "Call friends for help", points: 10 },
      { text: "Give up", points: 10 }
    ],
    round: 3,
    category: "Student Life"
  },
  {
    question: "Name a popular tech company students want to work at",
    answers: [
      { text: "Google", points: 30 },
      { text: "Microsoft", points: 25 },
      { text: "Apple", points: 20 },
      { text: "Amazon", points: 15 },
      { text: "Meta/Facebook", points: 10 }
    ],
    round: 3,
    category: "Technology"
  },
  {
    question: "Name something students do during college fests",
    answers: [
      { text: "Dance", points: 30 },
      { text: "Take photos", points: 25 },
      { text: "Participate in events", points: 20 },
      { text: "Eat food", points: 15 },
      { text: "Bunk classes", points: 10 }
    ],
    round: 3,
    category: "Student Life"
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();
    
    // Clear existing questions
    await Question.deleteMany({});
    
    // Insert default questions
    const questions = await Question.insertMany(defaultQuestions);
    
    res.status(200).json({ 
      success: true, 
      message: `Seeded ${questions.length} questions successfully`,
      questions 
    });
  } catch (error) {
    console.error('Seeding error:', error);
    res.status(500).json({ error: 'Failed to seed questions' });
  }
}