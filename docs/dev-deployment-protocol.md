# Development & Deployment Protocol

## Version Control Strategy

### Branch Structure
Our development follows a structured Git flow with parallel Supabase branch management:

```
main (production)
├── development (staging)
│   ├── feature/add-email-notifications
│   ├── feature/guest-seating-chart
│   └── hotfix/rsvp-validation-fix
```

### Golden Rules
1. **Never commit directly to `main`** - all changes must go through feature branches
2. **Always create matching Supabase branches** for database schema changes
3. **Every feature branch must have a pull request** before merging
4. **Delete feature branches after merging** to keep repository clean

### Branch Naming Conventions

#### Feature Branches
```bash
feature/<short-description>
# Examples:
feature/photo-upload-limit
feature/email-templates
feature/guest-export-csv
```

#### Hotfix Branches
```bash
hotfix/<short-description>
# Examples:
hotfix/login-otp-timeout
hotfix/photo-upload-cors
hotfix/rsvp-duplicate-check
```

#### Bugfix Branches
```bash
bugfix/<short-description>
# Examples:
bugfix/mobile-menu-overlay
bugfix/date-picker-safari
```

## Local Development Setup

### Prerequisites
```bash
# Required tools
node >= 18.0.0
npm >= 9.0.0
git >= 2.30.0
supabase CLI >= 1.100.0
```

### Initial Setup
```bash
# 1. Clone the repository
git clone https://github.com/your-org/eventinvite-pro.git
cd eventinvite-pro

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your local Supabase credentials

# 4. Start Supabase locally (optional)
supabase start

# 5. Link to remote Supabase project
supabase link --project-ref your-project-ref

# 6. Pull remote database schema
supabase db pull

# 7. Run development server
npm run dev
```

### Environment Configuration
```bash
# .env (local development)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Never commit real credentials!
```

### Development Commands
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint

# Run type checking (if TypeScript)
npm run type-check

# Run tests
npm run test
```

### Supabase CLI Commands
```bash
# Start local Supabase
supabase start

# Stop local Supabase
supabase stop

# Create new migration
supabase migration new <migration_name>

# Apply migrations locally
supabase db reset

# Create a Supabase branch
supabase branches create <branch_name>

# Switch branches
supabase branches switch <branch_name>

# List branches
supabase branches list

# Generate TypeScript types
supabase gen types typescript --local > src/types/supabase.ts
```

## Testing Requirements Before Merging

### Pre-Merge Checklist

#### 1. Local Testing
- [ ] Feature works as expected locally
- [ ] No console errors or warnings
- [ ] Responsive design tested (mobile, tablet, desktop)
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Form validations working correctly
- [ ] Error states handled gracefully

#### 2. Code Quality
- [ ] Code follows project style guide
- [ ] No commented-out code
- [ ] Meaningful variable and function names
- [ ] Complex logic has comments
- [ ] No hardcoded values (use constants/env vars)

#### 3. Database Changes
- [ ] Migrations tested locally
- [ ] RLS policies tested
- [ ] Indexes added for queried columns
- [ ] No breaking changes to existing schema
- [ ] Migration rollback tested

#### 4. Staging Verification
```bash
# Deploy to staging branch
git checkout development
git merge feature/your-feature

# Push to staging
git push origin development

# Apply Supabase migrations to staging
supabase branches switch staging
supabase db push

# Test on staging URL
# https://staging.eventinvite-pro.com
```

#### 5. Performance Checks
- [ ] Page load time < 3 seconds
- [ ] Images optimized (< 200KB each)
- [ ] No memory leaks
- [ ] API calls have loading states
- [ ] Debouncing on search/filter inputs

## Push Flow - Step by Step

### 1. Feature Development
```bash
# Create feature branch from development
git checkout development
git pull origin development
git checkout -b feature/new-awesome-feature

# Create matching Supabase branch
supabase branches create feature-new-awesome-feature

# Make your changes
# ... coding ...

# Commit changes
git add .
git commit -m "feat: add awesome new feature"
git push origin feature/new-awesome-feature
```

### 2. Merge to Development
```bash
# Update your feature branch
git checkout feature/new-awesome-feature
git merge development

# Push updated branch
git push origin feature/new-awesome-feature

# Create Pull Request on GitHub
# - Target: development
# - Reviewers: Assign team members
# - Labels: Add appropriate labels

# After PR approval and merge
git checkout development
git pull origin development

# Merge Supabase changes
supabase branches switch development
supabase db push
```

### 3. Deploy to Production
```bash
# Ensure development is stable
git checkout development
git pull origin development

# Create release PR to main
git checkout -b release/v1.2.0
git merge development

# Push release branch
git push origin release/v1.2.0

# Create Pull Request
# - Target: main
# - Title: "Release v1.2.0"
# - Description: List all features/fixes

# After approval, merge to main
git checkout main
git pull origin main

