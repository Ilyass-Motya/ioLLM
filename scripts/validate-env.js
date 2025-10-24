#!/usr/bin/env node

/**
 * Environment Variable Validation Script
 * Validates environment variables against schema
 */

const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

// Schema definition (inline since .env.schema.json is blocked)
const ENV_SCHEMA = {
  required: ['NODE_ENV'],
  properties: {
    NODE_ENV: {
      type: 'string',
      enum: ['development', 'production', 'test']
    },
    OPENAI_API_KEY: {
      type: 'string',
      pattern: /^sk-/
    },
    ANTHROPIC_API_KEY: {
      type: 'string',
      pattern: /^sk-ant-/
    },
    GOOGLE_API_KEY: {
      type: 'string'
    },
    DATABASE_URL: {
      type: 'string',
      format: 'uri'
    },
    REDIS_URL: {
      type: 'string',
      format: 'uri'
    },
    POSTHOG_KEY: {
      type: 'string'
    },
    ENCRYPTION_KEY: {
      type: 'string',
      minLength: 32
    },
    JWT_SECRET: {
      type: 'string',
      minLength: 32
    },
    PORT: {
      type: 'integer',
      minimum: 1000,
      maximum: 65535
    },
    LOG_LEVEL: {
      type: 'string',
      enum: ['error', 'warn', 'info', 'debug', 'trace']
    }
  }
};

// Validation functions
function validateString(value, rules) {
  if (typeof value !== 'string') {
    return `Expected string, got ${typeof value}`;
  }

  if (rules.minLength && value.length < rules.minLength) {
    return `Minimum length is ${rules.minLength}, got ${value.length}`;
  }

  if (rules.pattern && !rules.pattern.test(value)) {
    return `Value does not match required pattern`;
  }

  if (rules.enum && !rules.enum.includes(value)) {
    return `Value must be one of: ${rules.enum.join(', ')}`;
  }

  return null;
}

function validateInteger(value, rules) {
  const num = parseInt(value, 10);
  if (isNaN(num)) {
    return `Expected integer, got ${value}`;
  }

  if (rules.minimum && num < rules.minimum) {
    return `Minimum value is ${rules.minimum}, got ${num}`;
  }

  if (rules.maximum && num > rules.maximum) {
    return `Maximum value is ${rules.maximum}, got ${num}`;
  }

  return null;
}

function validateUri(value) {
  try {
    new URL(value);
    return null;
  } catch {
    return `Invalid URI format: ${value}`;
  }
}

// Main validation function
function validateEnvironment() {
  console.log('🔍 Validating environment variables...\n');

  const errors = [];
  const warnings = [];

  // Check required variables
  for (const [key, rules] of Object.entries(ENV_SCHEMA.properties)) {
    const value = process.env[key];
    const isRequired = ENV_SCHEMA.required.includes(key);

    if (!value) {
      if (isRequired) {
        errors.push(`❌ ${key}: Required but not set`);
      } else {
        warnings.push(`⚠️  ${key}: Not set (optional)`);
      }
      continue;
    }

    // Type validation
    let error = null;

    switch (rules.type) {
      case 'string':
        error = validateString(value, rules);
        break;
      case 'integer':
        error = validateInteger(value, rules);
        break;
    }

    // Format validation
    if (!error && rules.format === 'uri') {
      error = validateUri(value);
    }

    if (error) {
      errors.push(`❌ ${key}: ${error}`);
    } else {
      console.log(`✅ ${key}: Valid`);
    }
  }

  // Check for unknown variables
  const knownKeys = Object.keys(ENV_SCHEMA.properties);
  const envKeys = Object.keys(process.env);
  const unknownKeys = envKeys.filter(key =>
    key.startsWith('IOLLM_') && !knownKeys.includes(key)
  );

  if (unknownKeys.length > 0) {
    warnings.push(`⚠️  Unknown ioLLM variables: ${unknownKeys.join(', ')}`);
  }

  // Print results
  console.log('\n📊 Validation Results:');
  console.log('====================');

  if (warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    warnings.forEach(warning => console.log(`   ${warning}`));
  }

  if (errors.length > 0) {
    console.log('\n❌ Errors:');
    errors.forEach(error => console.log(`   ${error}`));
    console.log('\n💡 Fix the errors above and try again.');
    process.exit(1);
  } else {
    console.log('\n🎉 All environment variables are valid!');
    process.exit(0);
  }
}

// Run validation
if (require.main === module) {
  validateEnvironment();
}

module.exports = { validateEnvironment, ENV_SCHEMA };
