import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, Trophy } from 'lucide-react';

function formatOrdinal(rank) {
  const mod100 = rank % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${rank}th`;
  switch (rank % 10) {
    case 1:
      return `${rank}st`;
    case 2:
      return `${rank}nd`;
    case 3:
      return `${rank}rd`;
    default:
      return `${rank}th`;
  }
}

function getRankBadgeStyle(rank) {
  if (rank === 1) {
    return {
      background: 'linear-gradient(135deg, #FFE8A3 0%, #FFC978 100%)',
      color: '#5B3400',
      borderColor: '#F5B849',
    };
  }
  if (rank === 2) {
    return {
      background: 'linear-gradient(135deg, #F3EAFF 0%, #DFCDFF 100%)',
      color: '#4B2A91',
      borderColor: '#C5ACFF',
    };
  }
  if (rank === 3) {
    return {
      background: 'linear-gradient(135deg, #FFE4D6 0%, #FFC5AA 100%)',
      color: '#6E2B0E',
      borderColor: '#FFA982',
    };
  }
  return {
    background: '#FFF7FB',
    color: 'var(--ink-secondary)',
    borderColor: 'var(--border-soft)',
  };
}

export function LeaderboardList({ code, entries, currentPlayerId = null, emptyMessage }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  if (!entries || entries.length === 0) {
    return (
      <div
        style={{
          padding: '24px 16px',
          textAlign: 'center',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(255, 255, 255, 0.72)',
          border: '2px dashed var(--border-strong)',
        }}
      >
        <Trophy size={28} style={{ color: 'var(--lavender-500)', margin: '0 auto 8px' }} />
        <p style={{ fontWeight: 800, color: 'var(--ink-secondary)' }}>
          {emptyMessage || 'No one has played this quiz yet.'}
        </p>
        <p className="text-subtle" style={{ fontSize: '0.88rem', marginTop: '4px' }}>
          Be the first to set the high score!
        </p>
      </div>
    );
  }

  return (
    <div className="stack-xs" role="list" aria-label="Quiz leaderboard">
      {entries.map((entry, idx) => {
        const isCurrent = currentPlayerId && entry.playerId === currentPlayerId;
        const badgeStyle = getRankBadgeStyle(entry.rank);

        return (
          <motion.button
            key={entry.playerId}
            type="button"
            role="listitem"
            onClick={() => navigate(`/review/${code}/${entry.playerId}`)}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.01 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 520, damping: 24 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              width: '100%',
              minHeight: '58px',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: isCurrent ? '2px solid var(--pink-500)' : '2px solid var(--border-soft)',
              background: isCurrent
                ? 'linear-gradient(90deg, rgba(255, 234, 244, 0.95), rgba(255, 255, 255, 0.98))'
                : 'rgba(255, 255, 255, 0.94)',
              boxShadow: '0 4px 12px -4px rgba(154, 108, 189, 0.12)',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <div className="row-center" style={{ minWidth: 0, flex: 1 }}>
              <span
                style={{
                  minWidth: '46px',
                  height: '34px',
                  borderRadius: 'var(--radius-pill)',
                  border: '1.5px solid',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  flexShrink: 0,
                  ...badgeStyle,
                }}
              >
                {formatOrdinal(entry.rank)}
              </span>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  flexWrap: 'wrap',
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: '1rem',
                    color: 'var(--ink-primary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '170px',
                  }}
                >
                  {entry.playerName}
                </span>
                <span className="player-tag">#{entry.playerTag}</span>
                {isCurrent && (
                  <span className="pill pill--pink" style={{ padding: '2px 8px', fontSize: '0.74rem' }}>
                    You
                  </span>
                )}
              </div>
            </div>

            <div className="row-center" style={{ gap: '6px', flexShrink: 0 }}>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  color: 'var(--lavender-700)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {entry.score}/{entry.total}
              </span>
              <ChevronRight size={18} style={{ color: 'var(--ink-muted)' }} />
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
