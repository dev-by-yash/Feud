# Feud.Exe - Execution Begins With The Beep

A team-based quiz game inspired by Family Feud, designed for college events and competitions.

## Features

- **Real-time multiplayer gameplay** using Socket.IO
- **Host control panel** for managing games, teams, and questions
- **Player buzzer system** with instant feedback
- **Live display screen** for audience viewing
- **3 rounds with 3 questions each** (9 total questions)
- **Team scoring and strike system**
- **MongoDB integration** for game persistence
- **Responsive design** for all devices

## Game Flow

1. **Host creates a game** and gets a 6-character game code
2. **Players join** using the game code and their names
3. **Host assigns teams** (Team Alpha vs Team Beta)
4. **Questions are displayed** with hidden answers
5. **Players buzz in** to answer questions
6. **Host reveals answers** and awards points
7. **Game progresses** through 3 rounds
8. **Final scores** determine the winner

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Node.js, Socket.IO, MongoDB with Mongoose
- **Real-time**: WebSocket connections for instant updates
- **UI**: Modern gradient design with glassmorphism effects

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd feud-exe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file:
   ```
   MONGODB_URI=mongodb+srv://yashm13114:sh5VlCTZNnkShVVP@cluster0.lgqyj4p.mongodb.net/feud
   NODE_ENV=development
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## Usage

### For Hosts:
1. Go to the homepage and click "Host New Game"
2. Click "Create New Game" to generate a game code
3. Share the game code with players
4. Once players join, click "Assign Teams & Start Game"
5. Use the control panel to:
   - Reveal answers by clicking "Reveal"
   - Award points to teams
   - Add strikes for wrong answers
   - Reset buzzers between questions
   - Move to the next question

### For Players:
1. Go to the homepage
2. Enter your name and the game code
3. Click "Join Game"
4. Wait for team assignment
5. When a question appears, tap the buzzer button to buzz in
6. Wait for the host's decision on your answer

### For Display (Optional):
- Navigate to `/display?code=GAMECODE` for a large screen display
- Perfect for projecting to an audience

## Game Rules

- **Teams**: 2 teams of up to 4 players each
- **Rounds**: 3 rounds with 3 questions each
- **Strikes**: Each team gets up to 3 strikes per question
- **Buzzing**: First player to buzz gets to answer
- **Points**: Based on survey popularity (5-45 points per answer)
- **Winning**: Team with the highest total score wins

## Project Structure

```
feud-exe/
├── app/                    # Next.js app directory
│   ├── host/              # Host control panel
│   ├── player/            # Player interface
│   ├── display/           # Audience display
│   └── page.tsx           # Homepage
├── lib/                   # Utility functions
├── models/                # MongoDB schemas
├── types/                 # TypeScript definitions
├── server.js              # Custom Socket.IO server
└── socketHandlers.js      # Socket event handlers
```

## Customization

### Adding Questions:
Edit `lib/gameQuestions.js` to add your own questions and answers.

### Changing Teams:
Modify the team creation in `socketHandlers.js` to customize team names.

### Styling:
Update Tailwind classes in components to change the visual design.

## Deployment

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Start production server**
   ```bash
   npm start
   ```

3. **Deploy to your preferred platform** (Vercel, Heroku, etc.)
   Make sure to set the `MONGODB_URI` environment variable.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please create an issue in the repository or contact the development team.

---

**Feud.Exe** - Where coding meets competition! 🎮