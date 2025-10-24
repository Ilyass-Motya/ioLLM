# Network Troubleshooting Guide

## Issue: Network Connectivity Problems

If you're experiencing network issues when running `pnpm install`, here are several solutions:

### 1. Check Your Internet Connection
```bash
# Test basic connectivity
ping google.com
ping registry.npmjs.org
```

### 2. Try Different Registry
```bash
# Use a different npm registry
pnpm config set registry https://registry.npmmirror.com/
# Or use the official registry
pnpm config set registry https://registry.npmjs.org/
```

### 3. Clear Cache and Retry
```bash
# Clear pnpm cache
pnpm store prune
pnpm cache clean

# Try installing again
pnpm install
```

### 4. Use npm Instead (Temporary)
```bash
# If pnpm continues to fail, use npm temporarily
npm install
```

### 5. Offline Installation
If you have a working `node_modules` from another machine:
```bash
# Copy node_modules from working environment
# Then run:
pnpm install --offline
```

### 6. Manual Dependency Installation
Install critical dependencies manually:
```bash
# Install turbo globally
npm install -g turbo

# Install other critical dependencies
npm install typescript @types/node
```

### 7. Network Configuration Issues

#### Windows
- Check Windows Firewall settings
- Ensure corporate proxy settings are configured
- Try running as administrator

#### Corporate Networks
- Configure proxy settings:
```bash
pnpm config set proxy http://your-proxy:port
pnpm config set https-proxy http://your-proxy:port
```

### 8. Alternative Package Managers
```bash
# Try yarn
yarn install

# Or use npm
npm install
```

### 9. Minimal Setup
If all else fails, you can start with a minimal setup:
```bash
# Install only essential dependencies
npm install typescript @types/node
# Then gradually add more dependencies as needed
```

## Verification Steps

After resolving network issues, verify your setup:

```bash
# Check if turbo is available
npx turbo --version

# Check if dependencies are installed
ls node_modules

# Test workspace commands
pnpm -w run dev
```

## Getting Help

If you continue to experience issues:

1. Check the [pnpm troubleshooting guide](https://pnpm.io/troubleshooting)
2. Verify your Node.js and pnpm versions
3. Check for corporate firewall/proxy restrictions
4. Try using a different network connection

## Fallback Development

If network issues persist, you can still develop using:

```bash
# Use the fallback development script
pnpm -w run dev

# This will show environment status and provide guidance
```
