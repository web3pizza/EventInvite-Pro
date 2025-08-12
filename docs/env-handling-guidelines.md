# Environment & Secrets Management Guidelines

## 🚨 Critical Rules - MUST READ

### The Golden Rules of Secret Management

1. **NEVER commit `.env` files to the repository**
2. **NEVER hardcode API keys, passwords, or tokens in code**
3. **NEVER share production keys in chat, email, or documentation**
4. **ALWAYS use environment variables for sensitive data**
5. **ALWAYS rotate keys if they are accidentally exposed**

## Environment File Structure

### Local Development (.env)
```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://localhost:54321
VITE_SUPABASE_ANON_KEY=your-local-anon-key

# Optional: Local Testing
VITE_APP_ENV=development
VITE_DEBUG_MODE=true
VITE_LOG_LEVEL=debug

# Feature Flags (optional)
VITE_ENABLE_PHOTO_UPLOAD=true
VITE_MAX_PHOTO_SIZE_MB=10
```

### Environment Example (.env.example)
```bash
# This file should be committed to repo
# Copy to .env and fill with actual values

# Supabase Configuration (Required)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# App Configuration (Optional)
VITE_APP_ENV=development|staging|production
VITE_DEBUG_MODE=true|false
VITE_LOG_LEVEL=error|warn|info|debug

# Feature Flags (Optional)
VITE_ENABLE_PHOTO_UPLOAD=true|false
VITE_MAX_PHOTO_SIZE_MB=10
VITE_MAX_GUESTS_PER_RSVP=10

# Email Configuration (Optional)
VITE_SUPPORT_EMAIL=support@eventinvite.com
VITE_FROM_EMAIL=noreply@eventinvite.com
```

### Production Variables (Never in Files)
```bash
# These should ONLY exist in hosting platform's environment settings
# NEVER put these in any file

# Supabase Production
VITE_SUPABASE_URL=https://your-prod-project.supabase.co
VITE_SUPABASE_ANON_KEY=production-anon-key
SUPABASE_SERVICE_KEY=service-role-key  # Backend only!

# Third-party Services
SENDGRID_API_KEY=SG.actual-api-key
SENTRY_DSN=https://your-sentry-dsn
CLOUDINARY_API_KEY=cloudinary-key

# Analytics
GA_TRACKING_ID=G-XXXXXXXXXX
MIXPANEL_TOKEN=mixpanel-project-token
```

## Git Configuration

### .gitignore Setup
```gitignore
# Environment files
.env
.env.local
.env.production
.env.*.local

# But allow example
!.env.example

# Other sensitive files
*.pem
*.key
*.cert
secrets/
config/production.json

# IDE
.vscode/settings.json
.idea/

# OS
.DS_Store
Thumbs.db

# Dependencies
node_modules/
dist/
build/

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Testing
coverage/
.nyc_output/

# Temporary files
*.tmp
*.swp
*.swo
*~
```

### Pre-commit Hook
```bash
#!/bin/sh
# .git/hooks/pre-commit

# Check for .env files
if git diff --cached --name-only | grep -E '\.env$|\.env\.'
then
    echo "❌ ERROR: Attempting to commit .env file(s)"
    echo "Remove .env files from staging and try again"
    exit 1
fi

# Check for common secret patterns
if git diff --cached | grep -E 'api_key|apikey|api-key|secret|password|token|bearer|private_key'
then
    echo "⚠️  WARNING: Possible secret detected in commit"
    echo "Please review your changes for sensitive data"
    read -p "Continue with commit? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]
    then
        exit 1
    fi
fi
```

## Supabase Secret Management

### Using Supabase Dashboard

#### For API Keys
1. Navigate to **Settings → API**
2. Find your project's API keys:
   - `anon` key: Safe for frontend (has RLS)
   - `service_role` key: Backend only (bypasses RLS)

#### For Database Passwords
1. Navigate to **Settings → Database**
2. Connection string contains password
3. Never expose database credentials

#### For Storage Keys
1. Navigate to **Storage → Policies**
2. Configure bucket policies
3. Use signed URLs for private content

### Supabase Vault (Recommended for Production)
```sql
-- Store secrets in Supabase Vault
SELECT vault.create_secret('sendgrid_api_key', 'SG.actual-key-here');

-- Retrieve in Edge Functions
const { data, error } = await supabase
  .rpc('get_secret', { secret_name: 'sendgrid_api_key' });
```

### Edge Function Secrets
```bash
# Set secret for Edge Functions
supabase secrets set SENDGRID_API_KEY=SG.your-api-key

# List secrets (shows names only)
supabase secrets list

# Remove secret
supabase secrets unset SENDGRID_API_KEY
```

## Local Development Best Practices

### Setting Up Local Environment
```bash
# 1. Clone repository
git clone https://github.com/your-org/eventinvite-pro.git

# 2. Copy example file
cp .env.example .env

# 3. Get development keys from team lead or Supabase dashboard
# Never use production keys locally!

# 4. For Supabase local development
supabase start
# This provides local URLs and keys automatically
```

### Safe Local Keys
```javascript
// Use clearly marked test keys for local dev
const config = {
  supabase: {
    // Local Supabase instance
    url: 'http://localhost:54321',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24ifQ.625_WdcF3KHqz5amU0x2X5WWHP-OEs_4qj0ssLNHzTs'
  },
  stripe: {
    // Stripe test mode key (always starts with pk_test)
    publishableKey: 'pk_test_...'
  }
};
```

### Environment Validation
```javascript
// utils/validateEnv.js
const requiredEnvVars = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY'
];

const validateEnvironment = () => {
  const missing = requiredEnvVars.filter(
    varName => !import.meta.env[varName]
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please check your .env file'
    );
  }

  // Validate format
  if (!import.meta.env.VITE_SUPABASE_URL.startsWith('http')) {
    throw new Error('VITE_SUPABASE_URL must be a valid URL');
  }
};

export default validateEnvironment;
```

