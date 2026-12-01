import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles, ArrowRight } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { BouncyButton } from './MotionPrimitives';

export function NameGateModal({
  quizPreview = null,
  onSuccess,
  title = 'Who’s playing?',
  subtitle = 'Pick a name so your friends know who scored what. Every time you enter a name, you get a fresh player badge.',
  ctaLabel = 'Continue',
}) {
  const { joinAsNewPlayer } = usePlayer();
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const shouldReduceMotion = useReducedMotion();

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please type a name first!');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const created = await joinAsNewPlayer(trimmed);
      if (onSuccess) {
        onSuccess(created);
      }
    } catch (err) {
      setError(err?.message || 'Could not create player. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="gate-backdrop" role="dialog" aria-modal="true" aria-labelledby="name-gate-heading">
      <motion.div
        className="card card--pink stack-md"
        style={{
          width: '100%',
          maxWidth: '420px',
          boxShadow: 'var(--shadow-float)',
          borderColor: 'var(--pink-200)',
        }}
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={shouldReduceMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 360, damping: 22 }}
      >
        <div className="stack-xs" style={{ alignItems: 'center', textAlign: 'center' }}>
          <div
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, var(--pink-500), var(--lavender-500))',
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              boxShadow: '0 10px 20px -6px rgba(236, 72, 144, 0.5)',
              marginBottom: '4px',
            }}
          >
            {quizPreview ? <Heart size={28} fill="currentColor" /> : <Sparkles size={28} />}
          </div>

          {quizPreview ? (
            <>
              <span className="pill pill--lavender">
                Quiz Code: {quizPreview.code}
              </span>
              <h1 id="name-gate-heading" style={{ fontSize: '1.6rem', marginTop: '4px' }}>
                {quizPreview.title}
              </h1>
              <p className="text-muted" style={{ fontSize: '0.94rem', fontWeight: 700 }}>
                By {quizPreview.creatorName}{' '}
                <span className="player-tag">#{quizPreview.creatorTag}</span> •{' '}
                {quizPreview.questionCount} questions
              </p>
            </>
          ) : (
            <>
              <span className="pill pill--pink">Welcome to Besties?</span>
              <h1 id="name-gate-heading" style={{ fontSize: '1.75rem', marginTop: '2px' }}>
                {title}
              </h1>
              <p className="text-muted" style={{ fontSize: '0.95rem' }}>
                {subtitle}
              </p>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="stack-sm">
          <label className="stack-xs" htmlFor="player-name-input">
            <span style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
              Your name
            </span>
            <input
              id="player-name-input"
              type="text"
              className="input-field"
              placeholder="e.g. Alex, Maya, Jordan..."
              maxLength={28}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              autoComplete="off"
              autoFocus
            />
          </label>

          {error && <div className="error-banner">{error}</div>}

          <BouncyButton
            type="submit"
            variant="pink"
            size="lg"
            full
            disabled={submitting}
          >
            <span>{submitting ? 'Creating your badge...' : quizPreview ? 'Start Quiz' : ctaLabel}</span>
            <ArrowRight size={20} />
          </BouncyButton>

          <p
            className="text-subtle"
            style={{ fontSize: '0.82rem', textAlign: 'center', fontWeight: 600 }}
          >
            No account or password needed. Duplicate names get a unique #number.
          </p>
        </form>
      </motion.div>
    </div>
  );
}
