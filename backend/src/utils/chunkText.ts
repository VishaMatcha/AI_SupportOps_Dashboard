export interface TextChunk {
  content: string;
  chunkIndex: number;
  tokenCount: number;
}

export interface ChunkTextOptions {
  maxWords?: number;
  overlapWords?: number;
}

const DEFAULT_MAX_WORDS = 180;
const DEFAULT_OVERLAP_WORDS = 35;

export const chunkText = (text: string, options: ChunkTextOptions = {}): TextChunk[] => {
  const maxWords = options.maxWords ?? DEFAULT_MAX_WORDS;
  const overlapWords = options.overlapWords ?? DEFAULT_OVERLAP_WORDS;
  const normalized = text.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return [];
  }

  const words = normalized.split(" ");
  const chunks: TextChunk[] = [];
  const step = Math.max(1, maxWords - overlapWords);

  for (let start = 0; start < words.length; start += step) {
    const slice = words.slice(start, start + maxWords);
    chunks.push({
      content: slice.join(" "),
      chunkIndex: chunks.length,
      tokenCount: slice.length
    });

    if (start + maxWords >= words.length) {
      break;
    }
  }

  return chunks;
};
