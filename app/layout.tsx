import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Agentic MCQ Studio',
  description:
    'Transform your PDF study material into adaptive MCQ quizzes with instant analytics and exportable question sets.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="main-shell">{children}</body>
    </html>
  );
}
