'use client';

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';

import type { MCQItem } from '@/lib/types';

interface QuizRunnerProps {
  mcqs: MCQItem[];
  onComplete: (summary: { correct: number; total: number; accuracy: number }) => void;
  onExport: () => void;
}

export default function QuizRunner({ mcqs, onComplete, onExport }: QuizRunnerProps) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setSelected({});
    setRevealed(false);
  }, [mcqs]);

  const answeredCount = Object.keys(selected).length;
  const allAnswered = answeredCount === mcqs.length && mcqs.length > 0;

  const summary = useMemo(() => {
    if (!revealed) {
      return { correct: 0, total: mcqs.length, accuracy: 0 };
    }
    const correct = mcqs.reduce((score, item) => {
      const userAnswer = selected[item.id];
      return userAnswer === item.answerId ? score + 1 : score;
    }, 0);
    const accuracy = mcqs.length ? Math.round((correct / mcqs.length) * 100) : 0;
    return { correct, total: mcqs.length, accuracy };
  }, [mcqs, revealed, selected]);

  useEffect(() => {
    if (revealed) {
      onComplete(summary);
    }
  }, [revealed, summary, onComplete]);

  const handleSelect = (questionId: string, optionId: string) => {
    if (revealed) return;
    setSelected((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const revealAnswers = () => {
    if (!allAnswered) return;
    setRevealed(true);
  };

  const retake = () => {
    setSelected({});
    setRevealed(false);
  };

  return (
    <section className="quiz-card">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0 }}>Interactive Quiz Workspace</h2>
          <p style={{ margin: '0.35rem 0 0', color: '#64748b' }}>
            Answer the generated MCQs below. Once all are answered, confirm to reveal the solution key and performance stats.
          </p>
        </div>
        <div className="badge">{answeredCount} / {mcqs.length} answered</div>
      </header>

      <div style={{ display: 'grid', gap: '1.5rem', marginTop: '1.8rem' }}>
        {mcqs.map((item, index) => {
          const userAnswer = selected[item.id];
          const correct = item.answerId;
          return (
            <article key={item.id} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.28)', paddingBottom: '1.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <h3 style={{ margin: 0 }}>Q{index + 1}. {item.question}</h3>
                <span className="badge" style={{ background: 'rgba(79, 70, 229, 0.12)', color: '#4338ca' }}>{item.difficulty.toUpperCase()}</span>
              </div>
              <p style={{ margin: '0.6rem 0 1.2rem', color: '#64748b' }}>{item.context}</p>
              <div className="options">
                {item.options.map((option) => {
                  const isSelected = userAnswer === option.id;
                  const isCorrect = revealed && option.id === correct;
                  const isIncorrect = revealed && isSelected && option.id !== correct;
                  const classes = [
                    'option-btn',
                    isSelected ? 'selected' : '',
                    isCorrect ? 'correct' : '',
                    isIncorrect ? 'incorrect' : ''
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={classes}
                      onClick={() => handleSelect(item.id, option.id)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      <footer className="quiz-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div className="progress-ring" style={{ '--angle': `${summary.accuracy * 3.6}deg` } as CSSProperties}>
            <span>{revealed ? `${summary.accuracy}%` : Math.round((answeredCount / mcqs.length) * 100)}%</span>
          </div>
          <div>
            <p style={{ margin: 0, color: '#475569', fontWeight: 600 }}>
              {revealed ? `${summary.correct} of ${summary.total} correct` : 'Progress through the quiz to unlock scoring insights.'}
            </p>
            <small style={{ color: '#64748b' }}>
              {revealed
                ? 'Review any incorrect responses, then retake or export the MCQ pack for later drills.'
                : 'Questions auto-save locally until you refresh or upload a new PDF.'}
            </small>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="secondary-btn" onClick={onExport}>
            Export MCQ Pack
          </button>
          {revealed ? (
            <button type="button" className="primary-btn" onClick={retake}>
              Retake Quiz
            </button>
          ) : (
            <button type="button" className="primary-btn" disabled={!allAnswered} onClick={revealAnswers}>
              Reveal Answers
            </button>
          )}
        </div>
      </footer>
    </section>
  );
}
