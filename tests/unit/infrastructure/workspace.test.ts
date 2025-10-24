import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

describe('Workspace Configuration', () => {
  const rootDir = process.cwd().replace(/\\tests\\unit\\infrastructure$/, '');

  describe('pnpm-workspace.yaml', () => {
    it('should exist and be valid YAML', () => {
      const workspaceFile = join(rootDir, 'pnpm-workspace.yaml');
      expect(existsSync(workspaceFile)).toBe(true);

      const content = readFileSync(workspaceFile, 'utf-8');
      expect(content).toContain('packages:');
      expect(content).toContain('apps/*');
      expect(content).toContain('packages/*');
    });

    it('should include all workspace packages', () => {
      const workspaceFile = join(rootDir, 'pnpm-workspace.yaml');
      const content = readFileSync(workspaceFile, 'utf-8');

      const expectedPackages = [
        'apps/*',
        'packages/*',
        'features/*',
        'services/*',
        'infrastructure/*',
        'embed',
        'browser-extension',
        'packages/sdk/typescript',
        'packages/sdk/python',
        'packages/sdk/docs'
      ];

      expectedPackages.forEach(pkg => {
        expect(content).toContain(pkg);
      });
    });
  });

  describe('package.json', () => {
    it('should have correct workspace configuration', () => {
      const packageFile = join(rootDir, 'package.json');
      const pkg = JSON.parse(readFileSync(packageFile, 'utf-8'));

      expect(pkg.workspaces).toBeDefined();
      expect(Array.isArray(pkg.workspaces)).toBe(true);
      expect(pkg.workspaces.length).toBeGreaterThan(0);
    });

    it('should have required scripts', () => {
      const packageFile = join(rootDir, 'package.json');
      const pkg = JSON.parse(readFileSync(packageFile, 'utf-8'));

      const requiredScripts = [
        'dev',
        'build',
        'test',
        'lint',
        'type-check',
        'clean'
      ];

      requiredScripts.forEach(script => {
        expect(pkg.scripts[script]).toBeDefined();
      });
    });

    it('should have correct package manager', () => {
      const packageFile = join(rootDir, 'package.json');
      const pkg = JSON.parse(readFileSync(packageFile, 'utf-8'));

      expect(pkg.packageManager).toBe('pnpm@8.0.0');
    });
  });

  describe('tsconfig.json', () => {
    it('should exist and be valid JSON', () => {
      const tsconfigFile = join(rootDir, 'tsconfig.json');
      expect(existsSync(tsconfigFile)).toBe(true);

      const config = JSON.parse(readFileSync(tsconfigFile, 'utf-8'));
      expect(config.compilerOptions).toBeDefined();
      expect(config.references).toBeDefined();
    });

    it('should have correct compiler options', () => {
      const tsconfigFile = join(rootDir, 'tsconfig.json');
      const config = JSON.parse(readFileSync(tsconfigFile, 'utf-8'));

      expect(config.compilerOptions.target).toBe('ES2022');
      expect(config.compilerOptions.module).toBe('ESNext');
      expect(config.compilerOptions.strict).toBe(true);
      expect(config.compilerOptions.composite).toBe(true);
    });

    it('should have project references', () => {
      const tsconfigFile = join(rootDir, 'tsconfig.json');
      const config = JSON.parse(readFileSync(tsconfigFile, 'utf-8'));

      expect(Array.isArray(config.references)).toBe(true);
      expect(config.references.length).toBeGreaterThan(0);
    });
  });

  describe('turbo.json', () => {
    it('should exist and be valid JSON', () => {
      const turboFile = join(rootDir, 'turbo.json');
      expect(existsSync(turboFile)).toBe(true);

      const config = JSON.parse(readFileSync(turboFile, 'utf-8'));
      expect(config.pipeline).toBeDefined();
    });

    it('should have required pipeline tasks', () => {
      const turboFile = join(rootDir, 'turbo.json');
      const config = JSON.parse(readFileSync(turboFile, 'utf-8'));

      const requiredTasks = [
        'build',
        'dev',
        'test',
        'lint',
        'type-check',
        'clean'
      ];

      requiredTasks.forEach(task => {
        expect(config.pipeline[task]).toBeDefined();
      });
    });
  });
});
