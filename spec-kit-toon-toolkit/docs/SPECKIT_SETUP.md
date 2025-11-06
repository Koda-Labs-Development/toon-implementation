# GitHub Spec-Kit Setup Guide

This guide walks you through setting up GitHub Spec-Kit for spec-driven development, and integrating it with the TOON toolkit.

---

## 📋 What is Spec-Kit?

**Spec-Kit** is GitHub's spec-driven development framework that uses AI to transform natural language requirements into:
- Feature specifications
- Implementation plans
- Task breakdowns
- Data models
- API contracts

**Official Resources:**
- GitHub: https://github.com/github/spec-kit
- Blog Post: https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai/

---

## 🚀 Installation

### Prerequisites

- **Node.js** 18+ (for TypeScript projects)
- **Python** 3.9+ (for Python projects)
- **Git** configured
- **AI Assistant** (Claude, GitHub Copilot, or compatible)

### Install Spec-Kit

```bash
# For Node.js/TypeScript projects
npm install -g specify-ai

# For Python/Django projects
pip install specify-ai

# Verify installation
specify --version
```

---

## 🏗️ Project Setup

### 1. Initialize Spec-Kit

```bash
cd your-project
specify init

# This creates:
# .specify/
#   ├── constitution.md    # Project principles
#   ├── commands/          # Custom commands
#   └── config.json        # Configuration
```

### 2. Create Project Constitution

Edit `.specify/constitution.md`:

```markdown
# Project Constitution

## Mission
Build a scalable portfolio platform with excellent UX and performance.

## Principles
1. **User-Centric**: Every feature serves user needs
2. **Performance**: <200ms page loads, 95+ Lighthouse score
3. **Accessibility**: WCAG 2.1 AA compliant
4. **Maintainability**: Clean, documented, tested code

## Tech Stack
- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (via Vercel Postgres)
- **Deployment**: Vercel

## Non-Negotiables
- TypeScript strict mode
- 80%+ test coverage
- Responsive design (mobile-first)
- SEO optimized
```

---

## 🎯 Spec-Kit Commands

### Basic Workflow

```bash
# 1. Define project principles
/speckit.constitution

# 2. Create feature specification
/speckit.specify "Build user authentication with OAuth, JWT, password reset"

# 3. Clarify ambiguities
/speckit.clarify

# 4. Generate implementation plan
/speckit.plan

# 5. Break down into tasks
/speckit.tasks

# 6. Implement features
/speckit.implement
```

### Generated Artifacts

After running the workflow, you'll have:

```
specs/
├── 001-authentication/
│   ├── spec.md              # Feature specification
│   ├── plan.md              # Implementation plan
│   ├── tasks.md             # Task breakdown
│   ├── data-model.md        # Database schema
│   └── contracts/           # API contracts
│       ├── auth.json
│       └── users.json
```

---

## 🔄 Integrating with TOON

After Spec-Kit generates artifacts, convert them to TOON:

### Automatic Conversion

```bash
# Convert all Spec-Kit output to TOON
speckit-toon convert specs/

# Result:
specs/
├── 001-authentication/
│   ├── spec.md              # Human-readable (original)
│   ├── spec.toon            # AI-optimized (new)
│   ├── tasks.md             # Human-readable (original)
│   ├── tasks.toon           # AI-optimized (new)
│   └── ...
```

### Benefits of Hybrid Approach

**Keep Markdown**: Team members read familiar markdown
**Add TOON**: AI agents use efficient TOON format

**Result**: Best of both worlds 🎉

---

## 🎨 Example: Authentication Feature

### Step 1: Create Specification

```bash
/speckit.specify Create complete authentication system with:
- Email/password registration and login
- OAuth integration (Google, GitHub)
- JWT tokens with refresh mechanism
- Password reset flow with email
- Email verification
- Account lockout after failed attempts
- Session management
```

Spec-Kit generates `specs/001-auth/spec.md` with:
- User stories
- Acceptance criteria
- Success metrics
- Security requirements

### Step 2: Generate Plan

```bash
/speckit.plan Use Next.js App Router, NextAuth.js for OAuth, and Resend for emails
```

Spec-Kit generates `specs/001-auth/plan.md` with:
- Architecture overview
- Tech stack rationale
- Data model design
- API endpoints
- Security considerations

### Step 3: Break Down Tasks

```bash
/speckit.tasks
```

Spec-Kit generates `specs/001-auth/tasks.md`:

```markdown
## Phase 1: Setup (3 tasks, 6 hours)

- [ ] T001 Install and configure NextAuth.js
  - Priority: P1
  - Estimated: 2h
  - Dependencies: None

- [ ] T002 Set up email service (Resend)
  - Priority: P1
  - Estimated: 2h
  - Dependencies: T001

- [ ] T003 Create database schema
  - Priority: P1
  - Estimated: 2h
  - Dependencies: T001

## Phase 2: Core Features (8 tasks, 16 hours)
...
```

