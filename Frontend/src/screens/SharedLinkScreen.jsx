import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';
import { getQuizByCode } from '../api';
import { NameGateModal } from '../components/NameGateModal';
import { BouncyButton, PopCard } from '../components/MotionPrimitives';
import { AppHeader } from '../components/AppHeader';

export function SharedLinkScreen() {
  const { code } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getQuizByCode(code);
        if (active) setQuiz(data);
      } catch (err) {
        if (active) setError(err?.message || 'Quiz not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [code]);

  if (loading) {
    return (
      <div className="app-shell">
        <AppHeader showPlayerControls={false} />
        <PopCard style={{ textAlign: 'center', padding: '36px 20px' }}>
          <p style={{ fontWeight: 800, fontSize: '1.1rem' }}>Opening your invite...</p>
        </PopCard>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="app-shell">
        <AppHeader showPlayerControls={false} />
        <PopCard tone="pink" className="stack-md" style={{ textAlign: 'center' }}>
          <AlertCircle size={36} style={{ color: 'var(--coral-solid)', margin: '0 auto' }} />
          <h1 style={{ fontSize: '1.5rem' }}>Quiz not found</h1>
          <p className="text-muted">{error || 'This share link does not match a quiz.'}</p>
          <BouncyButton variant="pink" full onClick={() => navigate('/')}>
            <Home size={18} />
            <span>Go to Home</span>
          </BouncyButton>
        </PopCard>
      </div>
    );
  }

  // Blurred quiz background + Name Gate directly on top (skipping Home)
  return (
    <>
      <div className="app-shell app-blurred" aria-hidden="true">
        <AppHeader showPlayerControls={false} />
        <PopCard tone="lavender" className="stack-md">
          <span className="pill pill--peach" style={{ alignSelf: 'flex-start' }}>
            Question 1 of {quiz.questionCount}
          </span>
          <h2 style={{ fontSize: '1.45rem' }}>{quiz.title}</h2>
          <div className="stack-sm">
            {['Option A', 'Option B', 'Option C', 'Option D'].map((placeholder) => (
              <div
                key={placeholder}
                style={{
                  height: '56px',
                  borderRadius: 'var(--radius-md)',
                  background: '#fff',
                  border: '2px solid var(--border-soft)',
                }}
              />
            ))}
          </div>
        </PopCard>
      </div>

      <NameGateModal
        quizPreview={quiz}
        onSuccess={() => {
          navigate(`/play/${quiz.code}`, { replace: true });
        }}
      />
    </>
  );
}