# Tag the release
git tag -a v1.2.0 -m "Release version 1.2.0"
git push origin v1.2.0
```

### 4. Supabase Production Push
```bash
# Switch to production branch
supabase branches switch main

# Review migrations that will be applied
supabase db diff

# CRITICAL: Confirm before proceeding
echo "Are you sure you want to push to production? (y/n)"
read confirm
if [ "$confirm" = "y" ]; then
  supabase db push
fi

# Verify production
# - Check production URL
# - Test critical user flows
# - Monitor error logs
```

## Rollback Procedures

### GitHub Rollback

#### Immediate Rollback (Revert)
```bash
# Create a revert commit
git checkout main
git pull origin main
git revert HEAD
git push origin main

# Or revert specific commit
git revert <commit-hash>
git push origin main
```

#### Hard Rollback (Reset)
```bash
# DANGER: Only use if no one has pulled changes
git checkout main
git reset --hard <last-good-commit>
git push --force-with-lease origin main
```

### Supabase Rollback

#### Schema Rollback
```bash
# 1. Identify the migration to rollback to
supabase migration list

# 2. Create a new migration that undoes changes
supabase migration new rollback_<feature_name>

# 3. Write the rollback SQL
# Edit: supabase/migrations/<timestamp>_rollback_<feature_name>.sql

# 4. Apply the rollback
supabase db push

# Example rollback migration:
```
```sql
-- Rollback: Remove photos table and related items
DROP TABLE IF EXISTS photos CASCADE;
DROP INDEX IF EXISTS idx_photos_wedding_id;

-- Restore previous column if modified
ALTER TABLE weddings 
DROP COLUMN IF EXISTS photo_enabled,
ADD COLUMN legacy_photo_url TEXT;
```

#### Data Rollback
```bash
# Use point-in-time recovery (if enabled)
# Contact Supabase support for production databases

# Or restore from backup
supabase db restore --backup-id <backup-id>
```

### Emergency Procedures

#### Production Hotfix
```bash
# 1. Create hotfix from main
git checkout main
git pull origin main
git checkout -b hotfix/critical-bug

# 2. Fix the issue
# ... emergency fix ...

# 3. Fast-track to production
git add .
git commit -m "hotfix: critical bug in production"
git push origin hotfix/critical-bug

# 4. Merge directly to main (with approval)
git checkout main
git merge hotfix/critical-bug
git push origin main

# 5. Backport to development
git checkout development
git merge hotfix/critical-bug
git push origin development
```

#### Database Emergency
```bash
# If database is corrupted or down:

# 1. Switch to read-only mode (Supabase Dashboard)
# 2. Investigate issue
supabase logs --tail

# 3. If needed, restore from backup
# Via Supabase Dashboard > Database > Backups

# 4. Verify data integrity
# Run health check queries

# 5. Re-enable write mode
```

## Monitoring & Alerts

### Post-Deployment Checklist
- [ ] Check application logs for errors
- [ ] Verify all API endpoints responding
- [ ] Test critical user flows
- [ ] Monitor database performance
- [ ] Check error tracking (Sentry/LogRocket)
- [ ] Verify email delivery working
- [ ] Confirm file uploads functioning

### Key Metrics to Monitor
```javascript
// Monitor these after deployment
const metrics = {
  apiResponseTime: '< 500ms',
  errorRate: '< 1%',
  dbQueryTime: '< 100ms',
  uploadSuccessRate: '> 95%',
  authSuccessRate: '> 99%',
  pageLoadTime: '< 3s'
};
```

## Communication Protocol

### Deployment Notifications
```markdown
# Slack/Discord message template

🚀 **Deployment to Production**
Version: v1.2.0
Changes: 
- ✨ New photo gallery filters
- 🐛 Fixed RSVP duplicate submission
- 🎨 Updated email templates

Status: ✅ Successful
URL: https://eventinvite-pro.com
Rollback Plan: Ready if needed

cc: @team
```

### Incident Response
1. **Identify** - Detect and confirm the issue
2. **Communicate** - Notify team and stakeholders
3. **Contain** - Prevent further damage
4. **Remediate** - Fix the issue
5. **Review** - Post-mortem and learnings

## Best Practices

### Commit Messages
Follow conventional commits:
```bash
feat: add photo gallery filters
fix: resolve RSVP validation error
docs: update API documentation
style: format code with prettier
refactor: optimize photo upload logic
test: add unit tests for RSVP form
chore: update dependencies
```

### Code Reviews
- Review within 24 hours
- Test locally before approving
- Check for security vulnerabilities
- Ensure tests are included
- Verify documentation updates

### Database Migrations
- Always test rollback procedures
- Keep migrations small and focused
- Never modify existing migrations
- Use transactions for data changes
- Add comments explaining changes

### Security Considerations
- Never log sensitive data
- Validate all user inputs
- Use parameterized queries
- Keep dependencies updated
- Regular security audits
- Implement rate limiting