import { createContext, useCallback, useContext, useState } from 'react';
import { createPlayer } from '../api';
import {
  clearStoredPlayer,
  getStoredPlayer,
  saveStoredPlayer,
} from '../utils/playerStorage';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const [player, setPlayer] = useState(() => getStoredPlayer());

  const joinAsNewPlayer = useCallback(async (name) => {
    const newPlayer = await createPlayer(name);
    saveStoredPlayer(newPlayer);
    setPlayer(newPlayer);
    return newPlayer;
  }, []);

  const logout = useCallback(() => {
    clearStoredPlayer();
    setPlayer(null);
  }, []);

  return (
    <PlayerContext.Provider value={{ player, joinAsNewPlayer, logout }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error('usePlayer must be used inside a PlayerProvider');
  }
  return ctx;
}
