import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Copy, Home, PartyPopper, Share2 } from 'lucide-react';
import { getQuizByCode } from '../api';
import { AppHeader } from '../components/AppHeader';
import { BouncyButton, PopCard, ScreenTransition } from '../components/MotionPrimitives';
import { launchCelebrationConfetti } from '../utils/confetti';

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export function ShareScreen() {
  const { code } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedType, setCopiedType] = useState('');
  const [shareNote, setShareNote] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await getQuizByCode(code);
        if (active) {
          setQuiz(data);
          launchCelebrationConfetti({ intensity: 'normal' });
        }
      } catch (err) {
        if (active) setError(err?.message || 'Could not load your quiz.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [code]);

  const shareCode = quiz?.code || String(code || '').toUpperCase();
  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/q/${shareCode}` : `/q/${shareCode}`;

  async function handleCopyLink() {
    try {
      await copyText(shareUrl);
      setCopiedType('link');
      setShareNote('');
      setTimeout(() => setCopiedType(''), 2200);
    } catch {
      setShareNote('Could not copy automatically — please select and copy the link.');
    }
  }

  async function handleCopyCode() {
    try {
      await copyText(shareCode);
      setCopiedType('code');
      setShareNote('');
      setTimeout(() => setCopiedType(''), 2000);
    } catch {
      setShareNote('Could not copy code automatically.');
    }
  }

  async function handleNativeShare() {
    setShareNote('');
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Besties?',
          text: `Think you know me? Take "${quiz?.title || 'my Besties? quiz'}"!`,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    // Fallback when native Web Share API is unavailable (e.g. desktop browsers)
    try {
      await copyText(shareUrl);
      setCopiedType('link');
      setShareNote('Native share sheet isn’t supported in this browser — link copied instead!');
      setTimeout(() => setCopiedType(''), 2400);
    } catch {
      setShareNote('Native share sheet is unavailable in this browser. Use Copy Link above.');
    }
  }

  return (
    <div className="app-shell">
      <AppHeader />

      <ScreenTransition className="stack-md">
        {loading ? (
          <PopCard style={{ textAlign: 'center', padding: '36px 20px' }}>
            <p style={{ fontWeight: 800 }}>Getting your share link ready...</p>
          </PopCard>
        ) : error ? (
          <PopCard tone="pink" className="stack-md" style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.5rem' }}>Quiz not found</h1>
            <p className="text-muted">{error}</p>
            <BouncyButton variant="pink" full onClick={() => navigate('/')}>
              <Home size={18} />
              <span>Back to Home</span>
            </BouncyButton>
          </PopCard>
        ) : (
          <PopCard tone="pink" className="stack-md" style={{ textAlign: 'center' }}>
            <div
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '22px',
                background: 'linear-gradient(135deg, var(--pink-500), var(--peach-500))',
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
                margin: '0 auto',
                boxShadow: '0 10px 22px -6px rgba(236, 72, 144, 0.45)',
              }}
            >
              <PartyPopper size={30} />
            </div>

            <div className="stack-xs">
              <span className="pill pill--mint" style={{ alignSelf: 'center' }}>
                Quiz Finalized & Live
              </span>
              <h1 style={{ fontSize: '1.75rem' }}>Send it to your besties!</h1>
              <p className="text-muted" style={{ fontSize: '0.96rem' }}>
                <strong>{quiz.title}</strong> ({quiz.questionCount} questions) is locked and ready.
              </p>
            </div>

            {/* Short Quiz Code */}
            <div
              className="stack-xs"
              style={{
                padding: '18px 16px',
                borderRadius: 'var(--radius-md)',
                background: '#ffffff',
                border: '2px solid var(--pink-200)',
              }}
            >
              <span className="text-subtle" style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Short Quiz Code
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                title="Tap to copy code"
                style={{
                  minHeight: '48px',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '2.15rem',
                  letterSpacing: '0.16em',
                  color: 'var(--pink-600)',
                }}
              >
                {shareCode}
              </button>
              <span className="text-subtle" style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                {copiedType === 'code' ? 'Code copied!' : 'Tap code to copy'}
              </span>
            </div>

            {/* Shareable Link Box */}
            <div
              className="stack-xs"
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.88)',
                border: '2px solid var(--lavender-200)',
                textAlign: 'left',
              }}
            >
              <span className="text-subtle" style={{ fontSize: '0.8rem', fontWeight: 800 }}>
                SHAREABLE LINK
              </span>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  color: 'var(--lavender-700)',
                  wordBreak: 'break-all',
                }}
              >
                {shareUrl}
              </div>
            </div>

            {/* Copy + Native Share Buttons (strictly NO leaderboard preview button here) */}
            <div className="stack-sm">
              <BouncyButton variant="pink" size="lg" full onClick={handleCopyLink}>
                {copiedType === 'link' ? <Check size={20} /> : <Copy size={20} />}
                <span>{copiedType === 'link' ? 'Link Copied!' : 'Copy Link'}</span>
              </BouncyButton>

              <BouncyButton variant="lavender" size="lg" full onClick={handleNativeShare}>
                <Share2 size={20} />
                <span>Share</span>
              </BouncyButton>
            </div>

            {shareNote && (
              <p
                style={{
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  color: 'var(--lavender-700)',
                  background: 'var(--surface-lavender)',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                {shareNote}
              </p>
            )}

            <BouncyButton variant="soft" full onClick={() => navigate('/')}>
              <Home size={18} />
              <span>Back to Home</span>
            </BouncyButton>
          </PopCard>
        )}
      </ScreenTransition>
    </div>
  );
}
