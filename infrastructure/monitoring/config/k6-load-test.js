/**
 * K6 Load Testing Configuration for ioLLM
 * Tests API endpoints under various load conditions
 */

import { check, sleep } from 'k6';
import http from 'k6/http';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const apiResponseTime = new Trend('api_response_time');

// Test configuration
export const options = {
  stages: [
    { duration: '2m', target: 10 },   // Ramp up to 10 users
    { duration: '5m', target: 10 },    // Stay at 10 users
    { duration: '2m', target: 20 },    // Ramp up to 20 users
    { duration: '5m', target: 20 },   // Stay at 20 users
    { duration: '2m', target: 0 },     // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% of requests under 2s
    http_req_failed: ['rate<0.1'],     // Error rate under 10%
    errors: ['rate<0.1'],               // Custom error rate under 10%
  },
};

// Test data
const BASE_URL = __ENV.BASE_URL || 'http://localhost:8000';
const API_KEY = __ENV.API_KEY || 'test-key';

// Test scenarios
const scenarios = {
  // Chat API load test
  chatLoad: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '30s', target: 5 },
      { duration: '1m', target: 10 },
      { duration: '30s', target: 0 },
    ],
    exec: 'chatTest',
  },

  // Knowledge API load test
  knowledgeLoad: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '30s', target: 3 },
      { duration: '1m', target: 6 },
      { duration: '30s', target: 0 },
    ],
    exec: 'knowledgeTest',
  },

  // Authentication load test
  authLoad: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '20s', target: 2 },
      { duration: '40s', target: 4 },
      { duration: '20s', target: 0 },
    ],
    exec: 'authTest',
  },
};

// Test functions
export function chatTest() {
  const payload = JSON.stringify({
    message: 'Hello, how are you?',
    persona: 'assistant',
    workspace: 'default',
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    timeout: '30s',
  };

  const response = http.post(`${BASE_URL}/api/chat`, payload, params);

  const success = check(response, {
    'chat status is 200': (r) => r.status === 200,
    'chat response time < 5s': (r) => r.timings.duration < 5000,
    'chat has response body': (r) => r.body && r.body.length > 0,
  });

  errorRate.add(!success);
  apiResponseTime.add(response.timings.duration);

  sleep(1);
}

export function knowledgeTest() {
  const params = {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
    },
    timeout: '10s',
  };

  // Test document search
  const searchResponse = http.get(`${BASE_URL}/api/knowledge/search?query=test`, params);

  const searchSuccess = check(searchResponse, {
    'search status is 200': (r) => r.status === 200,
    'search response time < 2s': (r) => r.timings.duration < 2000,
  });

  // Test document upload
  const uploadPayload = JSON.stringify({
    title: 'Test Document',
    content: 'This is a test document for load testing.',
    type: 'text/plain',
  });

  const uploadResponse = http.post(`${BASE_URL}/api/knowledge/documents`, uploadPayload, {
    ...params,
    headers: {
      ...params.headers,
      'Content-Type': 'application/json',
    },
  });

  const uploadSuccess = check(uploadResponse, {
    'upload status is 201': (r) => r.status === 201,
    'upload response time < 3s': (r) => r.timings.duration < 3000,
  });

  errorRate.add(!searchSuccess || !uploadSuccess);
  apiResponseTime.add(searchResponse.timings.duration + uploadResponse.timings.duration);

  sleep(2);
}

export function authTest() {
  const loginPayload = JSON.stringify({
    email: 'test@example.com',
    password: 'testpassword',
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: '5s',
  };

  const response = http.post(`${BASE_URL}/api/auth/login`, loginPayload, params);

  const success = check(response, {
    'auth status is 200 or 401': (r) => r.status === 200 || r.status === 401,
    'auth response time < 1s': (r) => r.timings.duration < 1000,
  });

  errorRate.add(!success);
  apiResponseTime.add(response.timings.duration);

  sleep(0.5);
}

// Setup function (runs once at the beginning)
export function setup() {
  console.log('🚀 Starting ioLLM Load Test');
  console.log(`📡 Testing against: ${BASE_URL}`);
  console.log(`🔑 Using API key: ${API_KEY ? 'Yes' : 'No'}`);

  // Health check
  const healthResponse = http.get(`${BASE_URL}/health`);
  if (healthResponse.status !== 200) {
    throw new Error(`Health check failed: ${healthResponse.status}`);
  }

  console.log('✅ Health check passed');
  return { baseUrl: BASE_URL };
}

// Teardown function (runs once at the end)
export function teardown(data) {
  console.log('🏁 Load test completed');
  console.log(`📊 Final metrics:`);
  console.log(`   - Error rate: ${errorRate.values}`);
  console.log(`   - Avg response time: ${apiResponseTime.values}`);
}

// Main test execution
export default function () {
  // Randomly select a test scenario
  const scenarios = ['chatTest', 'knowledgeTest', 'authTest'];
  const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)];

  switch (randomScenario) {
    case 'chatTest':
      chatTest();
      break;
    case 'knowledgeTest':
      knowledgeTest();
      break;
    case 'authTest':
      authTest();
      break;
  }
}
