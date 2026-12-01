import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, PlusCircle, Search, Sparkles, Trophy, ArrowRight, RotateCcw } from 'lucide-react';
import { getLeaderboard, getQuizByCode, hasPlayerAttempted } from '../api';
import { usePlayer } from '../context/PlayerContext';
import { getStoredJoinedCode, saveStoredJoinedCode } from '../utils/playerStorage';
import { AppHeader } from '../components/AppHeader';
import { LeaderboardList } from '../components/LeaderboardList';
import { BouncyButton, PopCard, ScreenTransition } from '../components/MotionPrimitives';
import { NameGateModal } from '../components/NameGateModal';

const DEFAULT_SAMPLE_CODE = 'BESTIE';
const QUICK_CODES = ['BESTIE', 'COSMIC'];

export function HomeScreen() {
  const { player, logout } = usePlayer();
  const navigate = useNavigate();

  const [codeInput, setCodeInput] = useState(() => getStoredJoinedCode() || DEFAULT_SAMPLE_CODE);
  const [joinedCode, setJoinedCode] = useState(() => getStoredJoinedCode() || DEFAULT_SAMPLE_CODE);
  const [joinedQuiz, setJoinedQuiz] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [joinError, setJoinError] = useState('');
  const [alreadyPlayed, setAlreadyPlayed] = useState(false);
  const [showAlreadyPlayedPrompt, setShowAlreadyPlayedPrompt] = useState(false);

  async function loadJoinedQuiz(targetCode) {
    setLoadingQuiz(true);
    setJoinError('');
    setShowAlreadyPlayedPrompt(false);
    try {
      const [quizData, lbData] = await Promise.all([
        getQuizByCode(targetCode),
        getLeaderboard(targetCode),
      ]);
      setJoinedQuiz(quizData);
      setJoinedCode(quizData.code);
      setCodeInput(quizData.code);
      saveStoredJoinedCode(quizData.code);
      setLeaderboard(lbData.entries || []);
    } catch (err) {
      setJoinError(err?.message || 'Could not find that quiz code.');
    } finally {
      setLoadingQuiz(false);
    }
  }

  useEffect(() => {
    loadJoinedQuiz(joinedCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    async function checkPlayed() {
      if (!player || !joinedCode) {
        setAlreadyPlayed(false);
        return;
      }
      const played = await hasPlayerAttempted(joinedCode, player.id);
      if (active) setAlreadyPlayed(played);
    }
    checkPlayed();
    return () => {
      active = false;
    };
  }, [player, joinedCode]);

  function handleJoinSubmit(e) {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) {
      setJoinError('Enter a quiz code first!');
      return;
    }
    loadJoinedQuiz(cleaned);
  }

  function handlePlayClick() {
    if (!joinedQuiz) return;
    if (alreadyPlayed) {
      setShowAlreadyPlayedPrompt(true);
      return;
    }
    navigate(`/play/${joinedQuiz.code}`);
  }

  return (
    <>
      <div className={`app-shell ${!player ? 'app-blurred' : ''}`} aria-hidden={!player}>
        <AppHeader />

        <ScreenTransition className="stack-md">
          {/* Action 1: Create your own */}
          <PopCard tone="pink" className="stack-sm">
            <div className="row-between" style={{ alignItems: 'flex-start' }}>
              <div className="stack-xs" style={{ flex: 1 }}>
                <span className="pill pill--pink" style={{ alignSelf: 'flex-start' }}>
                  <Sparkles size={14} /> Make a Bestie Quiz
                </span>
                <h1 style={{ fontSize: '1.65rem', lineHeight: 1.15 }}>
                  How well do your friends know you?
                </h1>
                <p className="text-muted" style={{ fontSize: '0.95rem' }}>
                  Add 5–30 fun questions, drop in 16:9 photos, and send your link to the group chat.
                </p>
              </div>
            </div>

            <BouncyButton
              variant="pink"
              size="lg"
              full
              onClick={() => navigate('/create')}
            >
              <PlusCircle size={22} />
              <span>Create your own</span>
            </BouncyButton>
          </PopCard>

          {/* Action 2: Join from code & Action 3: PLAY */}
          <PopCard tone="lavender" className="stack-md" delay={0.04}>
            <div className="stack-xs">
              <h2 style={{ fontSize: '1.3rem' }}>Join from code</h2>
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                Got a short code from a friend? Load it below, check the scores, and hit PLAY.
              </p>
            </div>

            <form onSubmit={handleJoinSubmit} className="row-center" style={{ gap: '8px' }}>
              <input
                type="text"
                className="input-field"
                aria-label="Quiz code"
                placeholder="Enter code (e.g. BESTIE)"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value.toUpperCase());
                  if (joinError) setJoinError('');
                }}
                maxLength={12}
                style={{
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  flex: 1,
                }}
              />
              <BouncyButton type="submit" variant="soft" style={{ flexShrink: 0 }}>
                <Search size={18} />
                <span>Join</span>
              </BouncyButton>
            </form>

            {/* Quick sample quiz chips */}
            <div className="row-center" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <span className="text-subtle" style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                Try sample:
              </span>
              {QUICK_CODES.map((sampleCode) => (
                <button
                  key={sampleCode}
                  type="button"
                  onClick={() => loadJoinedQuiz(sampleCode)}
                  style={{
                    minHeight: '36px',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-pill)',
                    border:
                      joinedCode === sampleCode
                        ? '2px solid var(--lavender-500)'
                        : '1.5px solid var(--border-strong)',
                    background:
                      joinedCode === sampleCode ? 'var(--surface-lavender)' : '#ffffff',
                    color: 'var(--lavender-700)',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                  }}
                >
                  {sampleCode}
                </button>
              ))}
            </div>

            {joinError && <div className="error-banner">{joinError}</div>}

            {/* Active Joined Quiz + PLAY Button */}
            {loadingQuiz ? (
              <div
                style={{
                  padding: '20px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255,255,255,0.7)',
                  textAlign: 'center',
                  fontWeight: 700,
                  color: 'var(--ink-secondary)',
                }}
              >
                Loading quiz...
              </div>
            ) : (
              joinedQuiz && (
                <div
                  className="stack-sm"
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(255, 255, 255, 0.92)',
                    border: '2px solid var(--lavender-200)',
                  }}
                >
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
                    <span className="pill pill--peach">Code: {joinedQuiz.code}</span>
                    <span className="text-muted" style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                      {joinedQuiz.questionCount} questions
                    </span>
                  </div>

                  <div>
                    <h3 style={{ fontSize: '1.22rem' }}>{joinedQuiz.title}</h3>
                    <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '2px' }}>
                      Created by <strong>{joinedQuiz.creatorName}</strong>{' '}
                      <span className="player-tag">#{joinedQuiz.creatorTag}</span>
                    </p>
                  </div>

                  <BouncyButton
                    variant="lavender"
                    size="lg"
                    full
                    onClick={handlePlayClick}
                  >
                    <Play size={22} fill="currentColor" />
                    <span>PLAY</span>
                  </BouncyButton>

                  {alreadyPlayed && !showAlreadyPlayedPrompt && (
                    <button
                      type="button"
                      onClick={() => navigate(`/review/${joinedQuiz.code}/${player.id}`)}
                      style={{
                        minHeight: '44px',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--lavender-700)',
                        fontWeight: 800,
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        textDecoration: 'underline',
                      }}
                    >
                      You already finished this quiz — view your review
                    </button>
                  )}

                  {showAlreadyPlayedPrompt && player && (
                    <div
                      className="stack-xs"
                      style={{
                        padding: '12px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--surface-peach)',
                        border: '1.5px solid var(--peach-300)',
                      }}
                    >
                      <p style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                        You already answered as {player.name} #{player.tag}.
                      </p>
                      <div className="row-center" style={{ flexWrap: 'wrap', gap: '8px' }}>
                        <BouncyButton
                          variant="mint"
                          size="sm"
                          onClick={() => navigate(`/review/${joinedQuiz.code}/${player.id}`)}
                          style={{ flex: 1 }}
                        >
                          <span>View My Review</span>
                        </BouncyButton>
                        <BouncyButton
                          variant="soft"
                          size="sm"
                          onClick={() => {
                            logout();
                            setShowAlreadyPlayedPrompt(false);
                          }}
                          style={{ flex: 1 }}
                        >
                          <RotateCcw size={16} />
                          <span>New Player</span>
                        </BouncyButton>
                      </div>
                    </div>
                  )}
                </div>
              )
            )}
          </PopCard>

          {/* Home screen Leaderboard for the joined quiz */}
          {joinedQuiz && !loadingQuiz && (
            <PopCard className="stack-sm" delay={0.08}>
              <div className="row-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
                <div className="row-center" style={{ gap: '8px' }}>
                  <Trophy size={20} style={{ color: 'var(--peach-600)' }} />
                  <h2 style={{ fontSize: '1.25rem' }}>Leaderboard</h2>
                </div>
                <BouncyButton
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(`/leaderboard/${joinedQuiz.code}`)}
                >
                  <span>Full board</span>
                  <ArrowRight size={16} />
                </BouncyButton>
              </div>

              <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                Scores for <strong>{joinedQuiz.title}</strong>. Tap anyone to see their answers.
              </p>

              <LeaderboardList
                code={joinedQuiz.code}
                entries={leaderboard}
                currentPlayerId={player?.id}
              />
            </PopCard>
          )}
        </ScreenTransition>
      </div>

      {!player && <NameGateModal />}
    </>
  );
}
