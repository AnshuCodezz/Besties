import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { PlayerProvider } from './context/PlayerContext';
import { PastelBackdrop } from './components/MotionPrimitives';
import { HomeScreen } from './screens/HomeScreen';
import { SharedLinkScreen } from './screens/SharedLinkScreen';
import { CreateQuizScreen } from './screens/CreateQuizScreen';
import { ShareScreen } from './screens/ShareScreen';
import { PlayScreen } from './screens/PlayScreen';
import { ReviewScreen } from './screens/ReviewScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PlayerProvider>
        <BrowserRouter>
          <PastelBackdrop />
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/q/:code" element={<SharedLinkScreen />} />
            <Route path="/create" element={<CreateQuizScreen />} />
            <Route path="/share/:code" element={<ShareScreen />} />
            <Route path="/play/:code" element={<PlayScreen />} />
            <Route path="/review/:code/:playerId" element={<ReviewScreen />} />
            <Route path="/review/:code" element={<ReviewScreen />} />
            <Route path="/leaderboard/:code" element={<LeaderboardScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlayerProvider>
    </MotionConfig>
  );
}

export default App;
