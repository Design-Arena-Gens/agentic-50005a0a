declare module 'pdf-parse' {
  export interface PDFMetadata {
    [key: string]: unknown;
  }

  export interface PDFParseResult {
    numpages: number;
    numrender: number;
    info: PDFMetadata;
    metadata: PDFMetadata | null;
    version: string;
    text: string;
  }

  export default function pdf(data: Buffer | Uint8Array | ArrayBuffer, options?: PDFMetadata): Promise<PDFParseResult>;
}
