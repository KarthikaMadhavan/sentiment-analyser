/**
 * Sentiment Analysis Utility
 * Handles text cleaning, processing, and sentiment classification
 */

export interface CommentData {
  text: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

const STOPWORDS = new Set([
  'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', "you're", "you've", "you'll", "you'd",
  'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', "she's", 'her', 'hers',
  'herself', 'it', "it's", 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which',
  'who', 'whom', 'this', 'that', "that'll", 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if',
  'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between',
  'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out',
  'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why',
  'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not',
  'only', 'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', "don't", 'should',
  "should've", 'now', 'd', 'll', 'm', 'o', 're', 've', 'y', 'ain', 'aren', "aren't", 'couldn', "couldn't",
  'didn', "didn't", 'doesn', "doesn't", 'hadn', "hadn't", 'hasn', "hasn't", 'haven', "haven't", 'isn', "isn't",
  'ma', 'mightn', "mightn't", 'mustn', "mustn't", 'needn', "needn't", 'shan', "shan't", 'shouldn', "shouldn't",
  'wasn', "wasn't", 'weren', "weren't", 'won', "won't", 'wouldn', "wouldn't"
]);

// Simple positive/negative lexicon if labels don't exist
const POSITIVE_LEXICON = new Set(['good', 'great', 'awesome', 'excellent', 'amazing', 'love', 'best', 'helpful', 'happy', 'cool', 'perfect', 'dope', 'favourite', 'treasure', 'success', 'congratulations', 'passion', 'knowledgeable', 'genius', 'brilliant', 'wonderful', 'quality', 'positive', 'easy', 'secure', 'convenient']);
const NEGATIVE_LEXICON = new Set(['bad', 'worst', 'terrible', 'awful', 'horrible', 'poor', 'expensive', 'annoyed', 'drag', 'frustrating', 'shock', 'difficult', 'waste', 'broken', 'error', 'junk', 'failed', 'negative', 'wrong', 'annoying', 'hate', 'stupid', 'boring', 'messy']);

/**
 * Step 2: Data Cleaning
 */
export function cleanText(text: string): string {
  if (!text || typeof text !== 'string') {
    return '';
  }

  // Convert to lowercase
  let cleaned = text.toLowerCase();

  // Remove URLs
  cleaned = cleaned.replace(/https?:\/\/\S+/g, '');

  // Remove Emojis (Visual representation)
  cleaned = cleaned.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}]/gu, '');

  // Remove Special Characters and Numbers
  cleaned = cleaned.replace(/[^a-z\s]/g, '');

  // Tokenize and remove stopwords
  const words = cleaned.split(/\s+/).filter(word => word && !STOPWORDS.has(word));

  return words.join(' ');
}

/**
 * Step 3: Text Processing (Simplified Lemmatization/Tokenization)
 */
export function processText(text: string): string[] {
  const cleaned = cleanText(text);
  return cleaned.split(' ').filter(w => w.length > 2);
}

/**
 * Step 5: Sentiment Classification
 */
export function classifySentiment(text: string, existingLabel?: string): 'positive' | 'negative' | 'neutral' {
  if (existingLabel) {
    const l = existingLabel.toLowerCase();
    if (l.includes('pos')) return 'positive';
    if (l.includes('neg')) return 'negative';
    if (l !== 'neutral') {
      console.warn(
        `Unrecognized sentiment label "${existingLabel}" — defaulting to neutral. ` +
        `Expected a label containing "pos", "neg", or exactly "neutral".`
      );
    }
    return 'neutral';
  }

  if (!text || typeof text !== 'string') {
    return 'neutral';
  }

  const words = processText(text);
  let score = 0;

  words.forEach(word => {
    if (POSITIVE_LEXICON.has(word)) score++;
    if (NEGATIVE_LEXICON.has(word)) score--;
  });

  if (score > 0) return 'positive';
  if (score < 0) return 'negative';
  return 'neutral';
}

/**
 * Step 8: Theme Identification
 * Extracts frequent words for each sentiment
 */
export function getTopKeywords(comments: CommentData[], limit = 10): { word: string; count: number }[] {
  if (!comments || comments.length === 0) {
    return [];
  }

  const freqMap: Record<string, number> = {};

  comments.forEach(c => {
    if (!c?.text) return;
    try {
      const words = processText(c.text);
      words.forEach(word => {
        freqMap[word] = (freqMap[word] || 0) + 1;
      });
    } catch (err) {
      console.error('Failed to process comment for keyword extraction:', err);
    }
  });

  return Object.entries(freqMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}
