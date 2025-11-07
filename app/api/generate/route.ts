import { NextResponse } from 'next/server';
import pdf from 'pdf-parse';

import { generateMcqs } from '@/lib/mcq-generator';
import type { Difficulty } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const difficulty = (formData.get('difficulty') as Difficulty) ?? 'medium';
    const count = Math.min(40, Math.max(3, Number(formData.get('count') ?? 10)));

    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: 'Missing PDF upload. Please attach a PDF file under 6MB.' },
        { status: 400 }
      );
    }

    if (!file.type.includes('pdf')) {
      return NextResponse.json({ error: 'Only PDF files are supported at the moment.' }, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    if (fileBuffer.byteLength > 6 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'The PDF is too large. Please upload a file smaller than 6MB.' },
        { status: 413 }
      );
    }

    const parsed = await pdf(fileBuffer);
    const text = parsed.text ?? '';

    if (!text || text.trim().length < 120) {
      return NextResponse.json(
        { error: 'The PDF did not contain enough readable text for question generation.' },
        { status: 422 }
      );
    }

    const mcqs = generateMcqs(text, count, difficulty);

    if (!mcqs.length) {
      return NextResponse.json(
        { error: 'Unable to locate suitable question material. Please try a more text-heavy PDF.' },
        { status: 422 }
      );
    }

    return NextResponse.json({
      mcqs,
      metadata: {
        difficulty,
        requested: count,
        generated: mcqs.length,
        pages: parsed.numpages ?? null,
        textLength: text.length
      }
    });
  } catch (error) {
    console.error('MCQ generation failure', error);
    return NextResponse.json(
      { error: 'Unexpected error while generating MCQs. Please retry in a moment.' },
      { status: 500 }
    );
  }
}
