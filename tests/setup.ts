import fs from 'fs-extra';
import path from 'path';
import { afterAll, beforeAll } from 'vitest';

// Global test setup
beforeAll(async () => {
  // Create test data directory
  const testDataDir = path.join(__dirname, '.test-data');
  if (fs.existsSync(testDataDir)) {
    fs.removeSync(testDataDir);
  }
  fs.ensureDirSync(testDataDir);
});

afterAll(async () => {
  // Clean up test data directory
  const testDataDir = path.join(__dirname, '.test-data');
  if (fs.existsSync(testDataDir)) {
    fs.removeSync(testDataDir);
  }
});

// Mock console methods to reduce noise during tests
const originalConsoleLog = console.log;
const originalConsoleWarn = console.warn;
const originalConsoleError = console.error;

beforeAll(() => {
  console.log = () => { };
  console.warn = () => { };
  console.error = () => { };
});

afterAll(() => {
  console.log = originalConsoleLog;
  console.warn = originalConsoleWarn;
  console.error = originalConsoleError;
});
