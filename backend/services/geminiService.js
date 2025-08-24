const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.model = process.env.GEMINI_MODEL || 'gemini-2.5-flash-preview-native-audio-dialog';
    this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models';
    this.sessions = new Map();
    this.systemInstructions = process.env.SYSTEM_INSTRUCTIONS || 
      'You are a helpful AI assistant for Revolt Motors. You should only talk about Revolt Motors products, services, and information. If asked about anything unrelated to Revolt Motors, politely redirect the conversation back to Revolt Motors topics.';
  }

  // Start a new voice chat session
  async startSession(sessionId) {
    try {
      const session = {
        id: sessionId || uuidv4(),
        createdAt: new Date(),
        messages: [],
        isActive: true
      };

      // Initialize with system instructions
      session.messages.push({
        role: 'user',
        parts: [{ text: this.systemInstructions }],
        timestamp: new Date()
      });

      this.sessions.set(session.id, session);

      console.log(`Started new session: ${session.id}`);
      return {
        success: true,
        sessionId: session.id,
        message: 'Session started successfully'
      };
    } catch (error) {
      console.error('Error starting session:', error);
      throw error;
    }
  }

  // Process voice input and get AI response
  async processVoiceInput(sessionId, audioData, contentType = 'audio/webm') {
    try {
      const session = this.sessions.get(sessionId);
      if (!session || !session.isActive) {
        throw new Error('Invalid or inactive session');
      }

      // Add user's voice input to session
      session.messages.push({
        role: 'user',
        parts: [{ 
          inlineData: {
            mimeType: contentType,
            data: audioData
          }
        }],
        timestamp: new Date()
      });

      // Prepare the request payload for Gemini Live API
      const requestPayload = {
        contents: session.messages.map(msg => ({
          role: msg.role,
          parts: msg.parts
        })),
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      };

      // Make request to Gemini Live API
      const response = await axios.post(
        `${this.baseURL}/${this.model}:generateContent`,
        requestPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': this.apiKey
          },
          timeout: 30000 // 30 second timeout
        }
      );

      // Extract the AI response
      const aiResponse = response.data.candidates[0].content;
      
      // Add AI response to session
      session.messages.push({
        role: 'model',
        parts: aiResponse.parts,
        timestamp: new Date()
      });

      // Keep only last 20 messages to manage memory
      if (session.messages.length > 20) {
        session.messages = session.messages.slice(-20);
      }

      console.log(`Processed voice input for session: ${sessionId}`);
      
      return {
        success: true,
        response: aiResponse,
        sessionId: sessionId,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Error processing voice input:', error);
      
      // Handle specific Gemini API errors
      if (error.response) {
        const errorMessage = error.response.data?.error?.message || 'Gemini API error';
        throw new Error(`Gemini API Error: ${errorMessage}`);
      }
      
      throw error;
    }
  }

  // End a voice chat session
  async endSession(sessionId) {
    try {
      const session = this.sessions.get(sessionId);
      if (session) {
        session.isActive = false;
        session.endedAt = new Date();
        console.log(`Ended session: ${sessionId}`);
      }

      return {
        success: true,
        sessionId: sessionId,
        message: 'Session ended successfully'
      };
    } catch (error) {
      console.error('Error ending session:', error);
      throw error;
    }
  }

  // Get chat history for a session
  async getChatHistory(sessionId) {
    try {
      const session = this.sessions.get(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      return {
        success: true,
        sessionId: sessionId,
        messages: session.messages,
        isActive: session.isActive,
        createdAt: session.createdAt,
        endedAt: session.endedAt
      };
    } catch (error) {
      console.error('Error getting chat history:', error);
      throw error;
    }
  }

  // Get session statistics
  getSessionStats() {
    const activeSessions = Array.from(this.sessions.values()).filter(s => s.isActive);
    const totalSessions = this.sessions.size;
    
    return {
      activeSessions: activeSessions.length,
      totalSessions: totalSessions,
      sessions: Array.from(this.sessions.keys())
    };
  }

  // Clean up old sessions (older than 24 hours)
  cleanupOldSessions() {
    const cutoffTime = new Date(Date.now() - 24 * 60 * 60 * 1000);
    let cleanedCount = 0;

    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.createdAt < cutoffTime) {
        this.sessions.delete(sessionId);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      console.log(`Cleaned up ${cleanedCount} old sessions`);
    }

    return cleanedCount;
  }
}

// Create and export singleton instance
const geminiService = new GeminiService();

// Clean up old sessions every hour
setInterval(() => {
  geminiService.cleanupOldSessions();
}, 60 * 60 * 1000);

module.exports = geminiService;
