import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Home } from 'lucide-react';
import { getQuizByCode, hasPlayerAttempted, submitAnswers } from '../api';
import { usePlayer } from '../context/PlayerContext';
import {
  BouncyButton,
  BouncyProgressBar,
  PopCard,
} from '../components/MotionPrimitives';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function PlayScreen() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { player } = usePlayer();
  const shouldReduceMotion = useReducedMotion();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [tappedIndex, setTappedIndex] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const lockRef = useRef(false);

  useEffect(() => {
    if (!player) return undefined;
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [quizData, attempted] = await Promise.all([
          getQuizByCode(code),
          hasPlayerAttempted(code, player.id),
        ]);
        if (!active) return;
        if (attempted) {
          navigate(`/review/${quizData.code}/${player.id}`, { replace: true });
          return;
        }
        setQuiz(quizData);
      } catch (err) {
        if (active) setError(err?.message || 'Could not load quiz.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [code, player, navigate]);

  if (!player) {
    return <Navigate to={`/q/${code}`} replace />;
  }

  async function handleSelectOption(optionIdx) {
    if (lockRef.current || submitting || !quiz) return;
    lockRef.current = true;
    setTappedIndex(optionIdx);

    const nextAnswers = [...answers, optionIdx];
    const isLast = currentIndex >= quiz.questions.length - 1;

    setTimeout(async () => {
      if (!isLast) {
        setAnswers(nextAnswers);
        setCurrentIndex((prev) => prev + 1);
        setTappedIndex(null);
        lockRef.current = false;
        return;
      }

      setSubmitting(true);
      try {
        const reviewData = await submitAnswers({
          code: quiz.code,
          playerId: player.id,
          answers: nextAnswers,
        });
        navigate(`/review/${quiz.code}/${player.id}`, {
          replace: true,
          state: { justCompleted: true, reviewData },
        });
      } catch (err) {
        setError(err?.message || 'Could not submit answers.');
        setSubmitting(false);
        setTappedIndex(null);
        lockRef.current = false;
      }
    }, 180);
  }

  if (loading) {
    return (
      <div className="app-shell" style={{ justifyContent: 'center' }}>
        <PopCard style={{ textAlign: 'center', padding: '40px 20px' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 600 }}>
            Loading questions...
          </p>
        </PopCard>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="app-shell" style={{ justifyContent: 'center' }}>
        <PopCard tone="pink" className="stack-md" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.5rem' }}>Oops!</h1>
          <p className="text-muted">{error || 'Quiz could not be loaded.'}</p>
          <BouncyButton variant="pink" full onClick={() => navigate('/')}>
            <Home size={18} />
            <span>Back to Home</span>
          </BouncyButton>
        </PopCard>
      </div>
    );
  }

  const totalQuestions = quiz.questions.length;
  const question = quiz.questions[currentIndex];
  const hasAnyOptionImages = question.options.some((o) => Boolean(o.image));

  return (
    <div className="app-shell" style={{ justifyContent: 'space-between', minHeight: '100dvh' }}>
      {/* Focused Play Progress Header (no back navigation) */}
      <div className="stack-sm">
        <div className="row-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '1rem',
              color: 'var(--ink-secondary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '65%',
            }}
          >
            {quiz.title}
          </span>

          <span className="pill pill--lavender" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {currentIndex + 1} / {totalQuestions}
          </span>
        </div>

        <BouncyProgressBar current={currentIndex + 1} total={totalQuestions} />
      </div>

      {/* Single Full-Screen Question Card */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '12px 0' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={question.id}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 28, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -28, scale: 0.97 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 360, damping: 24 }
            }
            className="card stack-md"
            style={{ width: '100%' }}
          >
            {question.image && (
              <div className="media-16x9">
                <img src={question.image} alt={`Question ${currentIndex + 1}`} />
              </div>
            )}

            <h1
              style={{
                fontSize: 'clamp(1.3rem, 4.4vw, 1.68rem)',
                lineHeight: 1.25,
                textAlign: 'center',
              }}
            >
              {question.text}
            </h1>

            {/* 4 Options — neutral press feedback only, zero right/wrong clue */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: hasAnyOptionImages
                  ? 'repeat(auto-fit, minmax(210px, 1fr))'
                  : '1fr',
                gap: '12px',
              }}
            >
              {question.options.map((option, idx) => {
                const isTapped = tappedIndex === idx;
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSelectOption(idx)}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.015 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.95, y: 2 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'stretch',
                      gap: '10px',
                      minHeight: '56px',
                      width: '100%',
                      padding: option.image ? '10px' : '14px 16px',
                      borderRadius: 'var(--radius-md)',
                      border: isTapped
                        ? '2.5px solid var(--lavender-500)'
                        : '2px solid var(--border-strong)',
                      background: isTapped
                        ? 'var(--surface-lavender)'
                        : 'rgba(255, 255, 255, 0.98)',
                      boxShadow: isTapped
                        ? '0 2px 0 var(--lavender-300)'
                        : '0 4px 0 #eadbf3, var(--shadow-soft)',
                      cursor: submitting ? 'wait' : 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {option.image && (
                      <div className="media-16x9">
                        <img
                          src={option.image}
                          alt={option.text || `Option ${OPTION_LETTERS[idx]}`}
                        />
                      </div>
                    )}

                    <div className="row-center" style={{ gap: '10px' }}>
                      <span
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '11px',
                          background: isTapped ? 'var(--lavender-500)' : 'var(--surface-pink)',
                          color: isTapped ? '#ffffff' : 'var(--pink-700)',
                          fontFamily: 'var(--font-display)',
                          fontWeight: 700,
                          fontSize: '0.94rem',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      {option.text && (
                        <span
                          style={{
                            fontWeight: 800,
                            fontSize: '1rem',
                            color: 'var(--ink-primary)',
                            lineHeight: 1.3,
                          }}
                        >
                          {option.text}
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Subtle footer note */}
      <p
        className="text-subtle"
        style={{
          textAlign: 'center',
          fontSize: '0.82rem',
          fontWeight: 700,
          paddingBottom: '4px',
        }}
      >
        {submitting
          ? 'Tallying your score...'
          : `Playing as ${player.name} #${player.tag} • Answers are final on tap`}
      </p>
    </div>
  );
}
