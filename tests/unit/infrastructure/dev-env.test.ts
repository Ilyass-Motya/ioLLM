import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

describe('Development Environment', () => {
  const rootDir = process.cwd().replace(/\\tests\\unit\\infrastructure$/, '');

  describe('Setup Scripts', () => {
    it('should have setup script', () => {
      const setupFile = join(rootDir, 'scripts', 'setup-dev.js');
      expect(existsSync(setupFile)).toBe(true);

      const content = readFileSync(setupFile, 'utf-8');
      expect(content).toContain('Setting up ioLLM development environment');
    });

    it('should have environment check script', () => {
      const checkFile = join(rootDir, 'scripts', 'check-env.js');
      expect(existsSync(checkFile)).toBe(true);
    });

    it('should have database initialization script', () => {
      const initFile = join(rootDir, 'scripts', 'init-database.js');
      expect(existsSync(initFile)).toBe(true);
    });
  });

  describe('Documentation', () => {
    it('should have development setup documentation', () => {
      const setupDoc = join(rootDir, 'docs', 'development', 'setup.md');
      expect(existsSync(setupDoc)).toBe(true);

      const content = readFileSync(setupDoc, 'utf-8');
      expect(content).toContain('# Development Environment Setup');
    });

    it('should have troubleshooting documentation', () => {
      const troubleshootingDoc = join(rootDir, 'docs', 'development', 'troubleshooting.md');
      expect(existsSync(troubleshootingDoc)).toBe(true);

      const content = readFileSync(troubleshootingDoc, 'utf-8');
      expect(content).toContain('# Troubleshooting');
    });

    it('should have environment setup documentation', () => {
      const envDoc = join(rootDir, 'docs', 'development', 'environment-setup.md');
      expect(existsSync(envDoc)).toBe(true);
    });
  });

  describe('Package Scripts', () => {
    it('should have development scripts', () => {
      const packageFile = join(rootDir, 'package.json');
      const pkg = JSON.parse(readFileSync(packageFile, 'utf-8'));

      expect(pkg.scripts['dev:desktop']).toBeDefined();
      expect(pkg.scripts['dev:web']).toBeDefined();
      expect(pkg.scripts['dev:mobile']).toBeDefined();
    });

    it('should have build scripts', () => {
      const packageFile = join(rootDir, 'package.json');
      const pkg = JSON.parse(readFileSync(packageFile, 'utf-8'));

      expect(pkg.scripts['build:desktop']).toBeDefined();
      expect(pkg.scripts['build:web']).toBeDefined();
      expect(pkg.scripts['build:mobile']).toBeDefined();
    });

    it('should have test scripts', () => {
      const packageFile = join(rootDir, 'package.json');
      const pkg = JSON.parse(readFileSync(packageFile, 'utf-8'));

      expect(pkg.scripts['test:unit']).toBeDefined();
      expect(pkg.scripts['test:integration']).toBeDefined();
      expect(pkg.scripts['test:e2e']).toBeDefined();
    });
  });

  describe('Environment Requirements', () => {
    it('should specify Node.js version', () => {
      const packageFile = join(rootDir, 'package.json');
      const pkg = JSON.parse(readFileSync(packageFile, 'utf-8'));

      expect(pkg.engines.node).toBeDefined();
      expect(pkg.engines.node).toMatch(/>=18\.0\.0/);
    });

    it('should specify pnpm version', () => {
      const packageFile = join(rootDir, 'package.json');
      const pkg = JSON.parse(readFileSync(packageFile, 'utf-8'));

      expect(pkg.engines.pnpm).toBeDefined();
      expect(pkg.engines.pnpm).toMatch(/>=8\.0\.0/);
    });
  });
});
