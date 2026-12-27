import { ParsedCsvRow, ProductAnalysis, SentimentLabel } from '../data/types';

/**
 * Formats large numbers with locale separators (e.g., 12,480).
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

/**
 * Formats a ratio or percentage value to 1 decimal place.
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a readable short label.
 */
export function formatDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Returns a human-readable sentiment label.
 */
export function getSentimentLabel(sentiment: SentimentLabel): string {
  switch (sentiment) {
    case 'positive':
      return 'Positive';
    case 'neutral':
      return 'Neutral';
    case 'negative':
      return 'Negative';
  }
}

/**
 * Computes percentage breakdown from raw sentiment counts.
 */
export function getSentimentPercentages(dist: ProductAnalysis['sentimentDistribution']) {
  const total = dist.positive + dist.neutral + dist.negative;
  if (total === 0) {
    return { positive: 0, neutral: 0, negative: 0 };
  }
  return {
    positive: (dist.positive / total) * 100,
    neutral: (dist.neutral / total) * 100,
    negative: (dist.negative / total) * 100,
  };
}

/**
 * Parses RFC-4180 style CSV text safely (handling quoted commas).
 * Used on the Analyze Reviews page to preview uploaded datasets client-side
 * before sending the file to the future FastAPI upload endpoint.
 */
export function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      i += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current.trim());
  return values;
}

export function parseReviewsCsv(rawText: string): { rows: ParsedCsvRow[]; error?: string } {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      rows: [],
      error: 'The CSV file must contain a header row and at least one review row.',
    };
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const textIdx = headers.findIndex((h) =>
    ['review_text', 'text', 'review', 'comment', 'body', 'feedback'].includes(h)
  );
  const ratingIdx = headers.findIndex((h) =>
    ['rating', 'stars', 'score', 'star_rating'].includes(h)
  );
  const reviewerIdx = headers.findIndex((h) =>
    ['reviewer', 'author', 'user', 'reviewer_name', 'customer'].includes(h)
  );
  const titleIdx = headers.findIndex((h) => ['title', 'summary', 'headline'].includes(h));
  const dateIdx = headers.findIndex((h) => ['date', 'created_at', 'review_date', 'timestamp'].includes(h));

  if (textIdx === -1) {
    return {
      rows: [],
      error:
        'Missing required review text column. Include a column named "review_text", "text", "review", or "comment".',
    };
  }

  const rows: ParsedCsvRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    const text = cols[textIdx]?.trim() ?? '';
    if (!text) continue;

    const rawRating = ratingIdx !== -1 ? Number(cols[ratingIdx]) : 3;
    const clampedRating = Number.isFinite(rawRating)
      ? Math.min(5, Math.max(1, Math.round(rawRating)))
      : 3;

    rows.push({
      rowNumber: i,
      reviewer: reviewerIdx !== -1 && cols[reviewerIdx] ? cols[reviewerIdx] : `Customer ${i}`,
      rating: clampedRating,
      title: titleIdx !== -1 && cols[titleIdx] ? cols[titleIdx] : 'Customer feedback',
      text,
      date:
        dateIdx !== -1 && cols[dateIdx]
          ? cols[dateIdx]
          : new Date().toISOString().slice(0, 10),
    });
  }

  if (rows.length === 0) {
    return {
      rows: [],
      error: 'No valid review entries were found after reading the CSV file.',
    };
  }

  return { rows };
}

/**
 * Generates a downloadable sample CSV file so users can test the upload workflow immediately.
 */
export function buildSampleCsvContent(): string {
  return [
    'reviewer,rating,title,review_text,date',
    '"Hannah Patel",5,"Quiet and dependable","Used this every weekday for two months. Noise reduction handles subway commutes well and the hinge still feels solid.",2026-12-10',
    '"Derek Lin",2,"Battery drains overnight","Fully charged at 9 PM and down to 68% by morning even with power off. Disappointing standby battery performance.",2026-12-11',
    '"Samira Al-Mansoor",4,"Comfortable fit, slight warmth","Great clamping balance for glasses wearers, though ear cushions get slightly warm after two hours.",2026-12-12',
    '"Alex R.",5,"Best product ever buy now","Amazing product best quality ever buy now five stars incredible value best product ever.",2026-12-12',
    '"Jordan Reyes",5,"Amazing product best quality","Amazing product best quality ever buy now five stars incredible value best product ever.",2026-12-12',
    '"Claire Brooks",3,"Delivery took eleven days","Product works as advertised once it arrived, but shipping was delayed twice and tracking stalled in transit.",2026-12-14',
    '"Tomas Novak",2,"Support never responded","Left earcup crackled after three weeks. Submitted two warranty tickets with no reply after ten business days.",2026-12-15',
    '"Priya Nair",4,"Crisp microphones for calls","Colleagues say my voice sounds clear during video meetings. Price feels a bit high compared to last year.",2026-12-16',
  ].join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
