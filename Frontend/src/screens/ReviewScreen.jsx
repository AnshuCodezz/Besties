import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Home,
  MessageCircleHeart,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { getPlayerReview } from '../api';
import { usePlayer } from '../context/PlayerContext';
import { AppHeader } from '../components/AppHeader';
import { BouncyButton, PopCard, ScreenTransition } from '../components/MotionPrimitives';
import { launchCelebrationConfetti } from '../utils/confetti';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function getScoreVerdict(score, total) {
  const ratio = total > 0 ? score / total : 0;
  if (ratio === 1) return 'Certified Bestie! 100% perfection!';
  if (ratio >= 0.8) return 'Bestie energy is off the charts!';
  if (ratio >= 0.6) return 'Pretty solid! You really know them.';
  if (ratio >= 0.4) return 'Not bad — time for a coffee catch-up!';
  return 'Oops! Schedule a bestie debrief ASAP.';
}

function OptionSnippet({ option, optionIndex, tone }) {
  const isMint = tone === 'mint';
  const bg = isMint ? 'var(--mint-bg)' : 'var(--coral-bg)';
  const border = isMint ? 'var(--mint-border)' : 'var(--coral-border)';
  const ink = isMint ? 'var(--mint-ink)' : 'var(--coral-ink)';

  return (
    <div
      className="stack-xs"
      style={{
        padding: '12px',
        borderRadius: 'var(--radius-md)',
        background: bg,
        border: `2px solid ${border}`,
        color: ink,
      }}
    >
      {option?.image && (
        <div className="media-16x9">
          <img src={option.image} alt={option.text || `Option ${OPTION_LETTERS[optionIndex]}`} />
        </div>
      )}
      <div className="row-center" style={{ gap: '8px' }}>
        <span
          style={{
            width: '26px',
            height: '26px',
            borderRadius: '9px',
            background: '#ffffff',
            color: ink,
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.84rem',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          {OPTION_LETTERS[optionIndex] || '?'}
        </span>
        <span style={{ fontWeight: 800, fontSize: '0.96rem' }}>
          {option?.text || `Photo Option ${OPTION_LETTERS[optionIndex]}`}
        </span>
      </div>
    </div>
  );
}

export function ReviewScreen() {
  const { code, playerId: routePlayerId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { player } = usePlayer();

  const targetPlayerId = routePlayerId || player?.id;
  const initialStateReview =
    location.state?.reviewData &&
    location.state.reviewData.quiz?.code === String(code || '').toUpperCase() &&
    location.state.reviewData.player?.id === targetPlayerId
      ? location.state.reviewData
      : null;

  const [review, setReview] = useState(initialStateReview);
  const [loading, setLoading] = useState(!initialStateReview);
  const [error, setError] = useState('');
  const confettiFiredRef = useRef(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (initialStateReview) {
        setReview(initialStateReview);
        setLoading(false);
        return;
      }
      if (!targetPlayerId) {
        setError('No player selected for review.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const data = await getPlayerReview(code, targetPlayerId);
        if (active) setReview(data);
      } catch (err) {
        if (active) setError(err?.message || 'Review not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [code, targetPlayerId, initialStateReview]);

  // Confetti for a good score right after completing the quiz
  useEffect(() => {
    if (!review || confettiFiredRef.current) return;
    const justCompleted = Boolean(location.state?.justCompleted);
    const ratio = review.total > 0 ? review.score / review.total : 0;
    if (justCompleted && ratio >= 0.6) {
      confettiFiredRef.current = true;
      launchCelebrationConfetti({ intensity: ratio >= 0.85 ? 'big' : 'normal' });
    }
  }, [review, location.state]);

  return (
    <div className="app-shell app-shell--wide">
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
          <PopCard style={{ textAlign: 'center', padding: '40px 20px' }}>
            <p style={{ fontWeight: 800 }}>Loading review...</p>
          </PopCard>
        ) : error || !review ? (
          <PopCard tone="pink" className="stack-md" style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.5rem' }}>Review unavailable</h1>
            <p className="text-muted">{error}</p>
            <BouncyButton variant="lavender" full onClick={() => navigate(`/leaderboard/${code}`)}>
              <Trophy size={18} />
              <span>View Leaderboard</span>
            </BouncyButton>
          </PopCard>
        ) : (
          <>
            {/* Score Summary Card */}
            <PopCard tone="pink" className="stack-md" style={{ textAlign: 'center' }}>
              <div className="row-center" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span className="pill pill--lavender">{review.quiz.title}</span>
                <span className="pill pill--peach">
                  {review.player.name} #{review.player.tag}
                </span>
              </div>

              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 'clamp(2.5rem, 9vw, 3.4rem)',
                    lineHeight: 1.05,
                    color: 'var(--ink-primary)',
                  }}
                >
                  {review.score} / {review.total}
                </div>
                <p
                  style={{
                    fontWeight: 800,
                    fontSize: '1.05rem',
                    color: 'var(--pink-700)',
                    marginTop: '6px',
                  }}
                >
                  {getScoreVerdict(review.score, review.total)}
                </p>
              </div>

              {/* Explicit Correct & Wrong Counters */}
              <div
                className="row-center"
                style={{ justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}
              >
                <span className="pill pill--mint" style={{ fontSize: '0.95rem', padding: '8px 16px' }}>
                  <CheckCircle2 size={17} />
                  <span>{review.score} Correct</span>
                </span>
                <span className="pill pill--coral" style={{ fontSize: '0.95rem', padding: '8px 16px' }}>
                  <XCircle size={17} />
                  <span>{review.wrongCount} Wrong</span>
                </span>
              </div>

              <div className="row-center" style={{ gap: '10px', flexWrap: 'wrap' }}>
                <BouncyButton
                  variant="lavender"
                  size="lg"
                  onClick={() => navigate(`/leaderboard/${review.quiz.code}`)}
                  style={{ flex: 1.3 }}
                >
                  <Trophy size={20} />
                  <span>Leaderboard</span>
                </BouncyButton>
                <BouncyButton
                  variant="soft"
                  size="lg"
                  onClick={() => navigate('/')}
                  style={{ flex: 1 }}
                >
                  <Home size={18} />
                  <span>Home</span>
                </BouncyButton>
              </div>
            </PopCard>

            {/* Question-by-Question Review */}
            <div className="stack-sm">
              <h2 style={{ fontSize: '1.3rem', paddingLeft: '4px' }}>
                <Sparkles
                  size={18}
                  style={{ display: 'inline', verticalAlign: '-3px', marginRight: '6px', color: 'var(--pink-500)' }}
                />
                Answer Breakdown
              </h2>

              {review.items.map((item, idx) => (
                <PopCard key={item.questionId} delay={Math.min(idx * 0.04, 0.25)} className="stack-sm">
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
                    <span className="pill pill--lavender">Question {idx + 1}</span>
                    <span className={`pill ${item.isCorrect ? 'pill--mint' : 'pill--coral'}`}>
                      {item.isCorrect ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      <span>{item.isCorrect ? 'Right' : 'Wrong'}</span>
                    </span>
                  </div>

                  {item.image && (
                    <div className="media-16x9">
                      <img src={item.image} alt={`Question ${idx + 1}`} />
                    </div>
                  )}

                  <h3 style={{ fontSize: '1.15rem', lineHeight: 1.3 }}>{item.text}</h3>

                  <div className="stack-xs">
                    <span
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 800,
                        color: item.isCorrect ? 'var(--mint-ink)' : 'var(--coral-ink)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {review.player.name}’s answer
                    </span>
                    <OptionSnippet
                      option={item.options[item.selectedIndex]}
                      optionIndex={item.selectedIndex}
                      tone={item.isCorrect ? 'mint' : 'coral'}
                    />
                  </div>

                  {!item.isCorrect && (
                    <div className="stack-xs">
                      <span
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 800,
                          color: 'var(--mint-ink)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                        }}
                      >
                        Correct answer
                      </span>
                      <OptionSnippet
                        option={item.options[item.correctIndex]}
                        optionIndex={item.correctIndex}
                        tone="mint"
                      />
                    </div>
                  )}

                  {item.explanation && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--surface-peach)',
                        border: '1.5px solid var(--peach-200)',
                        color: '#673014',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '8px',
                        fontSize: '0.92rem',
                        fontWeight: 700,
                      }}
                    >
                      <MessageCircleHeart size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <span style={{ fontWeight: 800 }}>
                          {review.quiz.creatorName}’s note:{' '}
                        </span>
                        <span>{item.explanation}</span>
                      </div>
                    </div>
                  )}
                </PopCard>
              ))}
            </div>

            <BouncyButton
              variant="lavender"
              size="lg"
              full
              onClick={() => navigate(`/leaderboard/${review.quiz.code}`)}
            >
              <Trophy size={20} />
              <span>Go to Leaderboard</span>
            </BouncyButton>
          </>
        )}
      </ScreenTransition>
    </div>
  );
}
