# Getting Started with Spec-Kit + TOON Toolkit

Complete beginner's guide to using the toolkit in your project.

---

## ⚡ Quick Setup (5 minutes)

### 1. Install the Toolkit

```bash
# Install globally
npm install -g @kodalabs/spec-kit-toon

# Verify installation
speckit-toon --version
```

### 2. Initialize Your Project

```bash
# Navigate to your project
cd your-project

# Initialize with interactive setup
speckit-toon init

# Or specify project type directly
speckit-toon init --type nextjs   # For Next.js projects
speckit-toon init --type django   # For Django projects
speckit-toon init --type payload  # For Payload CMS
```

**What this creates:**
```
your-project/
├── .speckit-toon/
│   ├── config.json           # Configuration
│   ├── utils/
│   │   └── toon-converter.ts # TOON utility
│   ├── prompts/              # AI prompt templates
│   └── templates/            # Code templates
├── .specify/                 # Spec-Kit config (optional)
│   ├── constitution.md       # Project principles
│   └── commands/             # Custom commands
└── specs/                    # Specifications directory
```

---

## 🎯 Your First Conversion

### Step 1: Create Sample Data

Create `data.json`:
```json
{
  "users": [
    { "id": 1, "name": "Alice", "role": "admin" },
    { "id": 2, "name": "Bob", "role": "user" }
  ]
}
```

### Step 2: Analyze Token Savings

```bash
speckit-toon analyze data.json

# Output:
# 📊 TOON Analysis
#   JSON tokens:  52
#   TOON tokens:  31
#   Savings:      40% (21 tokens) 🎉
#
#   Cost savings (Claude Sonnet 4.5):
#     1K calls:   $0.06
#     10K calls:  $0.63
#     100K calls: $6.30
```

### Step 3: Convert to TOON

```bash
speckit-toon convert data.json

# Creates: data.toon
# Format:
# users[2]{id,name,role}:
#   1,Alice,admin
#   2,Bob,user
```

---

## 📝 With Spec-Kit (Recommended)

### Step 1: Install Spec-Kit

```bash
npm install -g specify-ai
specify init
```

### Step 2: Create Project Constitution

Edit `.specify/constitution.md`:
```markdown
# My Project Constitution

## Mission
Build a scalable web application with excellent UX.

## Tech Stack
- Next.js 15, React 19, TypeScript
- Tailwind CSS
- PostgreSQL

## Principles
- Performance first (<200ms page loads)
- Type safety (TypeScript strict mode)
- Test coverage >80%
```

### Step 3: Create Feature Specification

```bash
# Using AI assistant (Claude, Copilot, etc.)
/speckit.specify Build user authentication with:
- Email/password registration
- OAuth (Google, GitHub)
- JWT tokens
- Password reset flow

# This generates:
# specs/001-auth/spec.md
```

### Step 4: Generate Implementation Plan

```bash
/speckit.plan Use Next.js App Router, NextAuth.js, and Resend

# This generates:
# specs/001-auth/plan.md
# specs/001-auth/data-model.md
```

### Step 5: Break Down into Tasks

```bash
/speckit.tasks

# This generates:
# specs/001-auth/tasks.md (50+ tasks with priorities)
```

### Step 6: Convert to TOON

```bash
speckit-toon convert specs/001-auth/ --stats

# Output:
# ✅ Converted tasks.md → tasks.toon (40% savings)
# ✅ Converted plan.md → plan.toon (36% savings)
# ✅ Converted data-model.md → data-model.toon (42% savings)
# 📊 Total tokens saved: 2,847 (38%)
```

---

## 🚀 Generate Code (Next.js Example)

### Create API Contract

Create `specs/001-auth/contracts/users.json`:
```json
{
  "method": "GET",
  "path": "/api/users",
  "summary": "List all users",
  "parameters": [
    { "name": "page", "in": "query", "type": "number", "required": false }
  ],
  "response": {
    "statusCode": 200,
    "schema": "User[]"
  }
}
```

### Generate API Route

```bash
speckit-toon generate api --input specs/001-auth/contracts/users.json

# Creates: app/api/users/route.ts
```

**Generated code** (`app/api/users/route.ts`):
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { ToonConverter } from '@/lib/utils/toon-converter';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = searchParams.get('page');
  const format = searchParams.get('format');

  // TODO: Fetch users from database
  const users = [
    { id: 1, name: 'Alice', role: 'admin' },
    { id: 2, name: 'Bob', role: 'user' },
  ];

  // Support TOON format response
  if (format === 'toon') {
    const toonData = ToonConverter.toToon({ users }, { delimiter: '\t' });
    return NextResponse.json({ format: 'toon', data: toonData });
  }

  return NextResponse.json({ users });
}
```

---

## 🎨 Use in AI Prompts

### Before (JSON - Large)

```
I'm implementing the authentication feature. Here's the task list:

[Paste 2,500 tokens of JSON]

Please help me implement task T015.
```

### After (TOON - 40% Smaller)

```
I'm implementing the authentication feature. Here's the task list in TOON format:

[Paste 1,500 tokens of TOON]

Please help me implement task T015.
```

**Result**: Same information, 1,000 tokens saved = more context for your actual question!

---

## 📊 Project Statistics

```bash
speckit-toon stats

# Output:
# 📊 Project Statistics
#
# Project: my-portfolio
# Type: nextjs
# Spec-Kit: Enabled
#
# Paths:
#   Specs: specs
#   Output: dist
#   Templates: .speckit-toon/templates
#
# TOON files: 15
```

---

## 🎯 Common Workflows

### Workflow 1: New Feature Development

```bash
# 1. Create spec with Spec-Kit
/speckit.specify "Feature description"

# 2. Generate plan
/speckit.plan "Technical approach"

# 3. Break down tasks
/speckit.tasks

# 4. Convert to TOON
speckit-toon convert specs/XXX-feature/

# 5. Generate code
speckit-toon generate api --input specs/XXX-feature/contracts/
```

### Workflow 2: Existing Specs Optimization

```bash
# 1. Convert existing specs
speckit-toon convert specs/ --stats

# 2. Review savings
# Check which specs benefited most

# 3. Use TOON in AI prompts
# Paste .toon files instead of .md or .json
```

### Workflow 3: Data Analysis

```bash
# 1. Analyze your data
speckit-toon analyze data.json --compare

# 2. Choose best delimiter
# Tab usually wins for token efficiency

# 3. Convert for production
speckit-toon convert data.json
```

---

## 🔧 Configuration

### Edit `.speckit-toon/config.json`

```json
{
  "type": "nextjs",
  "name": "my-project",
  "specKitEnabled": true,
  "toonOptions": {
    "delimiter": "\t",        // Tab (best), comma, or pipe
    "autoConvert": true,      // Auto-convert on spec creation
    "preserveMarkdown": true  // Keep original markdown files
  },
  "paths": {
    "specs": "specs",
    "output": "dist",
    "templates": ".speckit-toon/templates"
  }
}
```

### Customize for Your Project

**Change delimiter:**
```json
"toonOptions": {
  "delimiter": ","  // Use comma instead of tab
}
```

**Disable auto-conversion:**
```json
"toonOptions": {
  "autoConvert": false  // Manual conversion only
}
```

**Custom paths:**
```json
"paths": {
  "specs": "documentation/specs",
  "output": "generated",
  "templates": "templates"
}
```

---

## 🆘 Troubleshooting

### Issue: "No .speckit-toon configuration found"

**Solution:**
```bash
speckit-toon init
```

### Issue: "Spec-Kit not installed"

**Solution:**
```bash
npm install -g specify-ai
specify init
```

### Issue: "Import @toon-format/toon not found"

**Solution:**
```bash
npm install @toon-format/toon
```

### Issue: "TOON conversion failed"

**Common causes:**
- Non-uniform data structures
- Deeply nested objects (>3 levels)
- Missing fields in array objects

**Solution:** Check data structure matches TOON requirements (uniform arrays of objects)

---

## 📚 Next Steps

1. **Read Documentation**
   - [TOON Format Guide](TOON_FORMAT.md) - Understand TOON
   - [Spec-Kit Setup](SPECKIT_SETUP.md) - Configure Spec-Kit
   - [Integration Guide](SPECKIT_TOON_INTEGRATION.md) - Combine both

2. **Try Examples**
   - Check `examples/` directory
   - Follow workflow examples above
   - Experiment with your data

3. **Customize**
   - Add custom prompts to `.speckit-toon/prompts/`
   - Create project-specific templates
   - Integrate with CI/CD

4. **Get Help**
   - Read [Troubleshooting](TROUBLESHOOTING.md)
   - Check [GitHub Issues](https://github.com/kodalabs/spec-kit-toon-toolkit/issues)
   - Ask in [Discussions](https://github.com/kodalabs/spec-kit-toon-toolkit/discussions)

---

## 🎉 Success Checklist

After setup, you should be able to:

- [ ] Run `speckit-toon --version`
- [ ] See `.speckit-toon/` directory in your project
- [ ] Convert a JSON file to TOON
- [ ] See token savings in analysis
- [ ] Generate code from specs (if applicable)
- [ ] Use TOON files in AI prompts

**All checked?** You're ready to start saving tokens! 🚀

---

**Navigation**: [← Documentation Index](DOCUMENTATION_INDEX.md) | [TOON Overview →](TOON_OVERVIEW.md)
