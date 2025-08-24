const express = require('express');
const router = express.Router();
const geminiService = require('../services/geminiService');

// Route to start a new voice chat session
router.post('/start-session', async (req, res) => {
  try {
    const { sessionId } = req.body;
    const result = await geminiService.startSession(sessionId);
    res.json(result);
  } catch (error) {
    console.error('Error starting session:', error);
    res.status(500).json({ error: 'Failed to start session' });
  }
});

// Route to process voice input and get AI response
router.post('/process-voice', async (req, res) => {
  try {
    const { sessionId, audioData, contentType } = req.body;
    const result = await geminiService.processVoiceInput(sessionId, audioData, contentType);
    res.json(result);
  } catch (error) {
    console.error('Error processing voice input:', error);
    res.status(500).json({ error: 'Failed to process voice input' });
  }
});

// Route to end a voice chat session
router.post('/end-session', async (req, res) => {
  try {
    const { sessionId } = req.body;
    const result = await geminiService.endSession(sessionId);
    res.json(result);
  } catch (error) {
    console.error('Error ending session:', error);
    res.status(500).json({ error: 'Failed to end session' });
  }
});

// Route to get chat history
router.get('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const result = await geminiService.getChatHistory(sessionId);
    res.json(result);
  } catch (error) {
    console.error('Error getting chat history:', error);
    res.status(500).json({ error: 'Failed to get chat history' });
  }
});

module.exports = router;
