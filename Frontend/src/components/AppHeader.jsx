import { Link } from 'react-router-dom';
import { LogOut, Sparkles } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { BouncyButton } from './MotionPrimitives';

export function AppHeader({ showPlayerControls = true, rightSlot = null }) {
  const { player, logout } = usePlayer();

  return (
    <header className="top-bar">
      <Link to="/" className="brand-mark" aria-label="Besties? Home">
        <span className="brand-icon" aria-hidden="true">
          <Sparkles size={20} strokeWidth={2.5} />
        </span>
        <span className="brand-title">Besties?</span>
      </Link>

      <div className="row-center" style={{ gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        {rightSlot}
        {showPlayerControls && player && (
          <div
            className="row-center"
            style={{
              background: 'rgba(255, 255, 255, 0.86)',
              border: '2px solid var(--border-soft)',
              borderRadius: 'var(--radius-pill)',
              padding: '4px 6px 4px 12px',
              minHeight: '44px',
              gap: '8px',
            }}
          >
            <span style={{ fontWeight: 800, fontSize: '0.92rem', maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {player.name}
            </span>
            <span className="player-tag">#{player.tag}</span>
            <BouncyButton
              variant="ghost"
              size="sm"
              onClick={logout}
              aria-label="Log out"
              title="Log out"
              style={{
                minHeight: '36px',
                minWidth: '36px',
                padding: '6px 10px',
                border: 'none',
                background: 'var(--surface-pink)',
                color: 'var(--pink-700)',
              }}
            >
              <LogOut size={16} />
              <span style={{ fontSize: '0.82rem' }}>Log out</span>
            </BouncyButton>
          </div>
        )}
      </div>
    </header>
  );
}
