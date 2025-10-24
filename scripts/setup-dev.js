#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up ioLLM development environment...\n');

// Check Node.js version
const nodeVersion = process.version;
const requiredVersion = '18.0.0';
if (nodeVersion < `v${requiredVersion}`) {
  console.error(`❌ Node.js ${requiredVersion} or higher is required. Current version: ${nodeVersion}`);
  process.exit(1);
}
console.log(`✅ Node.js version: ${nodeVersion}`);

// Check npm
try {
  const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
  console.log(`✅ npm version: ${npmVersion}`);
} catch (error) {
  console.error('❌ npm is not installed. Please install npm: https://nodejs.org/');
  process.exit(1);
}

// Install dependencies
console.log('\n📦 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed');
} catch (error) {
  console.error('❌ Failed to install dependencies');
  process.exit(1);
}

// Type check
console.log('\n🔍 Running type check...');
try {
  execSync('npm run type-check', { stdio: 'inherit' });
  console.log('✅ Type check passed');
} catch (error) {
  console.error('❌ Type check failed');
  process.exit(1);
}

// Build packages
console.log('\n🏗️ Building packages...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Packages built successfully');
} catch (error) {
  console.error('❌ Build failed');
  process.exit(1);
}

console.log('\n🎉 Development environment setup complete!');
console.log('\nAvailable commands:');
console.log('  npm run dev          - Start development servers');
console.log('  npm run build        - Build all packages');
console.log('  npm run test         - Run all tests');
console.log('  npm run lint         - Run linter');
console.log('  npm run type-check   - Run TypeScript type checking');
console.log('\nPlatform-specific commands:');
console.log('  npm run dev:desktop  - Start desktop app');
console.log('  npm run dev:web      - Start web app');
console.log('  npm run dev:mobile  - Start mobile app');
console.log('  npm run dev:embed   - Start embed widget');
console.log('  npm run dev:extension - Start browser extension');
