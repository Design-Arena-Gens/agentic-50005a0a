'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import PdfUpload from '@/components/PdfUpload';
import PerformancePanel from '@/components/PerformancePanel';
import QuizRunner from '@/components/QuizRunner';
import type { Difficulty, MCQItem, QuizSnapshot } from '@/lib/types';

const HISTORY_KEY = 'agentic-mcq-history';

export default function HomePage() {
  const [mcqs, setMcqs] = useState<MCQItem[]>([]);
  const [metadata, setMetadata] = useState<{ pages: number | null; textLength: number } | null>(null);
  const [activeDifficulty, setActiveDifficulty] = useState<Difficulty | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestAccuracy, setLatestAccuracy] = useState<number | null>(null);
  const [history, setHistory] = useState<QuizSnapshot[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as QuizSnapshot[];
        setHistory(parsed);
      }
    } catch (err) {
      console.warn('Failed to restore quiz history', err);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  const handleGenerate = useCallback(
    async ({ file, count, difficulty }: { file: File; count: number; difficulty: Difficulty }) => {
      setIsGenerating(true);
      setError(null);
      try {
        const payload = new FormData();
        payload.append('file', file);
        payload.append('count', String(count));
        payload.append('difficulty', difficulty);

        const response = await fetch('/api/generate', {
          method: 'POST',
          body: payload
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error ?? 'Unable to generate MCQs for this PDF.');
        }

        setMcqs(data.mcqs as MCQItem[]);
        setMetadata({
          pages: data.metadata?.pages ?? null,
          textLength: data.metadata?.textLength ?? 0
        });
        setActiveDifficulty(difficulty);
        setLatestAccuracy(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unexpected error. Please try again later.';
        setError(message);
        setMcqs([]);
      } finally {
        setIsGenerating(false);
      }
    },
    []
  );

  const handleExport = useCallback(() => {
    if (!mcqs.length) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      difficulty: activeDifficulty,
      metadata,
      items: mcqs
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `mcq-pack-${Date.now()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [activeDifficulty, mcqs, metadata]);

  const handleComplete = useCallback(
    ({ accuracy, correct, total }: { accuracy: number; correct: number; total: number }) => {
      setLatestAccuracy(accuracy);
      if (!activeDifficulty) return;
      const snapshot: QuizSnapshot = {
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        difficulty: activeDifficulty,
        totalQuestions: total,
        correct,
        accuracy
      };
      setHistory((prev) => [snapshot, ...prev].slice(0, 20));
    },
    [activeDifficulty]
  );

  const headline = useMemo(() => {
    if (!mcqs.length) {
      return 'Harness retrieval practice powered by your own study material.';
    }
    if (latestAccuracy !== null) {
      return `Great job! You scored ${latestAccuracy}% on the most recent run.`;
    }
    return 'Answer the generated questions below and reveal your mastery score.';
  }, [latestAccuracy, mcqs.length]);

  return (
    <main className="container">
      <section className="hero">
        <span className="badge" style={{ background: 'rgba(79, 70, 229, 0.1)', color: '#3730a3' }}>PDF-to-MCQ Intelligence</span>
        <h1>Agentic MCQ Studio</h1>
        <p>{headline}</p>
      </section>

      {error && (
        <div className="card" style={{ borderColor: 'rgba(220, 38, 38, 0.32)', background: 'rgba(254, 226, 226, 0.7)', color: '#991b1b' }}>
          <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Generation error</strong>
          <span>{error}</span>
        </div>
      )}

      <div className="panel-grid">
        <PdfUpload onGenerate={handleGenerate} isGenerating={isGenerating} />
        <PerformancePanel
          latestAccuracy={latestAccuracy}
          latestDifficulty={activeDifficulty}
          history={history}
          metadata={metadata}
        />
      </div>

      {mcqs.length > 0 && (
        <div style={{ marginTop: '2.75rem' }}>
          <QuizRunner mcqs={mcqs} onComplete={handleComplete} onExport={handleExport} />
        </div>
      )}

      {mcqs.length === 0 && !isGenerating && (
        <section className="card" style={{ marginTop: '2.75rem', textAlign: 'center', padding: '3rem' }}>
          <h2 style={{ marginBottom: '0.75rem' }}>Awaiting your first PDF</h2>
          <p style={{ margin: 0, color: '#64748b' }}>
            Upload a study guide or lecture note PDF to generate curated MCQs. Adjust difficulty to surface foundational or advanced concepts, then export the set for spaced repetition practice.
          </p>
        </section>
      )}
    </main>
  );
}
