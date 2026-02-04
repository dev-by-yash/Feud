'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [gameCode, setGameCode] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Feud.Exe</h1>
          <p className="text-blue-200 text-lg">Execution Begins With The Beep</p>
        </div>

        <div className="space-y-6">
          {/* Host Game */}
          <div className="text-center">
            <Link 
              href="/host"
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg inline-block"
            >
              🎮 Host New Game
            </Link>
          </div>

          <div className="flex items-center">
            <div className="flex-1 border-t border-white/30"></div>
            <span className="px-4 text-white/70 text-sm">OR</span>
            <div className="flex-1 border-t border-white/30"></div>
          </div>

          {/* Join Game - Only Code Required */}
          <div className="space-y-4">
            <h3 className="text-white text-lg font-semibold text-center">Join Game</h3>
            
            <div>
              <input
                type="text"
                placeholder="Enter game code"
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-center text-2xl font-mono"
                maxLength={6}
              />
            </div>

            <Link 
              href={`/player?code=${gameCode}`}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 inline-block text-center ${
                gameCode.length === 6
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white transform hover:scale-105 shadow-lg'
                  : 'bg-gray-500 text-gray-300 cursor-not-allowed'
              }`}
              onClick={(e) => {
                if (gameCode.length !== 6) {
                  e.preventDefault();
                }
              }}
            >
              🚀 Join Game
            </Link>
          </div>

          <div className="flex items-center">
            <div className="flex-1 border-t border-white/30"></div>
            <span className="px-4 text-white/70 text-sm">OR</span>
            <div className="flex-1 border-t border-white/30"></div>
          </div>

          {/* Display Screen */}
          <div className="space-y-4">
            <h3 className="text-white text-lg font-semibold text-center">Display Screen</h3>
            
            <div>
              <input
                type="text"
                placeholder="Enter game code for display"
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent text-center text-xl font-mono"
                maxLength={6}
              />
            </div>

            <Link 
              href={`/display?code=${gameCode}`}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 inline-block text-center ${
                gameCode.length === 6
                  ? 'bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white transform hover:scale-105 shadow-lg'
                  : 'bg-gray-500 text-gray-300 cursor-not-allowed'
              }`}
              onClick={(e) => {
                if (gameCode.length !== 6) {
                  e.preventDefault();
                }
              }}
            >
              📺 Display Screen
            </Link>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-white/60 text-sm">
            Team-based quiz game inspired by Family Feud
          </p>
        </div>
      </div>
    </div>
  );
}