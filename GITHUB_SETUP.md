# GitHub Setup Guide - Step by Step

## 🎯 Goal
Upload your Hospital Availability Finder project to GitHub

---

## Prerequisites

1. **GitHub Account**
   - Create account at: https://github.com/signup
   - Verify your email

2. **Git Installed**
   ```bash
   # Check if Git is installed
   git --version
   
   # If not installed, download from: https://git-scm.com/
   ```

3. **Configure Git (First Time Only)**
   ```bash
   # Set your name
   git config --global user.name "Your Name"
   
   # Set your email (use GitHub email)
   git config --global user.email "your-email@example.com"
   
   # Verify settings
   git config --list
   ```

---

## Step 1: Initialize Git Repository (In Project Folder)

```bash
# Navigate to your project folder
cd c:\Users\SAI\OneDrive\Desktop\new-hospital-finding

# Initialize Git repository
git init

# Check status (should show untracked files)
git status
```

**What happened:**
- Created `.git` folder (hidden) - stores version history
- Your project is now a Git repository

---

## Step 2: Stage Files for Commit

```bash
# Add all files to staging area
git add .

# Or add specific files
git add server.js package.json README.md

# Check what's staged
git status
```

**What's happening:**
- `.gitignore` file prevents `node_modules/` and `.env` from being tracked
- Green files = staged (ready to commit)
- Red files = not staged

---

## Step 3: Make First Commit

```bash
# Commit with a message
git commit -m "Initial commit: Hospital Availability Finder with Telangana hospitals and maps"

# Check commit history
git log --oneline
```

**What's a commit:**
- Snapshot of your project at this moment
- Like a save point in a game
- Can revert back to any commit later

---

## Step 4: Create GitHub Repository

### Option A: Via GitHub Website

1. **Go to GitHub**
   - Visit: https://github.com
   - Log in to your account

2. **Create New Repository**
   - Click the "+" icon (top right)
   - Click "New repository"

3. **Configure Repository**
   - **Repository name**: `hospital-availability-finder`
   - **Description**: `Hospital finder with real-time bed availability, Telangana hospitals, and interactive maps`
   - **Visibility**: 
     - ✅ **Public** (anyone can see)
     - ⬜ Private (only you can see)
   - **Initialize**: 
     - ⬜ DON'T add README (we already have one)
     - ⬜ DON'T add .gitignore (we already have one)
   - Click **"Create repository"**

4. **Copy Repository URL**
   - You'll see: `https://github.com/YOUR-USERNAME/hospital-availability-finder.git`
   - Copy this URL

### Option B: Via GitHub CLI (Alternative)

```bash
# Install GitHub CLI: https://cli.github.com/

# Login to GitHub
gh auth login

# Create repository
gh repo create hospital-availability-finder --public --source=. --remote=origin
```

---

## Step 5: Connect Local Repo to GitHub

```bash
# Add GitHub as remote repository
git remote add origin https://github.com/YOUR-USERNAME/hospital-availability-finder.git

# Verify remote was added
git remote -v
```

**Replace:**
- `YOUR-USERNAME` with your actual GitHub username

**What's "origin":**
- Nickname for your GitHub repository
- Standard convention to call it "origin"

---

## Step 6: Push Code to GitHub

```bash
# Push to GitHub (first time)
git push -u origin main

# Or if your branch is named "master"
git push -u origin master
```

**If you get authentication prompt:**

### Using HTTPS:
1. GitHub will ask for credentials
2. Use **Personal Access Token** (not password)
   - Go to: https://github.com/settings/tokens
   - Generate new token (classic)
   - Select scopes: `repo`
   - Copy token
   - Use as password

### Using SSH (Recommended):
```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your-email@example.com"

# Start SSH agent
eval "$(ssh-agent -s)"

# Add key to agent
ssh-add ~/.ssh/id_ed25519

# Copy public key
cat ~/.ssh/id_ed25519.pub

# Add to GitHub:
# Settings > SSH and GPG keys > New SSH key
# Paste the key

# Change remote to SSH
git remote set-url origin git@github.com:YOUR-USERNAME/hospital-availability-finder.git

# Push again
git push -u origin main
```

---

## Step 7: Verify on GitHub

1. **Go to your repository**
   - https://github.com/YOUR-USERNAME/hospital-availability-finder

2. **You should see:**
   - ✅ All your files (except node_modules, .env)
   - ✅ README.md displayed on homepage
   - ✅ Commit count
   - ✅ Last commit message

3. **Check specific files:**
   - Click on `server.js` - should show your code
   - Click on `package.json` - should show dependencies
   - `.env` should NOT be there (protected by .gitignore)

---

## Step 8: Add Project Badges (Optional)

Edit `README.md` and add at the top:

```markdown
# Hospital Availability Finder

![Node.js](https://img.shields.io/badge/Node.js-v14+-green)
![MongoDB](https://img.shields.io/badge/MongoDB-latest-green)
![License](https://img.shields.io/badge/license-MIT-blue)

[Live Demo](#) | [Documentation](./HOW_TO_BUILD.md) | [Report Bug](#)
```

Commit and push:
```bash
git add README.md
git commit -m "Add badges to README"
git push
```

---

## Daily Workflow: Making Changes

### After modifying files:

