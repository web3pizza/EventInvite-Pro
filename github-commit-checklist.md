# GitHub Commit Checklist & Workflow Guide

## Branch Structure

### GitHub Branch Hierarchy
```
main                    # Production branch (protected)
├── development        # Integration branch for staging
│   ├── feature/add-guest-messaging
│   ├── feature/analytics-dashboard
│   ├── feature/vendor-portal
│   ├── bugfix/rsvp-validation
│   └── hotfix/photo-upload-timeout
```

### Supabase Branch Structure (Matching DB Branches)
```
main                    # Production database
├── development        # Staging database
│   ├── feature-add-guest-messaging
│   ├── feature-analytics-dashboard
│   ├── feature-vendor-portal
│   ├── bugfix-rsvp-validation
│   └── hotfix-photo-upload-timeout
```

### Branch Naming Rules
- GitHub: `feature/descriptive-name`, `bugfix/issue-description`, `hotfix/urgent-fix`
- Supabase: Replace `/` with `-` (e.g., `feature-descriptive-name`)
- Keep names under 50 characters
- Use lowercase with hyphens
- No special characters except hyphens

## Step-by-Step Development Workflow

### 1. Create Feature Branch
```bash
# Update local development branch
git checkout development
git pull origin development

# Create new feature branch
git checkout -b feature/guest-messaging

# Create matching Supabase branch
supabase branches create feature-guest-messaging
supabase branches switch feature-guest-messaging
```

### 2. Run Locally
```bash
# Install dependencies if needed
npm install

# Start local development server
npm run dev

# In another terminal, start Supabase locally (optional)
supabase start

# Verify environment variables
cat .env | grep VITE_SUPABASE
```

### 3. Write Tests
```bash
# Create test file
touch src/components/__tests__/GuestMessaging.test.jsx

# Write unit tests
npm run test:unit

# Write integration tests
npm run test:integration

# Run all tests
npm run test

# Check coverage
npm run test:coverage
```

### 4. Run Supabase Migrations
```bash
# Create new migration
supabase migration new add_messaging_tables

# Edit migration file
code supabase/migrations/*_add_messaging_tables.sql

# Test migration locally
supabase db reset

# Verify migration
supabase db diff

# Push to Supabase branch
supabase db push
```

### 5. Open Pull Request
```bash
# Stage and commit changes
git add .
git commit -m "feat(messaging): add guest messaging system"

# Push to GitHub
git push -u origin feature/guest-messaging

# Open PR via GitHub CLI (optional)
gh pr create \
  --title "Feature: Guest Messaging System" \
  --body "## Description\nAdds real-time messaging between guests and couples\n\n## Changes\n- New messaging UI\n- Supabase realtime integration\n- Message notifications\n\n## Testing\n- [x] Unit tests pass\n- [x] Integration tests pass\n- [x] Manual testing complete" \
  --base development
```

## Commit Conventions

### Commit Message Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, semicolons, etc)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Test additions or corrections
- `build`: Build system changes
- `ci`: CI/CD configuration changes
- `chore`: Maintenance tasks
- `revert`: Revert previous commit

### Scope Examples
- `auth`: Authentication related
- `rsvp`: RSVP system
- `photos`: Photo management
- `db`: Database changes
- `ui`: User interface
- `api`: API endpoints
- `deps`: Dependencies

### Message Examples
```bash
# Features
git commit -m "feat(rsvp): add dietary restrictions field"
git commit -m "feat(photos): implement bulk download"
git commit -m "feat(auth): add OTP verification"

# Fixes
git commit -m "fix(rsvp): resolve duplicate submission bug"
git commit -m "fix(photos): correct image orientation on upload"
git commit -m "fix(ui): responsive layout on mobile devices"

# Documentation
git commit -m "docs(api): update endpoint documentation"
git commit -m "docs(readme): add installation instructions"

# Performance
git commit -m "perf(photos): optimize image compression"
git commit -m "perf(db): add indexes for faster queries"

# Refactoring
git commit -m "refactor(auth): simplify OTP validation logic"
git commit -m "refactor(components): extract reusable form elements"
```

## Pre-Push Checklist

### Code Quality
- [ ] No console.log statements in production code
- [ ] No commented-out code blocks
- [ ] Proper error handling implemented
- [ ] Loading states for async operations
- [ ] Input validation on all forms

### Testing
- [ ] All new features have tests
- [ ] Existing tests still pass
- [ ] Manual testing completed
- [ ] Cross-browser testing done
- [ ] Mobile responsiveness verified

