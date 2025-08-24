import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

const VoiceChat = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState('idle');
  const [sessionId, setSessionId] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const socketRef = useRef(null);
  const audioContextRef = useRef(null);
  const audioQueueRef = useRef([]);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io('http://localhost:3001');
    
    socketRef.current.on('connect', () => {
      console.log('Connected to server');
      startNewSession();
    });

    socketRef.current.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    // Initialize audio context for text-to-speech
    audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const startNewSession = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/gemini/start-session');
      if (response.data.success) {
        setSessionId(response.data.sessionId);
        setSuccess('New chat session started!');
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (error) {
      console.error('Error starting session:', error);
      setError('Failed to start chat session');
      setTimeout(() => setError(null), 5000);
    }
  };

  const startRecording = async () => {
    try {
      setError(null);
      setStatus('listening');
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processAudioInput(audioBlob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      setError('Failed to start recording. Please check microphone permissions.');
      setStatus('idle');
      setTimeout(() => setError(null), 5000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setStatus('processing');
    }
  };

  const processAudioInput = async (audioBlob) => {
    try {
      // Convert audio blob to base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Audio = reader.result.split(',')[1];
        
        // Add user message to chat
        const userMessage = {
          id: Date.now(),
          role: 'user',
          content: '🎤 Voice input',
          timestamp: new Date(),
          type: 'voice'
        };
        
        setChatHistory(prev => [...prev, userMessage]);
        
        // Send to backend
        try {
          const response = await axios.post('http://localhost:3001/api/gemini/process-voice', {
            sessionId: sessionId,
            audioData: base64Audio,
            contentType: 'audio/webm'
          });
          
          if (response.data.success) {
            const aiResponse = response.data.response;
            
            // Add AI response to chat
            const aiMessage = {
              id: Date.now() + 1,
              role: 'ai',
              content: aiResponse.parts[0].text || 'AI response received',
              timestamp: new Date(),
              type: 'text'
            };
            
            setChatHistory(prev => [...prev, aiMessage]);
            
            // Convert AI response to speech
            await textToSpeech(aiResponse.parts[0].text);
            
            setStatus('idle');
          }
        } catch (error) {
          console.error('Error processing voice input:', error);
          setError('Failed to process voice input');
          setStatus('idle');
          setTimeout(() => setError(null), 5000);
        }
      };
      
      reader.readAsDataURL(audioBlob);
      
    } catch (error) {
      console.error('Error processing audio:', error);
      setError('Error processing audio input');
      setStatus('idle');
      setTimeout(() => setError(null), 5000);
    }
  };

  const textToSpeech = async (text) => {
    try {
      setStatus('speaking');
      
      // Use Web Speech API for text-to-speech
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 0.8;
        
        utterance.onend = () => {
          setStatus('idle');
        };
        
        utterance.onerror = () => {
          console.error('Speech synthesis error');
          setStatus('idle');
        };
        
        speechSynthesis.speak(utterance);
      } else {
        console.log('Speech synthesis not supported');
        setStatus('idle');
      }
    } catch (error) {
      console.error('Error in text-to-speech:', error);
      setStatus('idle');
    }
  };

  const handleRecordClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const clearChat = () => {
    setChatHistory([]);
    startNewSession();
  };

  const getStatusText = () => {
    switch (status) {
      case 'idle': return 'Ready to listen';
      case 'listening': return 'Listening...';
      case 'processing': return 'Processing...';
      case 'speaking': return 'AI Speaking...';
      default: return 'Ready';
    }
  };

  const getStatusClass = () => {
    switch (status) {
      case 'idle': return 'status-idle';
      case 'listening': return 'status-listening';
      case 'processing': return 'status-processing';
      case 'speaking': return 'status-speaking';
      default: return 'status-idle';
    }
  };

  return (
    <div className="voice-chat-container">
      <h1 className="app-title">Revolt Motors</h1>
      <p className="app-subtitle">Voice Chat Assistant powered by Gemini AI</p>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
      
      {success && (
        <div className="success-message">
          {success}
        </div>
      )}
      
      <div className="voice-controls">
        <button
          className={`record-button ${isRecording ? 'recording' : ''}`}
          onClick={handleRecordClick}
          disabled={status === 'processing' || status === 'speaking'}
        >
          {isRecording ? '⏹️' : '🎤'}
        </button>
        
        <div className={`status-indicator ${getStatusClass()}`}>
          {getStatusText()}
        </div>
      </div>
      
      {chatHistory.length > 0 && (
        <div className="chat-history">
          <h4>Chat History</h4>
          {chatHistory.map((message) => (
            <div key={message.id} className={`chat-message message-${message.role}`}>
              <div className="message-role">
                {message.role === 'user' ? 'You' : 'AI Assistant'}
              </div>
              <div className="message-content">
                {message.content}
              </div>
              <div className="message-timestamp">
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="controls-info">
        <h4>How to use:</h4>
        <ul className="controls-list">
          <li>Click the microphone button to start recording</li>
          <li>Speak your question about Revolt Motors</li>
          <li>Click again to stop recording</li>
          <li>The AI will respond with voice and text</li>
          <li>You can interrupt the AI while it's speaking</li>
        </ul>
      </div>
      
      {chatHistory.length > 0 && (
        <button
          onClick={clearChat}
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            backgroundColor: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Start New Chat
        </button>
      )}
    </div>
  );
};

export default VoiceChat;
