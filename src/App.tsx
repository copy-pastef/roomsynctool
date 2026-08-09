import React, { useState, useEffect } from 'react';
import { HomePage } from './pages/HomePage';
import { RoomPage } from './pages/RoomPage';
import { User } from './types';

export default function App() {
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
  const [initialUser, setInitialUser] = useState<Partial<User>>({
    name: 'Anonymous Listener',
    avatar: '🎧'
  });

  // Check URL query parameters for room link e.g. /?room=ABCD12
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setCurrentRoomId(roomParam.toUpperCase());
    }
  }, []);

  const handleCreateRoom = async (user: Partial<User>) => {
    setInitialUser(user);
    try {
      const res = await fetch('/api/room/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user })
      });
      const data = await res.json();
      if (data.success && data.roomId) {
        // Update URL query string
        const newUrl = `${window.location.pathname}?room=${data.roomId}`;
        window.history.pushState({ path: newUrl }, '', newUrl);
        setCurrentRoomId(data.roomId);
      }
    } catch (err) {
      console.error('Failed to create room:', err);
    }
  };

  const handleJoinRoom = (roomId: string, user: Partial<User>) => {
    setInitialUser(user);
    const newUrl = `${window.location.pathname}?room=${roomId}`;
    window.history.pushState({ path: newUrl }, '', newUrl);
    setCurrentRoomId(roomId);
  };

  const handleLeaveRoom = () => {
    window.history.pushState({}, '', window.location.pathname);
    setCurrentRoomId(null);
  };

  if (currentRoomId) {
    return (
      <RoomPage
        roomId={currentRoomId}
        initialUser={initialUser}
        onLeaveRoom={handleLeaveRoom}
      />
    );
  }

  return (
    <HomePage
      onCreateRoom={handleCreateRoom}
      onJoinRoom={handleJoinRoom}
    />
  );
}
