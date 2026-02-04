'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { Game, BuzzerEvent } from '@/types/game';

function DisplayPageContent() {
  const searchParams = useSearchParams();
  const gameCode = searchParams.get('code') || '';
  
  const [socket, setSocket] = useState<Socket | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [buzzedPlayer, setBuzzedPlayer] = useState<string | null>(null);

  useEffect(() => {
    if (!gameCode) return;

    const socketInstance = io({
      path: '/api/socket',
      transports: ['websocket', 'polling'],
      timeout: 10000,
      forceNew: true
    });

    socketInstance.on('connect', () => {
      setIsConnected(true);
      console.log('Display connected to server');
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
      console.log('Display disconnected from server');
    });

    socketInstance.on('game-updated', (gameData: Game) => {
      setGame(gameData);
    });

    socketInstance.on('buzzer-pressed', (buzzerEvent: BuzzerEvent) => {
      setBuzzedPlayer(buzzerEvent.playerName);
      // Clear the buzzer display after 3 seconds
      setTimeout(() => setBuzzedPlayer(null), 3000);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [gameCode]);

  if (!gameCode) {
    return (
      <div className="min-h-screen bg-red-900 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Invalid Display Link</h1>
          <p className="text-red-200 text-xl">Please use a valid game code in the URL.</p>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-2xl">Connecting to game display...</div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-blue-900 flex items-center justify-center">
        <div className="text-white text-2xl">Loading game data...</div>
      </div>
    );
  }

  const currentQuestion = game.questions[game.currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-white mb-4">Feud.Exe</h1>
          <p className="text-2xl text-blue-200">Execution Begins With The Beep</p>
          <div className="mt-4">
            <span className="text-xl text-white">Round {game.currentRound} of {game.totalRounds}</span>
            <span className="mx-4 text-white">•</span>
            <span className="text-xl text-white">Question {game.currentQuestionIndex + 1}</span>
          </div>
        </div>

        {/* Teams Scoreboard */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          {game.teams.map((team, index) => (
            <div key={team.id} className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20">
              <h2 className="text-4xl font-bold text-white text-center mb-4">{team.name}</h2>
              <div className="text-center">
                <div className="text-6xl font-bold text-yellow-300 mb-4">{team.score}</div>
                <div className="flex justify-center space-x-2 mb-4">
                  {[...Array(3)].map((_, i) => (
                    <span key={i} className={`text-4xl ${i < team.strikes ? 'text-red-500' : 'text-gray-600'}`}>
                      ❌
                    </span>
                  ))}
                </div>
                <div className="text-lg text-blue-200">
                  {game.players
                    .filter(p => p.teamId === team.id)
                    .map(p => p.name)
                    .join(' • ')}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Current Question */}
        {currentQuestion && (
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8 border border-white/20">
            <h3 className="text-4xl font-bold text-white text-center mb-8">{currentQuestion.question}</h3>
            
            <div className="grid grid-cols-1 gap-4">
              {currentQuestion.answers.map((answer, index) => (
                <div
                  key={index}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    answer.revealed
                      ? 'bg-green-500 border-green-400 text-white'
                      : 'bg-gray-800 border-gray-600 text-gray-400'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <span className="text-3xl font-bold mr-6">{index + 1}</span>
                      <span className={`text-2xl font-semibold ${answer.revealed ? 'block' : 'hidden'}`}>
                        {answer.text}
                      </span>
                      <span className={`text-2xl font-semibold ${answer.revealed ? 'hidden' : 'block'}`}>
                        ???
                      </span>
                    </div>
                    <span className="text-3xl font-bold text-yellow-300">{answer.points}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Buzzer Alert */}
        {buzzedPlayer && (
          <div className="fixed inset-0 bg-yellow-500/90 flex items-center justify-center z-50">
            <div className="text-center">
              <div className="text-8xl mb-4">🔔</div>
              <h2 className="text-6xl font-bold text-black mb-4">{buzzedPlayer}</h2>
              <p className="text-3xl text-black">BUZZED IN!</p>
            </div>
          </div>
        )}

        {/* Game Code Display */}
        <div className="text-center">
          <p className="text-white text-xl">
            Game Code: <span className="font-mono text-3xl font-bold text-yellow-300">{game.code}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function DisplayPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-2xl">Loading display...</div>
      </div>
    }>
      <DisplayPageContent />
    </Suspense>
  );
}