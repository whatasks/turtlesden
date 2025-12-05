const express = require('express');
const router = express.Router();
const axios = require('axios');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// AI endpoint to suggest items based on home projects
router.post('/suggest-items', async (req, res) => {
  const { projectDescription } = req.body;

  if (!OPENROUTER_API_KEY) {
    return res.status(500).json({
      error: 'OpenRouter API key not configured. Please add OPENROUTER_API_KEY to your .env file'
    });
  }

  try {
    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that suggests practical Christmas gift items based on home projects. Suggest 3-5 specific, practical items that would be useful for the described project. Return your response as a JSON array of objects with fields: name, description, priority (low/medium/high).'
          },
          {
            role: 'user',
            content: `Based on this home project, suggest some useful items for a Christmas list: ${projectDescription}`
          }
        ],
        response_format: { type: 'json_object' }
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Christmas List App'
        }
      }
    );

    const content = response.data.choices[0].message.content;
    let suggestions;

    try {
      const parsed = JSON.parse(content);
      suggestions = parsed.items || parsed.suggestions || parsed;
    } catch (e) {
      suggestions = [];
    }

    res.json({ suggestions });
  } catch (error) {
    console.error('OpenRouter API Error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'Failed to get AI suggestions',
      details: error.response?.data?.error || error.message
    });
  }
});

// AI endpoint to help shoppers pick a gift
router.post('/gift-recommendation', async (req, res) => {
  const { items, budget, relationship } = req.body;

  if (!OPENROUTER_API_KEY) {
    return res.status(500).json({
      error: 'OpenRouter API key not configured'
    });
  }

  try {
    const itemsList = items.map(item =>
      `- ${item.name} (Priority: ${item.priority}): ${item.description || 'No description'}`
    ).join('\n');

    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful Christmas shopping assistant. Analyze the wish list and recommend the best gift to purchase, explaining why it would be a great choice. Consider priority, practicality, and the relationship to the recipient.'
          },
          {
            role: 'user',
            content: `Help me choose a gift from this Christmas list:\n\n${itemsList}\n\nMy relationship: ${relationship || 'friend'}\nBudget: ${budget || 'flexible'}\n\nWhich item should I get and why? Provide a thoughtful recommendation.`
          }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Christmas List App'
        }
      }
    );

    const recommendation = response.data.choices[0].message.content;
    res.json({ recommendation });
  } catch (error) {
    console.error('OpenRouter API Error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'Failed to get gift recommendation',
      details: error.response?.data?.error || error.message
    });
  }
});

module.exports = router;
