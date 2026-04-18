module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-License-Key');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { paragraphs = 3, format = 'plain', licenseKey } = req.body || {};

    // Validate inputs
    const count = Math.min(Math.max(parseInt(paragraphs) || 3, 1), 100);
    const validFormats = ['plain', 'html', 'markdown'];
    const outputFormat = validFormats.includes(format) ? format : 'plain';

    // Lorem Ipsum word bank
    const words = [
      "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
      "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
      "magna", "aliqua", "ut", "enim", "ad", "minim", "veniam", "quis", "nostrud",
      "exercitation", "ullamco", "laboris", "nisi", "ut", "aliquip", "ex", "ea",
      "commodo", "consequat", "duis", "aute", "irure", "dolor", "in", "reprehenderit",
      "in", "voluptate", "velit", "esse", "cillum", "dolore", "eu", "fugiat", "nulla",
      "pariatur", "excepteur", "sint", "occaecat", "cupidatat", "non", "proident",
      "sunt", "in", "culpa", "qui", "officia", "deserunt", "mollit", "anim", "id", "est", "laborum"
    ];

    function generateSentence() {
      const wordCount = Math.floor(Math.random() * 10) + 8;
      const sentenceWords = [];
      for (let i = 0; i < wordCount; i++) {
        const word = words[Math.floor(Math.random() * words.length)];
        sentenceWords.push(i === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word);
      }
      return sentenceWords.join(' ') + '.';
    }

    function generateParagraph() {
      const sentenceCount = Math.floor(Math.random() * 3) + 3;
      return Array(sentenceCount).fill(null).map(() => generateSentence()).join(' ');
    }

    // Generate content
    const generatedParagraphs = Array(count).fill(null).map(() => generateParagraph());

    let content;
    switch(outputFormat) {
      case 'html':
        content = generatedParagraphs.map(p => `<p>${p}</p>`).join('\n');
        break;
      case 'markdown':
        content = generatedParagraphs.join('\n\n');
        break;
      default:
        content = generatedParagraphs.join('\n\n');
    }

    const wordCount = content.split(/\s+/).length;
    const charCount = content.length;

    return res.status(200).json({
      success: true,
      content,
      format: outputFormat,
      paragraphs: count,
      stats: {
        words: wordCount,
        characters: charCount
      },
      generated: new Date().toISOString()
    });

  } catch (error) {
    console.error('Generation error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate content',
      message: error.message
    });
  }
};
