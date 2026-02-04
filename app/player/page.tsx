'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { Game, Player, BuzzerEvent } from '@/types/game';
import { Toaster, toast } from 'sonner';

function PlayerPageContent() {
  const searchParams = useSearchParams();
  const gameCode = searchParams.get('code') || '';
  
  const [socket, setSocket] = useState<Socket | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [canBuzz, setCanBuzz] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  const [playerName, setPlayerName] = useState('');
  const [hasJoined, setHasJoined] = useState(false);

  // Generate a random player name
  useEffect(() => {
    const names = ['Player', 'Buzzer', 'Gamer', 'Quiz', 'Brain', 'Smart', 'Quick', 'Fast'];
    const randomName = names[Math.floor(Math.random() * names.length)] + Math.floor(Math.random() * 1000);
    setPlayerName(randomName);
  }, []);

  // Join game using REST API first, then connect to Socket.IO
  useEffect(() => {
    if (!gameCode || !playerName || hasJoined) return;

    const joinGameViaREST = async () => {
      try {
        setConnectionStatus('Joining game...');
        console.log('🎮 Joining game via REST API:', { gameCode, playerName });

        const response = await fetch(`/api/games/${gameCode}/join`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ playerName }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to join game');
        }

        console.log('✅ Successfully joined game via REST:', data);
        setPlayer(data.player);
        setGame(data.game);
        setHasJoined(true);
        setConnectionStatus('Connecting to real-time updates...');

        // Now connect to Socket.IO for real-time updates
        connectToSocket();

      } catch (error) {
        console.error('❌ Failed to join game:', error);
        setConnectionStatus(`Error: ${(error as Error).message}`);
        toast.error((error as Error).message);
      }
    };

    const connectToSocket = () => {
      console.log('🔌 Connecting to Socket.IO for real-time updates...');
      
      const socketInstance = io({
        path: '/api/socket',
        transports: ['websocket', 'polling'],
        timeout: 10000,
        forceNew: true
      });

      socketInstance.on('connect', () => {
        setIsConnected(true);
        setConnectionStatus('');
        console.log('✅ Connected to Socket.IO:', socketInstance.id);
        
        // Join the game room for real-time updates
        socketInstance.emit('join-room', gameCode);
        toast.success('Ready to play!');
      });

      socketInstance.on('connect_error', (error) => {
        console.error('❌ Socket.IO connection error:', error);
        setIsConnected(false);
        setConnectionStatus('');
        // Don't show error if REST API worked - game still functions
        console.log('⚠️ Real-time updates unavailable, but game still works');
      });

      socketInstance.on('disconnect', (reason) => {
        setIsConnected(false);
        console.log('🔌 Socket.IO disconnected:', reason);
      });

      socketInstance.on('game-updated', (gameData: Game) => {
        console.log('🎯 Game updated via Socket.IO:', gameData);
        setGame(gameData);
        
        if (!gameData.buzzedPlayer) {
          setCanBuzz(true);
        }
      });

      socketInstance.on('buzzer-pressed', (buzzerEvent: BuzzerEvent) => {
        if (buzzerEvent.playerId === player?.id) {
          setCanBuzz(false);
          toast.success('You buzzed in!');
        } else {
          toast.info(`${buzzerEvent.playerName} buzzed in first!`);
          setCanBuzz(false);
        }
      });

      socketInstance.on('error', (message: string) => {
        console.error('🚨 Socket.IO error:', message);
        toast.error(message);
      });

      setSocket(socketInstance);
    };

    joinGameViaREST();

    return () => {
      if (socket) {
        console.log('🔌 Cleaning up socket connection');
        socket.disconnect();
      }
    };
  }, [gameCode, playerName, hasJoined]);

  // Polling fallback for game updates if Socket.IO fails
  useEffect(() => {
    if (!game || isConnected) return;

    console.log('🔄 Starting polling fallback for game updates');
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/games/${gameCode}`);
        const data = await response.json();
        
        if (response.ok) {
          setGame(data.game);
        }
      } catch (error) {
        console.error('❌ Polling error:', error);
      }
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [game, isConnected, gameCode]);

  const buzz = async () => {
    if (!player || !canBuzz || game?.buzzedPlayer) return;
    
    console.log('🔔 Buzzing in!');
    setCanBuzz(false);

    if (socket && isConnected) {
      // Use Socket.IO if available
      socket.emit('buzz', gameCode, player.id);
    } else {
      // Fallback to REST API
      try {
        const response = await fetch(`/api/games/${gameCode}/buzz`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: player.id }),
        });
        
        if (response.ok) {
          toast.success('You buzzed in!');
        }
      } catch (error) {
        console.error('❌ Buzz error:', error);
        setCanBuzz(true);
      }
    }
  };

  if (!gameCode) {
    return (
      <div className="min-h-screen bg-red-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Invalid Game Code</h1>
          <p className="text-red-200">Please enter a valid game code.</p>
        </div>
      </div>
    );
  }

  if (connectionStatus) {
    return (
      <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <div className="text-white text-xl">{connectionStatus}</div>
          <div className="text-blue-200 text-sm mt-2">Game: {gameCode}</div>
        </div>
      </div>
    );
  }

  if (!game || !player) {
    return (
      <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <div className="text-white text-xl">Loading game...</div>
        </div>
      </div>
    );
  }

  const myTeam = game.teams.find(t => t.id === player.teamId);
  const buzzedPlayer = game.players.find(p => p.id === game.buzzedPlayer);
  const isBuzzedPlayer = game.buzzedPlayer === player.id;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Feud.Exe</h1>
          <p className="text-blue-200">Game: <span className="font-mono text-xl font-bold text-yellow-300">{game.code}</span></p>
          <p className="text-white">Player: <span className="font-bold text-green-300">{player.name}</span></p>
          {!isConnected && (
            <p className="text-yellow-300 text-sm mt-1">⚠️ Real-time updates unavailable</p>
          )}
        </div>

        {/* Game Status */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
          <div className="text-center mb-4">
            <h2 className="text-xl font-bold text-white">Round {game.currentRound} of {game.totalRounds}</h2>
            <p className="text-blue-200">Question {game.currentQuestionIndex + 1} of {game.questions.length}</p>
          </div>

          {/* Teams Display */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {game.teams.map((team) => (
              <div 
                key={team.id} 
                className={`p-4 rounded-lg border-2 ${
                  team.id === player.teamId 
                    ? 'bg-green-500/20 border-green-400' 
                    : 'bg-white/10 border-white/30'
                }`}
              >
                <h3 className="font-bold text-white text-center">{team.name}</h3>
                <p className="text-center text-yellow-300 text-2xl font-bold">{team.score}</p>
                <div className="flex justify-center mt-2">
                  {[...Array(3)].map((_, i) => (
                    <span key={i} className={`text-lg ${i < team.strikes ? 'text-red-500' : 'text-gray-600'}`}>
                      ❌
                    </span>
                  ))}
                </div>
                <div className="mt-2 text-center">
                  <div className="text-xs text-blue-200">
                    {game.players
                      .filter(p => p.teamId === team.id)
                      .map(p => p.name)
                      .join(', ')}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Buzzer Status */}
          {buzzedPlayer && (
            <div className="bg-yellow-500 text-black p-4 rounded-lg mb-4 text-center">
              <strong>
                {isBuzzedPlayer ? 'You' : buzzedPlayer.name} buzzed in!
              </strong>
              {isBuzzedPlayer && <div className="text-sm mt-1">Wait for the host's decision</div>}
            </div>
          )}
        </div>

        {/* Buzzer Button */}
        <div className="text-center">
          <button
            onClick={buzz}
            disabled={!canBuzz || !!game.buzzedPlayer || !myTeam}
            className={`w-80 h-80 rounded-full text-6xl font-bold transition-all duration-200 transform ${
              !canBuzz || !!game.buzzedPlayer || !myTeam
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-br from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white shadow-2xl hover:scale-105 active:scale-95'
            }`}
            style={{
              boxShadow: (!canBuzz || !!game.buzzedPlayer || !myTeam) ? 'none' : '0 0 50px rgba(239, 68, 68, 0.5)'
            }}
          >
            {!myTeam ? '⏳' : (canBuzz && !game.buzzedPlayer) ? '🔔' : '⏸️'}
          </button>
          <p className="text-white mt-4 text-xl font-bold">
            {!myTeam 
              ? 'Waiting for team assignment...' 
              : (canBuzz && !game.buzzedPlayer) 
                ? 'TAP TO BUZZ!' 
                : 'Buzzer locked'
            }
          </p>
        </div>
      </div>
      <Toaster position="top-center" />
    </div>
  );
}

export default function PlayerPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    }>
      <PlayerPageContent />
    </Suspense>
  );
}