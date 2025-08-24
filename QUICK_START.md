# 🚀 Quick Start Guide

## ⚡ Get Running in 5 Minutes

### 1. Get Your Gemini API Key
- Visit [Google AI Studio](https://aistudio.google.com)
- Sign in with your Google account
- Create a new API key
- Copy the API key

### 2. Configure Environment
```bash
cd backend
cp env.example .env
# Edit .env and add your API key
nano .env  # or use any text editor
```

**Important**: Replace `your_gemini_api_key_here` with your actual API key in the `.env` file.

### 3. Start the Application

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

### 4. Test the Application
- Open http://localhost:3000 in your browser
- Allow microphone permissions
- Click the microphone button and speak
- Ask about Revolt Motors products

## 🔧 Troubleshooting

### Common Issues:

1. **"Failed to start recording"**
   - Check microphone permissions in browser
   - Try refreshing the page

2. **"Failed to process voice input"**
   - Verify your API key in `backend/.env`
   - Check if backend is running on port 3001

3. **CORS errors**
   - Ensure backend is running before frontend
   - Check `CORS_ORIGIN` in `.env` file

### Test Your Setup:
```bash
node test-setup.js
```

## 📱 Features to Test

- ✅ Voice recording
- ✅ AI responses
- ✅ Text-to-speech
- ✅ Chat history
- ✅ Interruption support
- ✅ Responsive design

## 🎯 Sample Questions to Try

- "Tell me about Revolt Motors"
- "What electric vehicles do you have?"
- "What are your service centers?"
- "Tell me about your warranty"

## 🚨 Important Notes

- **Rate Limits**: Free Gemini API has strict limits
- **Development**: Use `gemini-2.0-flash-live-001` for testing
- **Production**: Switch to `gemini-2.5-flash-preview-native-audio-dialog`

## 📞 Need Help?

1. Check browser console for errors
2. Verify all dependencies are installed
3. Ensure ports 3000 and 3001 are available
4. Check microphone permissions

---

**Happy Voice Chatting! 🎤🤖**
