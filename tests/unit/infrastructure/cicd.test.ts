import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

describe('CI/CD Pipeline', () => {
  const rootDir = process.cwd().replace(/\\tests\\unit\\infrastructure$/, '');
  const workflowsDir = join(rootDir, '.github', 'workflows');

  describe('GitHub Actions Workflows', () => {
    it('should have build workflow', () => {
      const buildFile = join(workflowsDir, 'build.yml');
      expect(existsSync(buildFile)).toBe(true);

      const content = readFileSync(buildFile, 'utf-8');
      expect(content).toContain('name: Build and Test');
      expect(content).toContain('pnpm build');
    });

    it('should have test workflow', () => {
      const testFile = join(workflowsDir, 'test.yml');
      expect(existsSync(testFile)).toBe(true);

      const content = readFileSync(testFile, 'utf-8');
      expect(content).toContain('name: Test');
      expect(content).toContain('pnpm test:unit');
    });

    it('should have release workflow', () => {
      const releaseFile = join(workflowsDir, 'release.yml');
      expect(existsSync(releaseFile)).toBe(true);

      const content = readFileSync(releaseFile, 'utf-8');
      expect(content).toContain('name: Release');
      expect(content).toContain('pnpm release');
    });

    it('should have correct Node.js version', () => {
      const buildFile = join(workflowsDir, 'build.yml');
      const content = readFileSync(buildFile, 'utf-8');

      expect(content).toContain('node-version: [18.x, 20.x]');
    });

    it('should have correct pnpm version', () => {
      const buildFile = join(workflowsDir, 'build.yml');
      const content = readFileSync(buildFile, 'utf-8');

      expect(content).toContain('version: 8');
    });

    it('should have proper triggers', () => {
      const buildFile = join(workflowsDir, 'build.yml');
      const content = readFileSync(buildFile, 'utf-8');

      expect(content).toContain('on:');
      expect(content).toContain('push:');
      expect(content).toContain('pull_request:');
    });
  });

  describe('Workflow Dependencies', () => {
    it('should install dependencies before building', () => {
      const buildFile = join(workflowsDir, 'build.yml');
      const content = readFileSync(buildFile, 'utf-8');

      expect(content).toContain('pnpm install --frozen-lockfile');
    });

    it('should use proper caching', () => {
      const buildFile = join(workflowsDir, 'build.yml');
      const content = readFileSync(buildFile, 'utf-8');

      expect(content).toContain('cache: \'npm\'');
    });
  });
});