### Step 4: Convert to TOON

```bash
speckit-toon convert specs/001-auth/

# Output:
# ✅ Converted tasks.md → tasks.toon (40% token savings)
# ✅ Converted data-model.md → data-model.toon (42% savings)
# ✅ Converted contracts/auth.json → contracts/auth.toon (48% savings)
```

### Step 5: Use TOON in AI Prompts

```
I'm implementing task T005 from this specification:

[Paste tasks.toon content - 40% smaller than JSON]

Please implement the login endpoint with proper error handling.
```

**Result**: More context fits in same token budget 🚀

---

## 💡 Best Practices

### 1. Start Small
```bash
# Don't: "Build entire application"
# Do: "Build user authentication feature"
```

### 2. Be Specific
```bash
# Don't: "Add auth"
# Do: "Add JWT-based auth with email/password and OAuth (Google, GitHub)"
```

### 3. Iterate
```bash
/speckit.specify   # Create initial spec
/speckit.clarify   # Resolve ambiguities
/speckit.plan      # Generate plan
/speckit.clarify   # Refine plan
/speckit.tasks     # Break down
```

### 4. Use TOON for AI
- Keep markdown for humans
- Use TOON for AI agents
- Convert after each Spec-Kit command

### 5. Version Control
```bash
git add specs/
git commit -m "feat: add authentication specification"
```

---

## 🔧 Advanced Configuration

### Custom Commands

Create `.specify/commands/toon-tasks.md`:

```markdown
# /speckit.toon-tasks

Generate task breakdown in both markdown and TOON formats.

Steps:
1. Run standard task generation
2. Convert to TOON format
3. Save both files
4. Display token savings

Execute: speckit-toon convert {feature}/tasks.md --stats
```

### Project-Specific Templates

Create `.specify/templates/api-contract.json`:

```json
{
  "openapi": "3.0.0",
  "info": {
    "title": "{FEATURE_NAME} API",
    "version": "1.0.0"
  },
  "paths": {
    "{ENDPOINT}": {
      "get": {
        "summary": "{SUMMARY}",
        "parameters": [],
        "responses": {
          "200": {
            "description": "Success",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        }
      }
    }
  }
}
```

---

## 📊 Measuring Success

### Track Token Savings

```bash
# Before TOON
wc -w specs/001-auth/tasks.md
# Output: 2,847 words ≈ 2,500 tokens

# After TOON
wc -w specs/001-auth/tasks.toon
# Output: 1,708 words ≈ 1,500 tokens

# Savings: 1,000 tokens (40%)
```

### Track Development Velocity

- **Time to First Implementation**: From spec → working code
- **Bug Rate**: Issues found in code review
- **Completion Rate**: Tasks completed vs. estimated

### Track Cost Savings

```bash
speckit-toon stats --cost-analysis

# Output:
# Total API calls: 150 (this month)
# Tokens saved: 45,000 (38% average)
# Cost savings: $4.50 (this month)
# Projected annual savings: $54
```

---

## 🚫 Common Pitfalls

### ❌ Don't: Create Specs Without Context

```bash
# Bad: No project constitution
/speckit.specify "Add user auth"
```

**Fix**: Create constitution first

```bash
/speckit.constitution
# Then:
/speckit.specify "Add user auth..."
```

### ❌ Don't: Generate Everything at Once

```bash
# Bad: Overwhelms with too much
/speckit.specify "Build entire e-commerce platform"
```

**Fix**: Break into features

```bash
/speckit.specify "Build product catalog feature"
/speckit.specify "Build shopping cart feature"
# ... etc
```

### ❌ Don't: Ignore Clarifications

```bash
/speckit.specify "Add auth"
# Spec-Kit: "Do you want OAuth? Password reset?"
# You: [Proceed without answering]
```

**Fix**: Always run `/speckit.clarify` and answer questions

---

## 🎯 Next Steps

1. **Install Spec-Kit**: `npm install -g specify-ai`
2. **Initialize Project**: `specify init`
3. **Create Constitution**: Edit `.specify/constitution.md`
4. **Install TOON Toolkit**: `npm install -g @kodalabs/spec-kit-toon`
5. **Initialize TOON**: `speckit-toon init --type nextjs`
6. **Create First Spec**: `/speckit.specify "Your feature"`
7. **Convert to TOON**: `speckit-toon convert specs/`
8. **Start Implementing**: Use TOON files in AI prompts

---

## 📚 Additional Resources

- **Spec-Kit Documentation**: https://github.com/github/spec-kit/tree/main/docs
- **Spec-Kit Examples**: https://github.com/github/spec-kit/tree/main/examples
- **TOON Format**: https://github.com/toon-format/toon
- **Blog Post**: Spec-Driven Development with AI

---

**Ready to start?** Run `specify init` in your project directory! 🚀
