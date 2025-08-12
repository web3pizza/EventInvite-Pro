#!/bin/bash

# GitHub Repository Setup Script
# Run this after creating your GitHub repository

echo "📦 EventInvite-Pro GitHub Setup"
echo "================================"
echo ""
echo "Before running this script:"
echo "1. Create a new repository on GitHub named 'EventInvite-Pro'"
echo "2. Don't initialize with README, .gitignore, or license"
echo ""
read -p "Enter your GitHub username: " GITHUB_USERNAME
echo ""

# Set remote origin
echo "➤ Adding GitHub remote..."
git remote add origin "https://github.com/${GITHUB_USERNAME}/EventInvite-Pro.git"

# Push main branch
echo "➤ Pushing main branch..."
git push -u origin main

# Push development branch
echo "➤ Pushing development branch..."
git push -u origin development

# Set development as default branch
echo ""
echo "✅ Code pushed successfully!"
echo ""
echo "Next steps:"
echo "1. Go to GitHub repo settings"
echo "2. Change default branch to 'development'"
echo "3. Add branch protection rules for 'main'"
echo "   - Require pull request reviews"
echo "   - Dismiss stale reviews"
echo "   - Require status checks"
echo ""
echo "Your repository is now live at:"
echo "https://github.com/${GITHUB_USERNAME}/EventInvite-Pro"