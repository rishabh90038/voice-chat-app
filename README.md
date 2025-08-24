# Revolt Motors Voice Chat Assistant

A real-time, conversational voice interface using the Gemini Live API, replicating the functionality of the existing Revolt Motors chatbot.

## Features

- 🎤 **Real-time Voice Recording**: Record and send voice messages
- 🤖 **AI-Powered Responses**: Powered by Google's Gemini Live API
- 💬 **Conversational Interface**: Natural flow of conversation
- 🌍 **Multi-language Support**: Built-in support for various languages
- ⚡ **Low Latency**: Fast response times (1-2 seconds)
- 🔄 **Interruption Support**: Interrupt AI while speaking
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🎯 **Revolt Motors Focused**: AI trained specifically for Revolt Motors content

## Architecture

- **Backend**: Node.js/Express with Socket.IO for real-time communication
- **Frontend**: React.js with modern UI/UX
- **AI Integration**: Gemini Live API (server-to-server architecture)
- **Voice Processing**: Web Audio API for recording and playback

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Google Gemini API key from [AI Studio](https://aistudio.google.com)

## Setup Instructions

### 1. Clone and Navigate
```bash
cd voice-chat-app
```

### 2. Backend Setup
```bash
cd backend
npm install
```

### 3. Environment Configuration
Copy the environment example file and configure your API key:
```bash
cp env.example .env
```

Edit `.env` file and add your Gemini API key:
```env
GEMINI_API_KEY=your_actual_api_key_here
GEMINI_MODEL=gemini-2.5-flash-preview-native-audio-dialog
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### 4. Frontend Setup
```bash
cd ../frontend
npm install
```

### 5. Start the Application

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## API Endpoints

### Voice Chat
- `POST /api/gemini/start-session` - Start a new chat session
- `POST /api/gemini/process-voice` - Process voice input and get AI response
- `POST /api/gemini/end-session` - End a chat session
- `GET /api/gemini/history/:sessionId` - Get chat history

### Health Check
- `GET /api/health` - Server health status

## Usage

1. **Start Recording**: Click the microphone button to begin recording
2. **Speak Your Question**: Ask about Revolt Motors products, services, or information
3. **Stop Recording**: Click the button again to stop and process
4. **Listen to Response**: The AI will respond with both text and voice
5. **Interrupt**: You can interrupt the AI while it's speaking by starting a new recording

## System Instructions

The AI is configured with specific instructions to focus only on Revolt Motors topics:

> "You are a helpful AI assistant for Revolt Motors. You should only talk about Revolt Motors products, services, and information. If asked about anything unrelated to Revolt Motors, politely redirect the conversation back to Revolt Motors topics."

## Development Notes

### Model Selection
- **Production**: `gemini-2.5-flash-preview-native-audio-dialog` (strict rate limits)
- **Development**: `gemini-2.0-flash-live-001` or `gemini-live-2.5-flash-preview`

### Rate Limits
The free tier of Gemini API has strict rate limits. For extensive testing, consider:
- Using development models during testing
- Implementing rate limiting in your application
- Monitoring API usage

### Audio Format
- **Input**: WebM with Opus codec (browser-compatible)
- **Processing**: Base64 encoded for API transmission
- **Output**: Text-to-speech using Web Speech API

## Troubleshooting

### Common Issues

1. **Microphone Permission Denied**
   - Ensure browser has microphone access
   - Check browser settings for microphone permissions

2. **API Key Invalid**
   - Verify your Gemini API key in the `.env` file
   - Check API key permissions and quotas

3. **Audio Recording Issues**
   - Ensure browser supports MediaRecorder API
   - Try different browsers (Chrome recommended)

4. **CORS Errors**
   - Verify CORS_ORIGIN in backend `.env` file
   - Ensure frontend and backend ports match

### Debug Mode
Enable debug logging by setting `NODE_ENV=development` in your `.env` file.

## Performance Optimization

- **Session Management**: Automatic cleanup of old sessions
- **Memory Management**: Limited chat history (20 messages)
- **Audio Processing**: Efficient audio format handling
- **Connection Pooling**: Socket.IO connection optimization

## Security Considerations

- API keys stored in environment variables
- CORS configuration for production deployment
- Input validation and sanitization
- Rate limiting for API endpoints

## Deployment

### Production Build
```bash
cd frontend
npm run build
```

### Environment Variables
Ensure all production environment variables are properly configured:
- `GEMINI_API_KEY`
- `NODE_ENV=production`
- `CORS_ORIGIN` (your production domain)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review Gemini API documentation
3. Check browser console for errors
4. Verify network connectivity

## Future Enhancements

- [ ] Multi-language voice recognition
- [ ] Advanced conversation memory
- [ ] Integration with Revolt Motors database
- [ ] Mobile app version
- [ ] Analytics and usage tracking
- [ ] Custom voice models
- [ ] Offline mode support
