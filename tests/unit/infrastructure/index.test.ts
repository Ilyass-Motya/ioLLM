import { existsSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

describe('Infrastructure Integration Tests', () => {
  const rootDir = process.cwd().replace(/\\tests\\unit\\infrastructure$/, '');

  describe('Monorepo Structure', () => {
    it('should have correct directory structure', () => {
      const requiredDirs = [
        'apps',
        'packages',
        'features',
        'services',
        'infrastructure',
        'embed',
        'browser-extension'
      ];

      requiredDirs.forEach(dir => {
        expect(existsSync(join(rootDir, dir))).toBe(true);
      });
    });

    it('should have package.json in all workspaces', () => {
      const workspaces = [
        'apps/desktop',
        'apps/web',
        'apps/mobile',
        'packages/core',
        'packages/types',
        'packages/ui',
        'packages/utils',
        'packages/sdk/typescript',
        'embed',
        'browser-extension'
      ];

      workspaces.forEach(workspace => {
        const packageFile = join(rootDir, workspace, 'package.json');
        expect(existsSync(packageFile)).toBe(true);
      });
    });
  });

  describe('TypeScript Configuration', () => {
    it('should have tsconfig.json in all packages', () => {
      const packages = [
        'packages/core',
        'packages/types',
        'packages/ui',
        'packages/utils',
        'packages/sdk/typescript'
      ];

      packages.forEach(pkg => {
        const tsconfigFile = join(rootDir, pkg, 'tsconfig.json');
        expect(existsSync(tsconfigFile)).toBe(true);
      });
    });

    it('should have tsconfig.json in all apps', () => {
      const apps = [
        'apps/desktop',
        'apps/web',
        'apps/mobile',
        'embed',
        'browser-extension'
      ];

      apps.forEach(app => {
        const tsconfigFile = join(rootDir, app, 'tsconfig.json');
        expect(existsSync(tsconfigFile)).toBe(true);
      });
    });
  });

  describe('Build System', () => {
    it('should have turbo.json configuration', () => {
      const turboFile = join(rootDir, 'turbo.json');
      expect(existsSync(turboFile)).toBe(true);
    });

    it('should have pnpm-workspace.yaml', () => {
      const workspaceFile = join(rootDir, 'pnpm-workspace.yaml');
      expect(existsSync(workspaceFile)).toBe(true);
    });
  });

  describe('CI/CD Pipeline', () => {
    it('should have GitHub Actions workflows', () => {
      const workflowsDir = join(rootDir, '.github', 'workflows');
      expect(existsSync(workflowsDir)).toBe(true);

      const workflowFiles = [
        'build.yml',
        'test.yml',
        'release.yml'
      ];

      workflowFiles.forEach(file => {
        expect(existsSync(join(workflowsDir, file))).toBe(true);
      });
    });
  });

  describe('Development Environment', () => {
    it('should have setup scripts', () => {
      const scriptsDir = join(rootDir, 'scripts');
      expect(existsSync(scriptsDir)).toBe(true);

      const scriptFiles = [
        'setup.js',
        'check-env.js',
        'init-database.js'
      ];

      scriptFiles.forEach(file => {
        expect(existsSync(join(scriptsDir, file))).toBe(true);
      });
    });

    it('should have development documentation', () => {
      const docsDir = join(rootDir, 'docs', 'development');
      expect(existsSync(docsDir)).toBe(true);

      const docFiles = [
        'setup.md',
        'troubleshooting.md',
        'environment-setup.md'
      ];

      docFiles.forEach(file => {
        expect(existsSync(join(docsDir, file))).toBe(true);
      });
    });
  });
});
