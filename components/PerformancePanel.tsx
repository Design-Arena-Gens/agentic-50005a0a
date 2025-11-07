'use client';

import { useMemo } from 'react';

import type { Difficulty, QuizSnapshot } from '@/lib/types';

interface PerformancePanelProps {
  latestAccuracy: number | null;
  latestDifficulty: Difficulty | null;
  history: QuizSnapshot[];
  metadata: { pages: number | null; textLength: number } | null;
}

const difficultyCopy: Record<Difficulty, { label: string; tone: string }> = {
  easy: { label: 'Easy', tone: 'rgba(16, 185, 129, 0.12)' },
  medium: { label: 'Medium', tone: 'rgba(59, 130, 246, 0.12)' },
  hard: { label: 'Hard', tone: 'rgba(244, 114, 182, 0.12)' }
};

export default function PerformancePanel({ latestAccuracy, latestDifficulty, history, metadata }: PerformancePanelProps) {
  const aggregate = useMemo(() => {
    if (!history.length) return { avg: 0, attempts: 0, high: 0 };
    const scores = history.map((item) => item.accuracy);
    const avg = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
    const high = Math.max(...scores);
    return { avg, attempts: history.length, high };
  }, [history]);

  return (
    <aside className="card" style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <div className="badge">Performance Radar</div>
        <h2>Measure retention through every quiz round</h2>
        <p>
          Track accuracy trends, revisit historic quiz attempts, and evaluate how difficulty adjustments impact mastery. Export MCQs to continue spaced repetition beyond the platform.
        </p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span style={{ color: '#475569', fontWeight: 600 }}>Latest accuracy</span>
          <strong>{latestAccuracy !== null ? `${latestAccuracy}%` : '—'}</strong>
          <small style={{ color: '#64748b' }}>Most recent completed quiz</small>
        </div>
        <div className="stat-card">
          <span style={{ color: '#475569', fontWeight: 600 }}>Average accuracy</span>
          <strong>{aggregate.attempts ? `${aggregate.avg}%` : '—'}</strong>
          <small style={{ color: '#64748b' }}>Across {aggregate.attempts} saved sessions</small>
        </div>
        <div className="stat-card">
          <span style={{ color: '#475569', fontWeight: 600 }}>Best streak</span>
          <strong>{aggregate.attempts ? `${aggregate.high}%` : '—'}</strong>
          <small style={{ color: '#64748b' }}>Highest accuracy so far</small>
        </div>
      </div>

      <div style={{ borderRadius: '14px', padding: '1.25rem 1.5rem', background: 'rgba(15, 23, 42, 0.03)', border: '1px dashed rgba(99, 102, 241, 0.32)' }}>
        <p style={{ margin: 0, color: '#0f172a', fontWeight: 600 }}>Session metadata</p>
        <ul style={{ margin: '0.75rem 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: '0.5rem' }}>
          <li style={{ color: '#475569' }}>Source length: {metadata?.textLength ? `${metadata.textLength.toLocaleString()} characters` : '—'}</li>
          <li style={{ color: '#475569' }}>PDF pages parsed: {metadata?.pages ?? '—'}</li>
          <li style={{ color: '#475569' }}>
            Recent difficulty:{' '}
            {latestDifficulty ? (
              <span className="badge" style={{ background: difficultyCopy[latestDifficulty].tone }}>
                {difficultyCopy[latestDifficulty].label}
              </span>
            ) : (
              '—'
            )}
          </li>
        </ul>
      </div>

      <div>
        <p style={{ margin: 0, color: '#475569', fontWeight: 600 }}>Session history</p>
        <div style={{ marginTop: '0.75rem', display: 'grid', gap: '0.65rem' }}>
          {history.length === 0 && <span style={{ color: '#94a3b8' }}>Complete a quiz to capture your first analytics snapshot.</span>}
          {history.map((snapshot) => (
            <div
              key={snapshot.id}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                border: '1px solid rgba(148, 163, 184, 0.28)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <strong style={{ display: 'block', color: '#0f172a' }}>{snapshot.accuracy}% accuracy</strong>
                <small style={{ color: '#64748b' }}>
                  {new Date(snapshot.createdAt).toLocaleString(undefined, {
                    hour12: false,
                    hour: '2-digit',
                    minute: '2-digit',
                    month: 'short',
                    day: '2-digit'
                  })}{' '}
                  · {snapshot.totalQuestions} questions
                </small>
              </div>
              <span className="badge">{snapshot.difficulty.toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
