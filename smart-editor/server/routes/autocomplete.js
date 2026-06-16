import { Router } from 'express';
import OpenAI from 'openai';

const router = Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.post('/', async (req, res) => {
  const { text } = req.body;

  if (!text || text.trim().length < 3) {
    return res.json({ suggestion: '' });
  }

  // Use only the last 300 characters for context to keep it fast
  const context = text.slice(-300);

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a smart text autocomplete assistant like a smartphone keyboard or WhatsApp.
Given what the user has typed, predict the next 3-6 words they will type.
Rules:
- Return ONLY the continuation words, nothing else
- No quotes, no explanation, no punctuation at start
- If text ends mid-word, complete that word first
- Keep it natural and context-aware
- Max 6 words`,
        },
        { role: 'user', content: context },
      ],
      max_tokens: 20,
      temperature: 0.3,
    });

    const suggestion = completion.choices[0].message.content?.trim() ?? '';
    res.json({ suggestion });
  } catch (err) {
    console.error('Autocomplete error:', err.message);
    res.status(500).json({ suggestion: '' });
  }
});

export default router;