### Security
- [ ] No hardcoded secrets or API keys
- [ ] Environment variables used properly
- [ ] Input sanitization implemented
- [ ] SQL injection prevention verified
- [ ] XSS protection in place

### Database
- [ ] Migrations tested locally
- [ ] Rollback procedure documented
- [ ] Indexes added for new queries
- [ ] RLS policies updated if needed
- [ ] No breaking changes to existing schema

### Documentation
- [ ] README updated if needed
- [ ] API documentation current
- [ ] Code comments for complex logic
- [ ] CHANGELOG entry added
- [ ] Environment variables documented

## Production Deployment Process

### 1. Feature → Development Merge
```bash
# Ensure feature branch is up to date
git checkout feature/guest-messaging
git pull origin development
git merge development

# Resolve any conflicts
git add .
git commit -m "merge: resolve conflicts with development"

# Push updates
git push origin feature/guest-messaging

# Merge via GitHub PR (after approval)
# PR is automatically merged via GitHub UI
```

### 2. Development → Main Merge Strategy
```bash
# Create release branch
git checkout development
git pull origin development
git checkout -b release/v1.5.0

# Update version numbers
npm version minor
git add package.json package-lock.json
git commit -m "chore: bump version to 1.5.0"

# Create PR to main
gh pr create \
  --title "Release v1.5.0" \
  --body "## Release Notes\n### Features\n- Guest messaging\n- Photo filters\n\n### Fixes\n- RSVP validation\n\n### Breaking Changes\nNone" \
  --base main

# After approval, merge to main
git checkout main
git pull origin main
git merge --no-ff release/v1.5.0
git tag -a v1.5.0 -m "Release version 1.5.0"
git push origin main --tags
```

### 3. Supabase Database Push to Production
```bash
# Switch to main branch
supabase branches switch main

# Review pending migrations
supabase db diff

# Backup production database (via dashboard)
echo "⚠️  Ensure production backup is complete"

# Dry run (if available)
supabase db push --dry-run

# Push to production with confirmation
read -p "Push database changes to production? (yes/no): " confirm
if [ "$confirm" = "yes" ]; then
  supabase db push
  echo "✅ Database migrations applied to production"
else
  echo "❌ Deployment cancelled"
fi

# Verify migrations
supabase migration list
```

### 4. Environment Variable Promotion
```bash
# Development → Staging
vercel env pull .env.staging
vercel env add KEY_NAME staging

# Staging → Production
vercel env pull .env.production
vercel env add KEY_NAME production

# Verify all required variables
./scripts/check-env.sh production
```

## Hotfix Procedure

### 1. Create Hotfix Branch
```bash
# Branch from main (not development)
git checkout main
git pull origin main
git checkout -b hotfix/critical-auth-bug

# Create Supabase hotfix branch
supabase branches create hotfix-critical-auth-bug
```

### 2. Apply Fix
```bash
# Make necessary changes
# ... fix the bug ...

# Test thoroughly
npm run test
npm run test:e2e

# Commit with clear message
git add .
git commit -m "hotfix(auth): fix critical authentication bypass"
```

### 3. Fast-Track to Production
```bash
# Push hotfix branch
git push -u origin hotfix/critical-auth-bug

# Create urgent PR to main
gh pr create \
  --title "🚨 HOTFIX: Critical Auth Bug" \
  --body "## Critical Issue\nAuthentication bypass vulnerability\n\n## Fix\nAdded proper validation\n\n## Testing\nManually tested, unit tests added" \
  --base main \
  --label "hotfix,urgent"

# After emergency approval, merge to main
git checkout main
git merge --no-ff hotfix/critical-auth-bug

# Tag hotfix
git tag -a v1.4.1 -m "Hotfix: Critical auth bug"
git push origin main --tags
```

### 4. Backport to Development
```bash
# Merge hotfix back to development
git checkout development
git pull origin development
git merge hotfix/critical-auth-bug
git push origin development

# Clean up hotfix branch
git branch -d hotfix/critical-auth-bug
git push origin --delete hotfix/critical-auth-bug
```

### 5. Rollback Procedure
```bash
# If hotfix causes issues, immediate rollback

# Git rollback
git checkout main
git revert HEAD
git push origin main

# Supabase rollback
supabase migration repair --status applied <migration_id>
supabase db reset --db-url $PRODUCTION_DB_URL

# Or restore from backup
supabase db restore --backup-id <backup_id>

# Redeploy previous version
vercel rollback
```

## Integration with Supabase MCP

