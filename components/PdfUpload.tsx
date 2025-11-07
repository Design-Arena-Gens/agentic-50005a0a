'use client';

import { useId, useState } from 'react';

import type { Difficulty } from '@/lib/types';

interface PdfUploadProps {
  onGenerate: (params: { file: File; count: number; difficulty: Difficulty }) => Promise<void> | void;
  isGenerating: boolean;
}

const DEFAULT_COUNT = 10;

const difficultyCopy: Record<Difficulty, string> = {
  easy: 'Prioritises high-frequency concepts with approachable distractors.',
  medium: 'Balanced difficulty with a blend of core and supporting ideas.',
  hard: 'Surface lower-frequency nuances with tighter distractors.'
};

export default function PdfUpload({ onGenerate, isGenerating }: PdfUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [count, setCount] = useState<number>(DEFAULT_COUNT);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [status, setStatus] = useState<string>('PDFs up to 6MB are supported.');

  const fileInputId = useId();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) {
      setStatus('Please choose a PDF before generating questions.');
      return;
    }

    setStatus('Processing your PDF…');
    await onGenerate({ file: selectedFile, count, difficulty });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file) {
      setStatus(`Loaded: ${file.name} (${Math.round(file.size / 1024)} KB)`);
    } else {
      setStatus('PDFs up to 6MB are supported.');
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="badge">Upload &amp; Configure</div>
      <h2>Convert PDF material into adaptive MCQs</h2>
      <p>Upload course notes or study guides, tune the generation settings, and receive refined multiple-choice questions in seconds.</p>

      <div className="form-row">
        <label htmlFor={fileInputId}>Study PDF</label>
        <input
          id={fileInputId}
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          disabled={isGenerating}
          required
        />
        <small style={{ color: '#64748b' }}>{status}</small>
      </div>

      <div className="form-row">
        <label htmlFor="difficulty">Difficulty</label>
        <select
          id="difficulty"
          value={difficulty}
          onChange={(event) => setDifficulty(event.target.value as Difficulty)}
          disabled={isGenerating}
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <small style={{ color: '#64748b' }}>{difficultyCopy[difficulty]}</small>
      </div>

      <div className="form-row">
        <label htmlFor="question-count">Number of questions</label>
        <input
          id="question-count"
          type="number"
          min={3}
          max={40}
          value={count}
          onChange={(event) => setCount(Number(event.target.value))}
          disabled={isGenerating}
        />
        <small style={{ color: '#64748b' }}>Generate between 3 and 40 questions per PDF.</small>
      </div>

      <button type="submit" className="primary-btn" disabled={isGenerating}>
        {isGenerating ? 'Generating MCQs…' : 'Generate MCQ Set'}
      </button>
    </form>
  );
}
