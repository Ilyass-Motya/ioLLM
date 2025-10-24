# Troubleshooting Guide

This guide helps you resolve common issues during ioLLM development.

## Network Connectivity Issues

If you're experiencing network issues when installing dependencies:

1. **Check your internet connection** and try again
2. **Use the fallback development script**: `pnpm -w run dev`
3. **See detailed network troubleshooting**: [Network Troubleshooting Guide](./network-troubleshooting.md)

## Common Issues

### 1. Node.js Version Issues

**Problem**: Node.js version is too old or incompatible.

**Solution**:
```bash
# Check current version
node --version

# Use nvm to switch versions
nvm use 18
# or
nvm install 18
nvm use 18
```

### 2. pnpm Not Found

**Problem**: `pnpm` command not found.

**Solution**:
```bash
# Install pnpm globally
npm install -g pnpm

# Or use npx
npx pnpm install
```

### 3. TypeScript Compilation Errors

**Problem**: TypeScript errors during build or type checking.

**Solutions**:

1. **Clean and rebuild**:
   ```bash
   pnpm clean
   pnpm install
   pnpm build
   ```

2. **Check specific package**:
   ```bash
   pnpm type-check --filter=package-name
   ```

3. **Incremental build**:
   ```bash
   tsc --build --force
   ```

### 4. Workspace Dependency Issues

**Problem**: Workspace dependencies not resolving correctly.

**Solutions**:

1. **Reinstall dependencies**:
   ```bash
   rm -rf node_modules
   rm pnpm-lock.yaml
   pnpm install
   ```

2. **Check workspace configuration**:
   ```bash
   pnpm list --depth=0
   ```

3. **Verify workspace references**:
   ```bash
   pnpm -r exec pwd
   ```

### 5. Build Failures

**Problem**: Build process fails with errors.

**Solutions**:

1. **Clean build artifacts**:
   ```bash
   pnpm clean
   ```

2. **Build specific package**:
   ```bash
   pnpm build --filter=package-name
   ```

3. **Check for circular dependencies**:
   ```bash
   pnpm list --depth=10
   ```

### 6. Test Failures

**Problem**: Tests are failing.

**Solutions**:

1. **Run tests individually**:
   ```bash
   pnpm test --filter=package-name
   ```

2. **Check test configuration**:
   ```bash
   pnpm test --verbose
   ```

3. **Update test dependencies**:
   ```bash
   pnpm update
   ```

### 7. Memory Issues

**Problem**: Out of memory errors during build or test.

**Solutions**:

1. **Increase Node.js memory limit**:
   ```bash
   NODE_OPTIONS="--max-old-space-size=4096" pnpm build
   ```

2. **Use incremental builds**:
   ```bash
   tsc --build --incremental
   ```

3. **Build packages separately**:
   ```bash
   pnpm build --filter=@iollm/types
   pnpm build --filter=@iollm/core
   # ... continue with other packages
   ```

### 8. Platform-Specific Issues

#### Windows

**Problem**: Path length issues or permission errors.

**Solutions**:
```bash
# Enable long paths in Windows
git config --global core.longpaths true

# Run as administrator if needed
```

#### macOS

**Problem**: Permission issues with native modules.

**Solutions**:
```bash
# Fix permissions
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) node_modules
```

#### Linux

**Problem**: Missing system dependencies.

**Solutions**:
```bash
# Install build essentials
sudo apt-get update
sudo apt-get install build-essential

# For Electron
sudo apt-get install libnss3-dev libatk-bridge2.0-dev libdrm2 libxcomposite1 libxdamage1 libxrandr2 libgbm1 libxss1 libasound2
```

### 9. IDE Issues

#### VS Code

**Problem**: TypeScript not working correctly in VS Code.

**Solutions**:

1. **Reload TypeScript service**:
   - Open Command Palette (Ctrl+Shift+P)
   - Run "TypeScript: Restart TS Server"

2. **Check workspace settings**:
   ```json
   {
     "typescript.preferences.includePackageJsonAutoImports": "auto",
     "typescript.suggest.autoImports": true
   }
   ```

3. **Clear TypeScript cache**:
   ```bash
   rm -rf node_modules/.cache
   ```

#### IntelliJ/WebStorm

**Problem**: IDE not recognizing workspace structure.

**Solutions**:

1. **Invalidate caches**:
   - File → Invalidate Caches and Restart

2. **Reimport project**:
   - File → Reload Project from Disk

### 10. Performance Issues

**Problem**: Slow builds or development server.

**Solutions**:

1. **Use pnpm instead of npm**:
   ```bash
   npm install -g pnpm
   pnpm install
   ```

2. **Enable pnpm store**:
   ```bash
   pnpm config set store-dir ~/.pnpm-store
   ```

3. **Use turbo for builds**:
   ```bash
   pnpm turbo build --filter=package-name
   ```

4. **Parallel execution**:
   ```bash
   pnpm -r exec --parallel command
   ```

## Debugging Tips

### 1. Verbose Output

```bash
# Verbose pnpm output
pnpm install --reporter=default

# Verbose TypeScript
tsc --build --verbose

# Verbose tests
pnpm test --verbose
```

### 2. Debug Mode

```bash
# Debug Node.js
node --inspect-brk script.js

# Debug with pnpm
pnpm exec --inspect-brk node script.js
```

### 3. Logging

```bash
# Enable debug logs
DEBUG=* pnpm install

# TypeScript debug
TSC_NONPOLLING_WATCHER=1 tsc --watch
```

## Getting Help

### 1. Check Logs

```bash
# pnpm logs
pnpm config get registry
pnpm config list

# TypeScript logs
tsc --listFiles
```

### 2. Environment Information

```bash
# System info
node --version
pnpm --version
npm --version

# Package info
pnpm list --depth=0
```

### 3. Community Support

- **GitHub Issues**: Report bugs and feature requests
- **Discord**: Real-time community support
- **Documentation**: Check the docs/ directory
- **Stack Overflow**: Tag questions with `iollm`

## Prevention

### 1. Regular Maintenance

```bash
# Update dependencies
pnpm update

# Clean cache
pnpm store prune

# Check for security issues
pnpm audit
```

### 2. Best Practices

- Use exact versions for critical dependencies
- Keep lockfile committed
- Use CI/CD for automated testing
- Regular dependency updates
- Monitor bundle sizes

### 3. Monitoring

```bash
# Check bundle size
pnpm build --analyze

# Check dependencies
pnpm list --depth=10

# Check for duplicates
pnpm list --depth=0 --long
```