## Production Deployment

### Vercel Environment Variables
```bash
# Using Vercel CLI
vercel env add VITE_SUPABASE_URL production
vercel env add VITE_SUPABASE_ANON_KEY production

# Or via dashboard:
# 1. Go to Project Settings
# 2. Navigate to Environment Variables
# 3. Add variables for production/preview/development
```

### Netlify Environment Variables
```toml
# netlify.toml
[build.environment]
  NODE_VERSION = "18"

# Actual secrets go in Netlify Dashboard
# Site Settings → Environment Variables
```

### GitHub Actions Secrets
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install and Build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
        run: |
          npm ci
          npm run build
      
      - name: Deploy
        run: npm run deploy
```

## Security Scanning

### Automated Secret Detection
```bash
# Install gitleaks
brew install gitleaks

# Scan repository
gitleaks detect --source . -v

# Pre-commit hook
gitleaks protect --staged -v
```

### GitHub Secret Scanning
```yaml
# .github/secret_scanning.yml
name: Secret Scanning

on: [push, pull_request]

jobs:
  trufflehog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: TruffleHog Scan
        uses: trufflesecurity/trufflehog@main
        with:
          path: ./
```

## Key Rotation Procedures

### When to Rotate Keys
- Every 90 days (scheduled)
- After employee departure
- After any suspected breach
- After accidental exposure

### Rotation Process
```bash
# 1. Generate new keys in Supabase Dashboard

# 2. Update staging environment first
vercel env rm VITE_SUPABASE_ANON_KEY preview
vercel env add VITE_SUPABASE_ANON_KEY preview

# 3. Test thoroughly on staging

# 4. Update production
vercel env rm VITE_SUPABASE_ANON_KEY production
vercel env add VITE_SUPABASE_ANON_KEY production

# 5. Deploy new version

# 6. Monitor for issues

# 7. Revoke old keys after confirmation
```

## Emergency Response

### If Secrets Are Exposed

#### Immediate Actions (< 5 minutes)
1. **Rotate compromised keys immediately**
2. **Revoke old keys in provider dashboard**
3. **Check access logs for unauthorized use**
4. **Deploy updated application**

#### Follow-up Actions (< 1 hour)
1. **Audit all systems using the key**
2. **Check for data breaches**
3. **Notify security team**
4. **Document incident**

#### Prevention Measures
1. **Enable GitHub secret scanning**
2. **Use pre-commit hooks**
3. **Regular security training**
4. **Automated secret rotation**

### Incident Template
```markdown
## Security Incident Report

**Date:** [DATE]
**Severity:** Critical/High/Medium/Low
**Type:** Exposed Secret

### What Happened
[Description of how secret was exposed]

### Affected Systems
- [ ] Production API
- [ ] Database
- [ ] User data
- [ ] Third-party services

### Actions Taken
1. Rotated affected keys at [TIME]
2. Deployed fix at [TIME]
3. Verified no unauthorized access
4. Updated monitoring rules

### Lessons Learned
[What can be improved]

### Prevention Measures
[New safeguards implemented]
```

## Environment-Specific Configurations

### Development
```javascript
// config/development.js
export default {
  apiUrl: 'http://localhost:3000',
  debugMode: true,
  logLevel: 'debug',
  mockData: true,
  rateLimiting: false
};
```

### Staging
```javascript
// config/staging.js
export default {
  apiUrl: 'https://staging-api.eventinvite.com',
  debugMode: true,
  logLevel: 'info',
  mockData: false,
  rateLimiting: true
};
```

### Production
```javascript
// config/production.js
export default {
  apiUrl: 'https://api.eventinvite.com',
  debugMode: false,
  logLevel: 'error',
  mockData: false,
  rateLimiting: true
};
```

## Monitoring & Auditing

### Access Logs
```javascript
// Monitor key usage
const logApiAccess = async (endpoint, key) => {
  await supabase
    .from('api_access_logs')
    .insert({
      endpoint,
      key_hint: key.substring(0, 8) + '...',
      timestamp: new Date().toISOString(),
      ip_address: request.ip
    });
};
```

### Regular Audits
- **Weekly:** Review access logs
- **Monthly:** Verify all keys are rotated on schedule
- **Quarterly:** Security assessment
- **Annually:** Complete security audit

## Tools & Resources

### Recommended Tools
- **[Doppler](https://doppler.com/)** - Secret management platform
- **[HashiCorp Vault](https://www.vaultproject.io/)** - Enterprise secret management
- **[AWS Secrets Manager](https://aws.amazon.com/secrets-manager/)** - AWS native solution
- **[1Password Secrets](https://1password.com/secrets/)** - Team secret sharing

### VS Code Extensions
```json
// .vscode/extensions.json
{
  "recommendations": [
    "dotenv.dotenv-vscode",
    "mikestead.dotenv",
    "humao.rest-client"
  ]
}
```

### Additional Security Headers
```javascript
// middleware/security.js
export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'"
};
```

## Team Responsibilities

### Developer
- Use .env.example as template
- Never commit secrets
- Report exposed secrets immediately
- Follow key rotation schedule

### Team Lead
- Manage production secrets
- Distribute development keys
- Conduct security reviews
- Train team on best practices

### DevOps
- Configure CI/CD secrets
- Monitor access logs
- Implement rotation automation
- Maintain security tools

## Compliance & Documentation

### Maintain Records Of:
- Key rotation dates
- Access grants/revokes
- Security incidents
- Audit results
- Training completion

### Regular Reviews
- Review this document quarterly
- Update procedures as needed
- Ensure team compliance
- Test emergency procedures