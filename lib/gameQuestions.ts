import { Question } from '@/types/game';

export const defaultQuestions: Omit<Question, 'id'>[] = [
  // Round 1
  {
    question: "Name something students do during boring lectures",
    answers: [
      { text: "Sleep", points: 40, revealed: false },
      { text: "Use phone/social media", points: 30, revealed: false },
      { text: "Doodle/draw", points: 15, revealed: false },
      { text: "Chat with friends", points: 10, revealed: false },
      { text: "Daydream", points: 5, revealed: false }
    ],
    round: 1
  },
  {
    question: "Name a popular programming language among students",
    answers: [
      { text: "Python", points: 35, revealed: false },
      { text: "Java", points: 25, revealed: false },
      { text: "C++", points: 20, revealed: false },
      { text: "JavaScript", points: 15, revealed: false },
      { text: "C", points: 5, revealed: false }
    ],
    round: 1
  },
  {
    question: "Name something students eat during exam season",
    answers: [
      { text: "Instant noodles/Maggi", points: 40, revealed: false },
      { text: "Coffee", points: 25, revealed: false },
      { text: "Energy drinks", points: 15, revealed: false },
      { text: "Chips/snacks", points: 10, revealed: false },
      { text: "Pizza", points: 10, revealed: false }
    ],
    round: 1
  },
  
  // Round 2
  {
    question: "Name a social media platform students use most",
    answers: [
      { text: "Instagram", points: 35, revealed: false },
      { text: "WhatsApp", points: 30, revealed: false },
      { text: "YouTube", points: 20, revealed: false },
      { text: "Twitter/X", points: 10, revealed: false },
      { text: "Snapchat", points: 5, revealed: false }
    ],
    round: 2
  },
  {
    question: "Name something students do to procrastinate studying",
    answers: [
      { text: "Watch Netflix/movies", points: 30, revealed: false },
      { text: "Scroll social media", points: 25, revealed: false },
      { text: "Play games", points: 20, revealed: false },
      { text: "Clean room", points: 15, revealed: false },
      { text: "Chat with friends", points: 10, revealed: false }
    ],
    round: 2
  },
  {
    question: "Name a popular IDE/code editor",
    answers: [
      { text: "VS Code", points: 45, revealed: false },
      { text: "IntelliJ IDEA", points: 20, revealed: false },
      { text: "Eclipse", points: 15, revealed: false },
      { text: "Sublime Text", points: 10, revealed: false },
      { text: "Atom", points: 10, revealed: false }
    ],
    round: 2
  },
  
  // Round 3
  {
    question: "Name something students do right before an exam",
    answers: [
      { text: "Panic/stress", points: 35, revealed: false },
      { text: "Last minute studying", points: 30, revealed: false },
      { text: "Pray", points: 15, revealed: false },
      { text: "Call friends for help", points: 10, revealed: false },
      { text: "Give up", points: 10, revealed: false }
    ],
    round: 3
  },
  {
    question: "Name a popular tech company students want to work at",
    answers: [
      { text: "Google", points: 30, revealed: false },
      { text: "Microsoft", points: 25, revealed: false },
      { text: "Apple", points: 20, revealed: false },
      { text: "Amazon", points: 15, revealed: false },
      { text: "Meta/Facebook", points: 10, revealed: false }
    ],
    round: 3
  },
  {
    question: "Name something students do during college fests",
    answers: [
      { text: "Dance", points: 30, revealed: false },
      { text: "Take photos", points: 25, revealed: false },
      { text: "Participate in events", points: 20, revealed: false },
      { text: "Eat food", points: 15, revealed: false },
      { text: "Bunk classes", points: 10, revealed: false }
    ],
    round: 3
  }
];

export function generateGameQuestions(): Question[] {
  return defaultQuestions.map((q, index) => ({
    ...q,
    id: `q${index + 1}`
  }));
}