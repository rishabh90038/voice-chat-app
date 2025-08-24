#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Revolt Motors Voice Chat Setup...\n');

// Check project structure
const requiredFiles = [
  'backend/package.json',
  'backend/server.js',
  'backend/routes/gemini.js',
  'backend/services/geminiService.js',
  'backend/env.example',
  'frontend/package.json',
  'frontend/src/App.js',
  'frontend/src/components/VoiceChat.js',
  'README.md',
  'start.sh'
];

console.log('📁 Checking project structure...');
let structureOk = true;

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ ${file}`);
  } else {
    console.log(`  ❌ ${file} - MISSING`);
    structureOk = false;
  }
});

// Check if .env file exists
const envExists = fs.existsSync('backend/.env');
console.log(`\n🔐 Environment file: ${envExists ? '✅ backend/.env' : '⚠️  backend/.env (create from env.example)'}`);

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
console.log(`\n🟢 Node.js version: ${nodeVersion} ${majorVersion >= 16 ? '✅' : '❌ (requires v16+)'}`);

// Check if directories exist
const requiredDirs = [
  'backend',
  'backend/routes',
  'backend/services',
  'backend/middleware',
  'frontend',
  'frontend/src',
  'frontend/src/components',
  'frontend/public'
];

console.log('\n📂 Checking directories...');
let dirsOk = true;

requiredDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    console.log(`  ✅ ${dir}/`);
  } else {
    console.log(`  ❌ ${dir}/ - MISSING`);
    dirsOk = false;
  }
});

// Summary
console.log('\n' + '='.repeat(50));
console.log('📊 SETUP SUMMARY');
console.log('='.repeat(50));

if (structureOk && dirsOk && majorVersion >= 16) {
  console.log('🎉 Setup looks good! You can now:');
  console.log('   1. Run: ./start.sh');
  console.log('   2. Add your Gemini API key to backend/.env');
  console.log('   3. Start the application');
} else {
  console.log('⚠️  Some issues found. Please check the errors above.');
  
  if (!envExists) {
    console.log('\n📝 To create .env file:');
    console.log('   cd backend');
    console.log('   cp env.example .env');
    console.log('   # Edit .env and add your GEMINI_API_KEY');
  }
  
  if (majorVersion < 16) {
    console.log('\n🟢 Please upgrade Node.js to version 16 or higher');
  }
}

console.log('\n📚 Next steps:');
console.log('   1. Get Gemini API key from: https://aistudio.google.com');
console.log('   2. Configure backend/.env file');
console.log('   3. Install dependencies: ./start.sh');
console.log('   4. Start backend: cd backend && npm run dev');
console.log('   5. Start frontend: cd frontend && npm start');
console.log('\n🌐 Application will be at: http://localhost:3000');