### Database Branching
```bash
# Create branch via MCP
supabase branches create feature-new-tables

# List all branches
supabase branches list

# Switch between branches
supabase branches switch feature-new-tables

# Delete branch after merge
supabase branches delete feature-new-tables
```

### Table Creation via MCP
```javascript
// Using Supabase MCP for table creation
const createTable = async () => {
  const { data, error } = await supabase
    .rpc('create_table_via_mcp', {
      table_name: 'messages',
      columns: [
        { name: 'id', type: 'uuid', primary: true },
        { name: 'content', type: 'text', nullable: false },
        { name: 'sender_id', type: 'uuid', references: 'users(id)' },
        { name: 'created_at', type: 'timestamp', default: 'now()' }
      ]
    });
    
  if (error) console.error('Table creation failed:', error);
  else console.log('Table created successfully');
};
```

### Migration Management
```bash
# Generate migration from MCP changes
supabase db diff --use-migra > supabase/migrations/$(date +%Y%m%d%H%M%S)_mcp_changes.sql

# Apply MCP-generated migrations
supabase migration up

# Verify MCP changes
supabase db lint
```

## Secrets & .env Handling Rules

### Critical Rules - NEVER VIOLATE
1. **NEVER commit .env files** - Use .gitignore
2. **NEVER expose secrets to AI tools** - Redact before sharing
3. **NEVER hardcode credentials** - Always use environment variables
4. **NEVER share production keys** - Not even in private messages
5. **ALWAYS use .env.example** - Template for other developers

### .env.example Template
```bash
# Copy this to .env and fill with your values
# NEVER commit .env to version control

# Supabase (Required)
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# Features (Optional)
VITE_ENABLE_ANALYTICS=false
VITE_MAX_UPLOAD_SIZE_MB=10

# Development Only
VITE_DEBUG_MODE=false
```

### .gitignore Configuration
```gitignore
# Environment files - CRITICAL
.env
.env.*
!.env.example

# Local environment files
.env.local
.env.*.local

# Production secrets
.env.production
.env.staging

# Backup files that might contain secrets
*.backup
*.bak
*_backup

# IDE settings that might contain secrets
.vscode/settings.json
.idea/workspace.xml
```

### Pre-commit Secret Scanning
```bash
#!/bin/bash
# .git/hooks/pre-commit

# Check for .env files
if git diff --cached --name-only | grep -E '\.env'
then
  echo "❌ ERROR: Attempting to commit .env file"
  echo "Remove .env files from staging:"
  echo "  git reset HEAD .env"
  exit 1
fi

# Scan for potential secrets
if git diff --cached | grep -iE 'api[_-]?key|secret|token|password|credential'
then
  echo "⚠️  WARNING: Potential secret detected"
  echo "Review your changes carefully"
  read -p "Continue? (y/n): " choice
  [ "$choice" != "y" ] && exit 1
fi

echo "✅ No secrets detected"
```

### Environment Variable Management
```bash
# Local development
cp .env.example .env
# Edit .env with your local values

# Never do this
git add .env  # ❌ WRONG

# Always do this
git add .env.example  # ✅ CORRECT

# Check what's staged
git status

# If accidentally staged
git reset HEAD .env
git rm --cached .env

# Add to .gitignore immediately
echo ".env" >> .gitignore
git add .gitignore
git commit -m "chore: update gitignore to exclude .env"
```

### Sharing Configuration Safely
```bash
# When sharing config with team
# Option 1: Use secure password manager
# Option 2: Use encrypted file sharing
# Option 3: Use environment variable manager (Doppler, etc.)

# Never share via:
# - Slack/Discord ❌
# - Email ❌
# - Git commits ❌
# - AI tools ❌
# - Screenshots ❌
```

## Emergency Procedures

### Exposed Secret Response
```bash
# 1. Immediately rotate the exposed key
# 2. Audit logs for unauthorized access
# 3. Update all environments
# 4. Document incident

# Rotation script
./scripts/rotate-keys.sh --key-type supabase --environment all
```

### Failed Deployment Recovery
```bash
# 1. Identify failure point
vercel logs --since 1h

# 2. Rollback if needed
vercel rollback

# 3. Fix and redeploy
git revert HEAD
git push origin main
```

### Database Corruption Response
```bash
# 1. Stop all writes
supabase db pause

# 2. Assess damage
supabase db health-check

# 3. Restore from backup
supabase db restore --point-in-time "2024-01-15 14:30:00"

# 4. Verify integrity
supabase db verify
```