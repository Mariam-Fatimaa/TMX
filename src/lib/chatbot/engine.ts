export type Intent = 'details' | 'pricing' | 'timeline' | 'process' | 'contact' | 'services' | 'portfolio' | 'greeting' | 'thanks';
export type Topic = { id: string; name: string; aliases: string[]; details: string; pricing?: string; timeline?: string; process?: string };
export type BotConfig = {
  brand: string; welcome: string; suggestions: string[]; topics: Topic[];
  replies: Record<Intent, string>; fallback: string; clarify: string;
  contact: { label: string; href: string };
  theme?: { primary: string; primaryText: string; accent: string; accentText: string };
};
export type Context = { topic?: string; intent?: Intent };
export type Reply = { text: string; context: Context; action?: { label: string; href: string }; matched: boolean };

// Step 1: normalize text. Keep words and numbers; remove punctuation and accents.
export function normalize(value: string): string {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

// Step 2: count edits, including adjacent letter swaps (e.g. servcies -> services).
// Optimal string alignment distance: insertion, deletion, substitution, transposition.
function distance(a: string, b: string): number {
  let previousPrevious: number[] | undefined;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
      if (previousPrevious && i > 1 && j > 1 &&
          a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        current[j] = Math.min(current[j], previousPrevious[j - 2] + 1);
      }
    }
    previousPrevious = previous;
    previous = current;
  }
  return previous[b.length];
}

// Step 3: score full phrases more highly than single words or typos.
function score(query: string, alias: string): number {
  const phrase = normalize(alias);
  if (!phrase) return 0;
  const words = phrase.split(' ');
  if (` ${query} `.includes(` ${phrase} `)) return 3 + words.length * 2;
  if (words.length !== 1 || phrase.length < 5) return 0;
  return query.split(' ').some(word => word.length >= 4 && Math.abs(word.length - phrase.length) <= 1 && distance(word, phrase) <= 1) ? 3 : 0;
}

const patterns: Record<Exclude<Intent, 'details'>, string[]> = {
  pricing: ['price', 'prices', 'pricing', 'cost', 'costs', 'charges', 'charge', 'budget', 'quote', 'quotation', 'how much', 'rates', 'fees'],
  timeline: ['timeline', 'timelines', 'duration', 'how long', 'how many days', 'delivery time', 'turnaround', 'how soon'],
  process: ['process', 'workflow', 'how do you work', 'how does it work', 'steps', 'revisions'],
  contact: ['contact', 'get in touch', 'start a project', 'book a call', 'hire you', 'talk to someone', 'human support'],
  services: ['services', 'what do you offer', 'what do you do', 'what can you do'],
  portfolio: ['portfolio', 'case studies', 'previous work', 'examples of work', 'past projects'],
  greeting: ['hi', 'hello', 'hey', 'assalam o alaikum', 'good morning'],
  thanks: ['thanks', 'thank you', 'thankyou'],
};
const topicIntents = new Set<Intent>(['details', 'pricing', 'timeline', 'process']);

// Step 4: detect the topic and intent, then return verified business information.
export function respond(config: BotConfig, input: string, previous: Context = {}): Reply {
  const query = normalize(input.slice(0, 500));
  const fallback = (text: string): Reply => ({ text, context: previous, action: config.contact, matched: false });
  if (!query) return fallback('Please enter a question.');

  const topics = config.topics.map(topic => ({ topic, score: Math.max(0, ...topic.aliases.map(alias => score(query, alias))) }))
    .filter(item => item.score > 0).sort((a, b) => b.score - a.score);
  // Do not guess when two equally strong service matches are present.
  if (topics.length > 1 && topics[0].score === topics[1].score) {
    return fallback(`${config.clarify} ${topics.filter(t => t.score === topics[0].score).map(t => t.topic.name).join(' or ')}?`);
  }
  const intents = (Object.keys(patterns) as (keyof typeof patterns)[])
    .map(intent => ({ intent, score: Math.max(0, ...patterns[intent].map(alias => score(query, alias))) }))
    .filter(item => item.score > 0).sort((a, b) => b.score - a.score);
  // A greeting or thanks at the beginning must not override a substantive question.
  const substantive = intents.find(item => item.intent !== 'greeting' && item.intent !== 'thanks');
  let intent: Intent = substantive?.intent ?? intents[0]?.intent ?? 'details';
  let topic: Topic | undefined = topics[0]?.topic;
  if (topic && (intent === 'greeting' || intent === 'thanks' || intent === 'services')) intent = 'details';
  const followup = /^(and|also|what about|how about|for)\b/.test(query);
  if (topic && !substantive && followup && previous.intent && topicIntents.has(previous.intent)) intent = previous.intent;
  if (!topic && topicIntents.has(intent) && intent !== 'details' && previous.topic) {
    // Carry context only for short, explicit follow-up questions.
    if (query.split(' ').length <= 6 && /^(and|also|what about|how about|how much|how long|what is the|what s the|price|pricing|cost|timeline|duration|process)\b/.test(query)) {
      topic = config.topics.find(item => item.id === previous.topic);
    }
  }
  if (!topic && !intents.length) return fallback(config.fallback);
  // Keep an existing topic through greetings/thanks or contact questions.
  const context: Context = topic ? { topic: topic.id, intent } : topicIntents.has(intent) ? { intent } : previous;
  let text = config.replies[intent];
  if (topic && topicIntents.has(intent)) {
    text = topic[intent as 'details' | 'pricing' | 'timeline' | 'process'] ?? config.replies[intent];
  }
  const action = ['pricing', 'timeline', 'contact'].includes(intent) ? config.contact : undefined;
  return { text, context, action, matched: true };
}
