# Contributing to Tracebase

Thank you for your interest in contributing to Tracebase! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Code Standards](#code-standards)
- [Testing Guidelines](#testing-guidelines)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Reporting](#issue-reporting)

## Code of Conduct

This project adheres to a [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior to the project maintainers.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/tracebase.git
   cd tracebase
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/tracebase/tracebase.git
   ```

## Development Setup

### Backend (Python/FastAPI)

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Create virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -e ".[dev]"  # Installs production + development dependencies
   ```

4. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. Run database migrations:
   ```bash
   alembic upgrade head
   ```

6. Start development server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend (React/TypeScript)

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

### SDK (TypeScript)

1. Navigate to SDK directory:
   ```bash
   cd sdk
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build SDK:
   ```bash
   npm run build
   ```

4. Run tests:
   ```bash
   npm test
   ```

### Pre-commit Hooks

We use pre-commit hooks to ensure code quality. Install them after cloning:

```bash
pip install pre-commit
pre-commit install
```

Pre-commit will automatically run formatters and linters on staged files before each commit.

## Making Changes

1. **Create a new branch** from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   # OR
   git checkout -b fix/your-bug-fix
   ```

2. **Make your changes** following our [code standards](#code-standards)

3. **Write tests** for your changes (see [Testing Guidelines](#testing-guidelines))

4. **Run tests locally** to ensure everything passes:
   ```bash
   # Backend
   cd backend && pytest

   # Frontend
   cd frontend && npm test

   # SDK
   cd sdk && npm test
   ```

5. **Commit your changes** following our [commit guidelines](#commit-guidelines)

## Code Standards

### Python (Backend)

- **Style**: Follow PEP 8 style guide
- **Formatting**: Use Black (line length: 88)
- **Linting**: Code must pass Flake8 checks
- **Type Hints**: Use type hints and pass mypy checks
- **Imports**: Organize with isort (profile: black)
- **Docstrings**: Use Google-style docstrings

Example:
```python
from typing import List, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel


class ConsentRequest(BaseModel):
    """Request model for creating consent records.

    Attributes:
        user_id: Unique identifier for the user
        policy_id: ID of the policy being consented to
        purposes: List of data processing purposes
    """
    user_id: str
    policy_id: str
    purposes: List[str]


async def create_consent(
    request: ConsentRequest,
    db: Session = Depends(get_db)
) -> ConsentResponse:
    """Create a new consent record with blockchain verification.

    Args:
        request: Consent creation request data
        db: Database session dependency

    Returns:
        Created consent record with verification proof

    Raises:
        HTTPException: If consent creation fails
    """
    # Implementation
    pass
```

### TypeScript/JavaScript (Frontend & SDK)

- **Style**: Follow Airbnb JavaScript Style Guide
- **Formatting**: Use Prettier (semi: false, singleQuote: true)
- **Linting**: Code must pass ESLint checks
- **Type Safety**: Use TypeScript strict mode
- **Components**: Use functional components with hooks

Example:
```typescript
import { useState, useEffect } from 'react'
import type { ConsentRecord } from '@/types'

interface ConsentListProps {
  userId: string
  onSelect?: (consent: ConsentRecord) => void
}

export function ConsentList({ userId, onSelect }: ConsentListProps) {
  const [consents, setConsents] = useState<ConsentRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchConsents() {
      try {
        const data = await api.getConsents(userId)
        setConsents(data)
      } catch (error) {
        console.error('Failed to fetch consents:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchConsents()
  }, [userId])

  // Component implementation
}
```

### Documentation

- **README**: Keep README.md up-to-date with changes
- **API Docs**: Document new API endpoints in OpenAPI schema
- **Code Comments**: Write clear comments for complex logic
- **Changelog**: Update CHANGELOG.md for notable changes

## Testing Guidelines

### Backend Tests

- **Location**: `backend/tests/`
- **Framework**: pytest with pytest-asyncio
- **Coverage**: Maintain ≥80% code coverage
- **Types**:
  - Unit tests: Test individual functions/classes
  - Integration tests: Test API endpoints and database operations

```bash
# Run all unit tests
pytest

# Run with coverage
pytest --cov=app --cov-report=html

# Run integration tests
pytest tests/integration/
```

### Frontend Tests

- **Location**: Colocated with components (`__tests__/` or `.test.tsx`)
- **Framework**: Vitest with React Testing Library
- **Coverage**: Target ≥70% code coverage

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch
```

### E2E Tests

- **Location**: `frontend/tests/e2e/`
- **Framework**: Playwright
- **Coverage**: All critical user journeys

```bash
# Run E2E tests
npm run test:e2e

# Run with UI
npm run test:e2e:ui
```

### SDK Tests

- **Location**: `sdk/src/__tests__/`
- **Framework**: Jest
- **Coverage**: ≥80% code coverage

```bash
cd sdk
npm test
npm run test:coverage
```

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification:

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, missing semicolons, etc.)
- **refactor**: Code refactoring
- **test**: Adding or updating tests
- **chore**: Maintenance tasks, dependencies, etc.
- **perf**: Performance improvements
- **ci**: CI/CD changes

### Examples

```bash
feat(consent): add CCPA compliance support

Implement CCPA-specific consent collection and "Do Not Sell"
rights. Adds new API endpoints and frontend components.

Closes #123

---

fix(sdk): correct geolocation detection for EU regions

The SDK was incorrectly detecting UK as non-EU after Brexit.
Updated geolocation service to properly handle UK regions.

Fixes #456

---

docs(api): update consent endpoint documentation

Added examples for multi-regulation scenarios and error responses.
```

### Best Practices

- Use imperative mood ("add feature" not "added feature")
- Keep subject line under 50 characters
- Capitalize subject line
- No period at end of subject
- Separate subject from body with blank line
- Wrap body at 72 characters
- Use body to explain *what* and *why*, not *how*
- Reference issues and PRs in footer

## Pull Request Process

1. **Update documentation** for any changed functionality
2. **Add tests** for new features or bug fixes
3. **Ensure all tests pass** locally
4. **Update CHANGELOG.md** with your changes
5. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```
6. **Create Pull Request** on GitHub
7. **Fill out PR template** completely
8. **Address review feedback** promptly

### PR Requirements

- ✅ All CI checks must pass
- ✅ Code coverage must not decrease
- ✅ At least one approving review
- ✅ No merge conflicts
- ✅ Commits follow commit guidelines
- ✅ Documentation updated if needed

### Review Process

- Maintainers will review PRs within 48 hours
- Address feedback through new commits (don't force-push during review)
- Once approved, maintainers will merge your PR
- PRs are typically merged using "Squash and merge"

## Issue Reporting

### Bug Reports

Use the **Bug Report** template and include:

- Clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, browser, versions)
- Screenshots/logs if applicable

### Feature Requests

Use the **Feature Request** template and include:

- Problem statement (what problem does this solve?)
- Proposed solution
- Alternative solutions considered
- Additional context

### Questions

Use the **Question** template for:

- Usage questions
- Clarification on documentation
- Design decisions
- General inquiries

## Development Tips

### Running Full Stack Locally

```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate
uvicorn app.main:app --reload

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Database (if using Docker)
docker-compose up postgres redis
```

### Debugging

- **Backend**: Use `breakpoint()` or debugger of choice
- **Frontend**: Use React DevTools and browser debugger
- **SDK**: Add console.log or use Node debugger

### Common Issues

**Backend database issues:**
```bash
# Reset database
alembic downgrade base
alembic upgrade head
```

**Frontend module resolution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Pre-commit hook failures:**
```bash
# Run formatters manually
black backend/
prettier --write frontend/src/

# Skip hooks if absolutely necessary (not recommended)
git commit --no-verify
```

## Getting Help

- 📖 Check [Documentation](docs/)
- 💬 Ask questions in [GitHub Discussions](https://github.com/tracebase/tracebase/discussions)
- 🐛 Report bugs in [GitHub Issues](https://github.com/tracebase/tracebase/issues)
- 💬 Join our community (Discord/Slack link)

## License

By contributing to Tracebase, you agree that your contributions will be licensed under the [MIT License](LICENSE).

---

Thank you for contributing to Tracebase! 🎉