```bash
# 1. Check what changed
git status

# 2. See detailed changes
git diff

# 3. Stage changes
git add .

# 4. Commit with descriptive message
git commit -m "Add user authentication feature"

# 5. Push to GitHub
git push
```

### Commit Message Best Practices:

Good ✅:
- `"Add map clustering feature"`
- `"Fix: Hospital search not filtering by city"`
- `"Update: Improve mobile responsiveness"`

Bad ❌:
- `"update"`
- `"changes"`
- `"fixed stuff"`

---

## Common Git Commands

```bash
# View commit history
git log
git log --oneline --graph

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Discard all local changes
git reset --hard HEAD

# Create a branch
git branch feature-name
git checkout feature-name

# Or create and switch in one command
git checkout -b feature-name

# Merge branch into main
git checkout main
git merge feature-name

# Pull latest changes from GitHub
git pull

# Clone repository to another computer
git clone https://github.com/YOUR-USERNAME/hospital-availability-finder.git
```

---

## Troubleshooting

### Problem 1: "remote origin already exists"
```bash
# Solution: Remove and re-add
git remote remove origin
git remote add origin YOUR-GITHUB-URL
```

### Problem 2: "failed to push some refs"
```bash
# Solution: Pull first, then push
git pull origin main --rebase
git push origin main
```

### Problem 3: "node_modules/ uploaded to GitHub"
```bash
# Solution: Remove from Git
git rm -r --cached node_modules/
echo "node_modules/" >> .gitignore
git add .gitignore
git commit -m "Remove node_modules from Git"
git push
```

### Problem 4: ".env file visible on GitHub"
```bash
# URGENT: Remove immediately
git rm --cached .env
git commit -m "Remove .env from repository"
git push

# Then change any passwords/API keys in the file
# Update .gitignore to include .env
```

---

## Making Your Repository Look Professional

### 1. Add Screenshots

Create `screenshots/` folder:
```bash
mkdir screenshots
# Add images: home.png, map-view.png, etc.
```

Update README.md:
```markdown
## Screenshots

![Home Page](./screenshots/home.png)
![Map View](./screenshots/map-view.png)
```

### 2. Add License

Create `LICENSE` file:
```bash
# Choose license: https://choosealicense.com/
# Popular: MIT, GPL, Apache
```

### 3. Add Contributing Guide

Create `CONTRIBUTING.md`:
```markdown
# Contributing to Hospital Availability Finder

We welcome contributions!

## How to Contribute
1. Fork the repository
2. Create a branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
```

### 4. Add Code of Conduct

Create `CODE_OF_CONDUCT.md`

### 5. Set Up GitHub Actions (CI/CD)

Create `.github/workflows/test.yml`:
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '14'
      - run: npm install
      - run: npm test
```

---

## Sharing Your Project

### 1. Add to GitHub Topics
- Go to repository settings
- Add topics: `nodejs`, `express`, `mongodb`, `healthcare`, `hospital-finder`

### 2. Create Releases
```bash
# Tag a version
git tag v1.0.0
git push origin v1.0.0

# On GitHub: Create Release from tag
# Add release notes, binary files, etc.
```

### 3. Enable GitHub Pages (for documentation)
- Settings > Pages
- Source: main branch, /docs folder
- Create `docs/index.html` for project website

### 4. Add Social Preview
- Settings > General > Social Preview
- Upload 1280x640 image showing your app

---

## Complete Command Summary

```bash
# Initial Setup
cd project-folder
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/USERNAME/repo-name.git
git push -u origin main

# Daily Workflow
git add .
git commit -m "Descriptive message"
git push

# Pulling Changes
git pull

# Branching
git checkout -b new-feature
git push -u origin new-feature

# Status & History
git status
git log --oneline
git diff
```

---

## Success Checklist

After following this guide, you should have:

- ✅ Git repository initialized locally
- ✅ Files committed with meaningful message
- ✅ GitHub repository created
- ✅ Local repo connected to GitHub
- ✅ Code pushed to GitHub
- ✅ README.md visible on GitHub homepage
- ✅ .gitignore working (node_modules not uploaded)
- ✅ .env file NOT visible (security)
- ✅ All source code visible on GitHub
- ✅ Professional-looking repository

---

## What's Next?

1. **Share Your Project**
   - Post on LinkedIn, Twitter
   - Add to your portfolio
   - Share with friends/employers

2. **Collaborate**
   - Invite collaborators
   - Accept pull requests
   - Review code

3. **Deploy Your App**
   - Heroku (free tier)
   - Vercel (frontend)
   - Railway (backend)
   - AWS, Google Cloud, Azure

4. **Add CI/CD**
   - GitHub Actions
   - Automated testing
   - Automated deployment

5. **Monitor**
   - GitHub Stars
   - Issues/Bug reports
   - Pull requests

---

## Additional Resources

- **Git Documentation**: https://git-scm.com/doc
- **GitHub Guides**: https://guides.github.com/
- **Pro Git Book**: https://git-scm.com/book/en/v2
- **GitHub Learning Lab**: https://lab.github.com/
- **Visualizing Git**: https://git-school.github.io/visualizing-git/

---

**Congratulations! Your project is now on GitHub!** 🎉

Share your repository URL:
```
https://github.com/YOUR-USERNAME/hospital-availability-finder
```
