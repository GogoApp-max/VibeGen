# Security Setup Guide

This document outlines all the security measures and GitHub Actions workflows configured for this project.

## 🔒 Security Features Implemented

### 1. **Continuous Integration (CI)**

- **File**: `.github/workflows/ci.yml`
- **What it does**:
  - Runs ESLint on every push/PR
  - Performs TypeScript type checking
  - Runs npm security audit
  - Validates Expo configuration
- **When it runs**: On push to `main`/`develop` branches and on pull requests

### 2. **CodeQL Security Analysis**

- **File**: `.github/workflows/codeql.yml`
- **What it does**:
  - Scans code for security vulnerabilities
  - Detects common security issues (SQL injection, XSS, etc.)
  - Runs weekly automated scans
- **When it runs**: On push to `main`, PRs, and weekly schedule

### 3. **Dependabot**

- **File**: `.github/dependabot.yml`
- **What it does**:
  - Automatically checks for dependency updates
  - Creates PRs for security patches and updates
  - Groups updates to reduce PR noise
- **When it runs**: Weekly on Mondays at 9 AM

### 4. **Dependency Review**

- **File**: `.github/workflows/dependency-review.yml`
- **What it does**:
  - Reviews new dependencies added in PRs
  - Checks for known vulnerabilities
  - Validates license compatibility
- **When it runs**: On every pull request

### 5. **Security Policy**

- **File**: `.github/SECURITY.md`
- **What it does**:
  - Provides clear guidelines for reporting vulnerabilities
  - Sets expectations for response times
  - Documents security best practices

## 🚀 Setup Instructions

### Step 1: Update Security Contact

Edit `.github/SECURITY.md` and replace `[your-email@example.com]` with your actual email address.

### Step 2: Configure Expo Token (Optional but Recommended)

If you want the build check to work fully, add an Expo token:

1. Go to https://expo.dev/accounts/[your-account]/settings/access-tokens
2. Create a new token
3. In your GitHub repository, go to Settings → Secrets and variables → Actions
4. Add a new secret named `EXPO_TOKEN` with your token value

### Step 3: Enable GitHub Security Features

1. **Enable Dependabot Alerts**:

   - Go to your repository Settings → Security → Code security and analysis
   - Enable "Dependabot alerts"
   - Enable "Dependabot security updates"

2. **Enable CodeQL**:

   - Go to Settings → Security → Code security and analysis
   - Enable "Code scanning" (CodeQL analysis)

3. **Enable Dependency Review**:
   - The workflow is already set up, but ensure Actions are enabled:
   - Go to Settings → Actions → General
   - Ensure "Allow all actions and reusable workflows" is selected

### Step 4: Set Up Branch Protection (Recommended)

1. Go to Settings → Branches
2. Add a branch protection rule for `main`:
   - ✅ Require a pull request before merging
   - ✅ Require status checks to pass before merging
     - Select: `lint-and-typecheck`, `security-audit`, `build-check`
   - ✅ Require branches to be up to date before merging
   - ✅ Include administrators

## 📋 Local Development Security Checks

You can run security checks locally using these commands:

```bash
# Run linting
npm run lint

# Run type checking
npm run type-check

# Run both lint and type check
npm run check

# Check for security vulnerabilities
npm run audit
```

## 🔍 What Gets Checked

### Code Quality

- ✅ ESLint rules compliance
- ✅ TypeScript type safety
- ✅ Code formatting consistency

### Security

- ✅ Known npm package vulnerabilities
- ✅ Code injection vulnerabilities (CodeQL)
- ✅ Dependency security issues
- ✅ License compliance
- ✅ Secret detection (via .gitignore)

### Build & Configuration

- ✅ Expo configuration validity
- ✅ Build process integrity

## 📊 Monitoring Security

### GitHub Security Tab

- View all security alerts and vulnerabilities
- Track Dependabot updates
- Review CodeQL findings

### Actions Tab

- Monitor CI/CD pipeline status
- View detailed logs for failed checks
- Track workflow runs

## 🛡️ Best Practices

1. **Never commit secrets**: Use environment variables and `.env` files (already in `.gitignore`)
2. **Keep dependencies updated**: Review and merge Dependabot PRs regularly
3. **Review security alerts**: Check the Security tab weekly
4. **Test before merging**: Ensure all CI checks pass before merging PRs
5. **Use PR templates**: Fill out the PR template for better code review

## 🔄 Workflow Status

You can check the status of all workflows at:
`https://github.com/GogoApp-max/VibeGen/actions`

## 📝 Additional Recommendations

### Optional: Pre-commit Hooks

Consider adding Husky for pre-commit hooks to catch issues before pushing:

```bash
npm install --save-dev husky lint-staged
npx husky init
```

### Optional: Renovate Bot

As an alternative to Dependabot, you could use Renovate Bot which offers more configuration options.

### Optional: Snyk Integration

For more advanced security scanning, consider integrating Snyk:

- https://snyk.io/
- Provides deeper vulnerability analysis
- Offers fix suggestions

## ✅ Verification Checklist

- [ ] Updated email in `.github/SECURITY.md`
- [ ] Added `EXPO_TOKEN` secret (optional)
- [ ] Enabled Dependabot alerts in repository settings
- [ ] Enabled CodeQL scanning in repository settings
- [ ] Set up branch protection rules for `main`
- [ ] Verified workflows run successfully (check Actions tab)
- [ ] Tested local security commands (`npm run check`, `npm run audit`)

## 🆘 Troubleshooting

### Workflows not running?

- Check that Actions are enabled in repository settings
- Verify the workflow files are in `.github/workflows/`
- Check the Actions tab for error messages

### Dependabot not creating PRs?

- Ensure Dependabot is enabled in Security settings
- Check that `.github/dependabot.yml` is committed
- Wait for the scheduled time (Mondays at 9 AM)

### CodeQL not scanning?

- Enable CodeQL in Security → Code security and analysis
- Check that the workflow file is correct
- Review CodeQL logs in the Actions tab

---

**Last Updated**: $(date)
**Maintained by**: GogoApp-max
