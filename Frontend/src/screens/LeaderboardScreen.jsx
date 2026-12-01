import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Copy, Home, Play, Trophy } from 'lucide-react';
import { getLeaderboard } from '../api';
import { usePlayer } from '../context/PlayerContext';
import { AppHeader } from '../components/AppHeader';
import { LeaderboardList } from '../components/LeaderboardList';
import { BouncyButton, PopCard, ScreenTransition } from '../components/MotionPrimitives';

export function LeaderboardScreen() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { player } = usePlayer();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await getLeaderboard(code);
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err?.message || 'Leaderboard not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [code]);

  async function handleCopyBoardLink() {
    const url = `${window.location.origin}/leaderboard/${data?.quiz?.code || code}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  }

  return (
    <div className="app-shell">
      <AppHeader
        rightSlot={
          <BouncyButton variant="soft" size="sm" onClick={() => navigate('/')}>
            <Home size={16} />
            <span>Home</span>
          </BouncyButton>
        }
      />

      <ScreenTransition className="stack-md">
        {loading ? (
          <PopCard style={{ textAlign: 'center', padding: '36px 20px' }}>
            <p style={{ fontWeight: 800 }}>Loading leaderboard...</p>
          </PopCard>
        ) : error || !data ? (
          <PopCard tone="pink" className="stack-md" style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.5rem' }}>Leaderboard unavailable</h1>
            <p className="text-muted">{error}</p>
            <BouncyButton variant="pink" full onClick={() => navigate('/')}>
              <Home size={18} />
              <span>Back to Home</span>
            </BouncyButton>
          </PopCard>
        ) : (
          <>
            <PopCard tone="lavender" className="stack-sm">
              <div className="row-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
                <span className="pill pill--peach">Code: {data.quiz.code}</span>
                <span className="pill pill--pink">
                  <Trophy size={14} /> {data.entries.length}{' '}
                  {data.entries.length === 1 ? 'player' : 'players'}
                </span>
              </div>

              <h1 style={{ fontSize: '1.6rem' }}>{data.quiz.title}</h1>
              <p className="text-muted" style={{ fontSize: '0.92rem' }}>
                Created by <strong>{data.quiz.creatorName}</strong>{' '}
                <span className="player-tag">#{data.quiz.creatorTag}</span> •{' '}
                {data.quiz.questionCount} questions
              </p>

              <div className="row-center" style={{ flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
                <BouncyButton
                  variant="pink"
                  size="sm"
                  onClick={() => navigate(`/q/${data.quiz.code}`)}
                  style={{ flex: 1 }}
                >
                  <Play size={16} fill="currentColor" />
                  <span>Play Quiz</span>
                </BouncyButton>

                <BouncyButton
                  variant="soft"
                  size="sm"
                  onClick={handleCopyBoardLink}
                  style={{ flex: 1 }}
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copied ? 'Copied!' : 'Copy Board Link'}</span>
                </BouncyButton>
              </div>
            </PopCard>

            <PopCard className="stack-sm" delay={0.05}>
              <div className="stack-xs">
                <h2 style={{ fontSize: '1.25rem' }}>Rankings</h2>
                <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                  Tap any player to view their full question-by-question review.
                </p>
              </div>

              <LeaderboardList
                code={data.quiz.code}
                entries={data.entries}
                currentPlayerId={player?.id}
              />
            </PopCard>
          </>
        )}
      </ScreenTransition>
    </div>
  );
}
