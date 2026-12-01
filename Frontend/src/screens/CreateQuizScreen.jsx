import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ImagePlus,
  Lock,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { createQuiz } from '../api';
import { usePlayer } from '../context/PlayerContext';
import { AppHeader } from '../components/AppHeader';
import { ImageCropModal } from '../components/ImageCropModal';
import { BouncyButton, PopCard, ScreenTransition } from '../components/MotionPrimitives';
import { NameGateModal } from '../components/NameGateModal';

const MIN_QUESTIONS = 5;
const MAX_QUESTIONS = 30;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function makeEmptyQuestion() {
  return {
    localId: `q_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    text: '',
    image: null,
    options: [
      { text: '', image: null },
      { text: '', image: null },
      { text: '', image: null },
      { text: '', image: null },
    ],
    correctIndex: null,
    explanation: '',
  };
}

function getQuestionIssue(question, index) {
  if (!question.text.trim()) {
    return `Question ${index + 1} needs question text.`;
  }
  for (let o = 0; o < 4; o += 1) {
    const opt = question.options[o];
    if (!opt.text.trim() && !opt.image) {
      return `Question ${index + 1}, Option ${OPTION_LETTERS[o]} needs text or a 16:9 image.`;
    }
  }
  if (typeof question.correctIndex !== 'number') {
    return `Question ${index + 1} needs one option marked as correct.`;
  }
  return null;
}

export function CreateQuizScreen() {
  const { player } = usePlayer();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState(() => [makeEmptyQuestion()]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef(null);
  const [cropTarget, setCropTarget] = useState(null);
  const [pendingFile, setPendingFile] = useState(null);

  const activeQuestion = questions[activeIndex] || questions[0];
  const validCount = questions.filter((q, idx) => !getQuestionIssue(q, idx)).length;
  const meetsMinimum = questions.length >= MIN_QUESTIONS;

  function updateActiveQuestion(updater) {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === activeIndex ? updater(q) : q))
    );
    if (error) setError('');
  }

  function handleAddQuestion() {
    if (questions.length >= MAX_QUESTIONS) return;
    const next = [...questions, makeEmptyQuestion()];
    setQuestions(next);
    setActiveIndex(next.length - 1);
    setError('');
  }

  function handleRemoveQuestion(idxToRemove) {
    if (questions.length <= 1) return;
    const next = questions.filter((_, idx) => idx !== idxToRemove);
    setQuestions(next);
    setActiveIndex((prev) => Math.min(prev, next.length - 1));
    setError('');
  }

  function openImagePicker(target) {
    setCropTarget(target);
    fileInputRef.current?.click();
  }

  function handleFileSelected(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) {
      setCropTarget(null);
      return;
    }
    setPendingFile(file);
  }

  function handleCropDone(croppedDataUrl) {
    if (!cropTarget) return;
    if (cropTarget.type === 'question') {
      updateActiveQuestion((q) => ({ ...q, image: croppedDataUrl }));
    } else if (cropTarget.type === 'option') {
      const targetOptIdx = cropTarget.optionIndex;
      updateActiveQuestion((q) => ({
        ...q,
        options: q.options.map((opt, idx) =>
          idx === targetOptIdx ? { ...opt, image: croppedDataUrl } : opt
        ),
      }));
    }
    setPendingFile(null);
    setCropTarget(null);
  }

  async function handleCompleteQuiz() {
    if (!player || submitting) return;

    if (questions.length < MIN_QUESTIONS) {
      setError(`Add at least ${MIN_QUESTIONS - questions.length} more question(s) before completing.`);
      return;
    }

    for (let i = 0; i < questions.length; i += 1) {
      const issue = getQuestionIssue(questions[i], i);
      if (issue) {
        setActiveIndex(i);
        setError(issue);
        return;
      }
    }

    setSubmitting(true);
    setError('');
    try {
      const created = await createQuiz({
        creatorId: player.id,
        creatorName: player.name,
        creatorTag: player.tag,
        title,
        questions,
      });
      navigate(`/share/${created.code}`, { replace: true });
    } catch (err) {
      setError(err?.message || 'Could not save quiz. Please check all questions.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className={`app-shell app-shell--wide ${!player ? 'app-blurred' : ''}`} aria-hidden={!player}>
        <AppHeader />

        <ScreenTransition className="stack-md">
          {/* Header & Counter Card */}
          <PopCard tone="pink" className="stack-sm">
            <div className="row-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <span className="pill pill--pink">
                <Sparkles size={14} /> Quiz Builder
              </span>
              <span className={`pill ${meetsMinimum ? 'pill--mint' : 'pill--peach'}`}>
                {questions.length} / {MAX_QUESTIONS} Questions •{' '}
                {meetsMinimum
                  ? `${validCount}/${questions.length} ready`
                  : `Need ${MIN_QUESTIONS - questions.length} more`}
              </span>
            </div>

            <h1 style={{ fontSize: '1.6rem' }}>Create your Besties? quiz</h1>

            <label className="stack-xs" htmlFor="quiz-title-input">
              <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                Quiz title (optional)
              </span>
              <input
                id="quiz-title-input"
                type="text"
                className="input-field"
                maxLength={70}
                placeholder={
                  player ? `How well do you know ${player.name}?` : 'How well do you know me?'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            {/* Question Switcher Strip */}
            <div className="stack-xs">
              <div className="row-between">
                <span style={{ fontWeight: 800, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                  Questions ({questions.length} of {MIN_QUESTIONS}–{MAX_QUESTIONS})
                </span>
                <BouncyButton
                  variant="soft"
                  size="sm"
                  disabled={questions.length >= MAX_QUESTIONS}
                  onClick={handleAddQuestion}
                >
                  <Plus size={16} />
                  <span>Add Question</span>
                </BouncyButton>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  overflowX: 'auto',
                  padding: '4px 2px 6px',
                  WebkitOverflowScrolling: 'touch',
                }}
              >
                {questions.map((q, idx) => {
                  const isActive = idx === activeIndex;
                  const complete = !getQuestionIssue(q, idx);
                  return (
                    <button
                      key={q.localId}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      style={{
                        minHeight: '44px',
                        minWidth: '56px',
                        padding: '0 12px',
                        borderRadius: 'var(--radius-pill)',
                        border: isActive
                          ? '2.5px solid var(--pink-500)'
                          : complete
                            ? '2px solid var(--mint-border)'
                            : '2px solid var(--border-strong)',
                        background: isActive
                          ? 'var(--pink-500)'
                          : complete
                            ? 'var(--mint-bg)'
                            : '#ffffff',
                        color: isActive
                          ? '#ffffff'
                          : complete
                            ? 'var(--mint-ink)'
                            : 'var(--ink-primary)',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <span>Q{idx + 1}</span>
                      {complete && <Check size={14} strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </PopCard>

          {/* Active Question Editor Card */}
          <PopCard key={activeQuestion.localId} className="stack-md">
            <div className="row-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <h2 style={{ fontSize: '1.3rem' }}>Question {activeIndex + 1}</h2>
              {questions.length > 1 && (
                <BouncyButton
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveQuestion(activeIndex)}
                  style={{
                    color: 'var(--coral-ink)',
                    background: 'var(--coral-bg)',
                    borderColor: 'var(--coral-border)',
                  }}
                >
                  <Trash2 size={16} />
                  <span>Delete</span>
                </BouncyButton>
              )}
            </div>

            {/* Optional 16:9 Question Image on Top */}
            <div className="stack-xs">
              <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                Question photo (optional, 16:9)
              </span>

              {activeQuestion.image ? (
                <div className="stack-xs">
                  <div className="media-16x9">
                    <img src={activeQuestion.image} alt={`Question ${activeIndex + 1}`} />
                  </div>
                  <div className="row-center" style={{ gap: '8px', flexWrap: 'wrap' }}>
                    <BouncyButton
                      variant="soft"
                      size="sm"
                      onClick={() => openImagePicker({ type: 'question' })}
                    >
                      <ImagePlus size={16} />
                      <span>Replace 16:9 photo</span>
                    </BouncyButton>
                    <BouncyButton
                      variant="ghost"
                      size="sm"
                      onClick={() => updateActiveQuestion((q) => ({ ...q, image: null }))}
                      style={{ color: 'var(--coral-ink)' }}
                    >
                      <Trash2 size={16} />
                      <span>Remove</span>
                    </BouncyButton>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openImagePicker({ type: 'question' })}
                  style={{
                    minHeight: '54px',
                    width: '100%',
                    borderRadius: 'var(--radius-md)',
                    border: '2px dashed var(--lavender-300)',
                    background: 'var(--surface-lavender)',
                    color: 'var(--lavender-700)',
                    fontWeight: 800,
                    fontSize: '0.94rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    padding: '12px',
                  }}
                >
                  <ImagePlus size={19} />
                  <span>Add 16:9 photo on top</span>
                </button>
              )}
            </div>

            {/* Question Text */}
            <label className="stack-xs" htmlFor={`question-text-${activeQuestion.localId}`}>
              <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                Question text *
              </span>
              <textarea
                id={`question-text-${activeQuestion.localId}`}
                className="textarea-field"
                placeholder="Ask something fun about yourself..."
                maxLength={220}
                value={activeQuestion.text}
                onChange={(e) =>
                  updateActiveQuestion((q) => ({ ...q, text: e.target.value }))
                }
              />
            </label>

            {/* Exactly 4 Options */}
            <div className="stack-sm">
              <div className="row-between" style={{ flexWrap: 'wrap', gap: '4px' }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                  4 Options (tap one to mark as correct) *
                </span>
              </div>

              {activeQuestion.options.map((option, optIdx) => {
                const isCorrect = activeQuestion.correctIndex === optIdx;
                return (
                  <div
                    key={OPTION_LETTERS[optIdx]}
                    className="stack-xs"
                    style={{
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      border: isCorrect
                        ? '2.5px solid var(--mint-solid)'
                        : '2px solid var(--border-soft)',
                      background: isCorrect ? 'var(--mint-bg)' : 'var(--surface-soft)',
                      transition: 'border-color 150ms ease, background 150ms ease',
                    }}
                  >
                    <div className="row-between" style={{ gap: '8px', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: isCorrect ? 'var(--mint-ink)' : 'var(--ink-secondary)',
                        }}
                      >
                        Option {OPTION_LETTERS[optIdx]}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateActiveQuestion((q) => ({ ...q, correctIndex: optIdx }))
                        }
                        aria-pressed={isCorrect}
                        style={{
                          minHeight: '44px',
                          padding: '6px 14px',
                          borderRadius: 'var(--radius-pill)',
                          border: isCorrect
                            ? '2px solid var(--mint-solid)'
                            : '2px solid var(--border-strong)',
                          background: isCorrect ? 'var(--mint-solid)' : '#ffffff',
                          color: isCorrect ? '#ffffff' : 'var(--ink-secondary)',
                          fontFamily: 'var(--font-display)',
                          fontWeight: 700,
                          fontSize: '0.86rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        <CheckCircle2 size={16} />
                        <span>{isCorrect ? 'Correct Answer' : 'Mark Correct'}</span>
                      </button>
                    </div>

                    <input
                      type="text"
                      className="input-field"
                      aria-label={`Option ${OPTION_LETTERS[optIdx]} text`}
                      placeholder={`Option ${OPTION_LETTERS[optIdx]} text (or use a 16:9 photo)`}
                      maxLength={120}
                      value={option.text}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateActiveQuestion((q) => ({
                          ...q,
                          options: q.options.map((item, idx) =>
                            idx === optIdx ? { ...item, text: val } : item
                          ),
                        }));
                      }}
                    />

                    {option.image ? (
                      <div className="stack-xs">
                        <div className="media-16x9">
                          <img src={option.image} alt={`Option ${OPTION_LETTERS[optIdx]}`} />
                        </div>
                        <div className="row-center" style={{ gap: '8px', flexWrap: 'wrap' }}>
                          <BouncyButton
                            variant="soft"
                            size="sm"
                            onClick={() =>
                              openImagePicker({ type: 'option', optionIndex: optIdx })
                            }
                          >
                            <ImagePlus size={15} />
                            <span>Replace 16:9 photo</span>
                          </BouncyButton>
                          <BouncyButton
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              updateActiveQuestion((q) => ({
                                ...q,
                                options: q.options.map((item, idx) =>
                                  idx === optIdx ? { ...item, image: null } : item
                                ),
                              }))
                            }
                            style={{ color: 'var(--coral-ink)' }}
                          >
                            <Trash2 size={15} />
                            <span>Remove</span>
                          </BouncyButton>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          openImagePicker({ type: 'option', optionIndex: optIdx })
                        }
                        style={{
                          minHeight: '44px',
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1.5px dashed var(--border-strong)',
                          background: '#ffffff',
                          color: 'var(--ink-secondary)',
                          fontWeight: 700,
                          fontSize: '0.86rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        <ImagePlus size={16} />
                        <span>Add optional 16:9 image</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Optional Explanation */}
            <label className="stack-xs" htmlFor={`explanation-${activeQuestion.localId}`}>
              <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                Explanation (optional)
              </span>
              <textarea
                id={`explanation-${activeQuestion.localId}`}
                className="textarea-field"
                placeholder="Shown on your friends' review screen after they finish..."
                maxLength={240}
                value={activeQuestion.explanation}
                onChange={(e) =>
                  updateActiveQuestion((q) => ({ ...q, explanation: e.target.value }))
                }
                style={{ minHeight: '72px' }}
              />
            </label>

            {/* Quick Prev / Next / Add Footer */}
            <div className="row-between" style={{ gap: '10px', flexWrap: 'wrap' }}>
              <BouncyButton
                variant="soft"
                size="sm"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              >
                Previous
              </BouncyButton>

              {activeIndex < questions.length - 1 ? (
                <BouncyButton
                  variant="lavender"
                  size="sm"
                  onClick={() => setActiveIndex((i) => i + 1)}
                >
                  Next Question
                </BouncyButton>
              ) : (
                <BouncyButton
                  variant="lavender"
                  size="sm"
                  disabled={questions.length >= MAX_QUESTIONS}
                  onClick={handleAddQuestion}
                >
                  <Plus size={16} />
                  <span>
                    {questions.length >= MAX_QUESTIONS ? 'Max 30 reached' : 'Add Another Question'}
                  </span>
                </BouncyButton>
              )}
            </div>
          </PopCard>

          {/* Complete Quiz Card */}
          <PopCard tone="peach" className="stack-sm">
            {error && <div className="error-banner">{error}</div>}

            {!meetsMinimum && (
              <p style={{ fontWeight: 800, fontSize: '0.92rem', color: '#7c3413' }}>
                Add {MIN_QUESTIONS - questions.length} more{' '}
                {MIN_QUESTIONS - questions.length === 1 ? 'question' : 'questions'} to unlock
                completing ({questions.length}/{MIN_QUESTIONS} minimum).
              </p>
            )}

            <BouncyButton
              variant="pink"
              size="lg"
              full
              disabled={!meetsMinimum || submitting}
              onClick={handleCompleteQuiz}
            >
              <Check size={20} />
              <span>{submitting ? 'Publishing Quiz...' : 'Complete Quiz'}</span>
            </BouncyButton>

            <p
              className="text-muted row-center"
              style={{ fontSize: '0.84rem', justifyContent: 'center', fontWeight: 700, gap: '6px' }}
            >
              <Lock size={14} />
              <span>Once completed, your quiz is final — no editing or deleting.</span>
            </p>
          </PopCard>
        </ScreenTransition>
      </div>

      {/* Hidden File Input for Question & Option Photos */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        style={{ display: 'none' }}
      />

      {pendingFile && (
        <ImageCropModal
          file={pendingFile}
          onCancel={() => {
            setPendingFile(null);
            setCropTarget(null);
          }}
          onCropComplete={handleCropDone}
        />
      )}

      {!player && <NameGateModal />}
    </>
  );
}
