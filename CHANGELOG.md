# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Repository restructuring with professional development tooling
- Comprehensive documentation (LICENSE, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY)
- Code quality tools (Black, Prettier, Flake8, mypy, ESLint)
- Pre-commit hooks for automated code quality enforcement
- Security scanning (Dependabot, CodeQL, Bandit, npm audit)
- Sentry error monitoring for backend and frontend

## [0.1.0] - 2025-01-13

### Added
- **Core Features**
  - Blockchain-verified consent management system
  - Multi-regulation support (GDPR, CCPA, LGPD, PIPEDA)
  - FastAPI backend with PostgreSQL database
  - React 19 frontend with TypeScript
  - TypeScript SDK for easy integration
  - Midnight blockchain integration for immutable consent records

- **Backend API Endpoints**
  - Authentication and authorization (JWT, API keys)
  - Consent management (create, read, update, verify)
  - Policy management with regulation templates
  - Analytics and reporting
  - CCPA-specific endpoints (Do Not Sell, data requests)
  - Geolocation detection for automatic regulation selection
  - Blockchain verification endpoints

- **Frontend Dashboard**
  - Landing page with product information
  - User authentication (login, registration)
  - Dashboard home with key metrics
  - Consent management interface
  - Policy creation and management
  - Analytics visualization
  - Company and account settings
  - SDK demo and documentation pages

- **SDK Features**
  - Simple JavaScript/TypeScript integration
  - Consent modal with customizable templates
  - Regulation-aware UI (GDPR, CCPA, LGPD, PIPEDA)
  - Offline support with request queueing
  - Geolocation detection
  - Blockchain proof verification
  - Developer tools and debugging

- **Blockchain Integration**
  - Midnight blockchain service for consent anchoring
  - Merkle tree implementation for batch verification
  - Cryptographic proof generation and validation
  - Zero-knowledge proof support
  - Adaptive batch timing for optimization

- **Developer Experience**
  - Docker and Docker Compose setup
  - Railway deployment configuration
  - GitHub Actions CI/CD pipeline
  - Comprehensive documentation (50+ docs)
  - API contract specification (OpenAPI)
  - Environment variable templates

- **Testing**
  - Backend: pytest with 80% coverage target
  - Frontend: Vitest with React Testing Library
  - SDK: Jest test suite
  - E2E: Playwright configuration
  - Integration tests for critical paths

- **Security**
  - JWT authentication with secure token handling
  - API key authentication for SDK
  - Rate limiting per IP and API key
  - Input validation with Pydantic schemas
  - SQL injection prevention via SQLAlchemy ORM
  - CORS configuration
  - Password hashing with bcrypt

### Changed
- N/A (initial release)

### Deprecated
- N/A (initial release)

### Removed
- N/A (initial release)

### Fixed
- N/A (initial release)

### Security
- Implemented comprehensive authentication system
- Added rate limiting to prevent abuse
- Configured CORS for secure cross-origin requests
- Secured environment variable handling

## Release Notes

### [0.1.0] - MVP Release

This is the initial MVP release of Tracebase, a blockchain-verified consent management platform for AI companies and data marketplaces. The system provides:

1. **Portable Consent Proofs**: Immutable blockchain-anchored consent records
2. **Multi-Regulation Support**: GDPR, CCPA, LGPD, and PIPEDA compliance
3. **Easy Integration**: 10-minute SDK integration for developers
4. **Verification API**: Data marketplaces can verify consent coverage
5. **Developer-Friendly**: Comprehensive documentation and SDK

**Target Users**:
- AI startups collecting training data
- Data marketplaces verifying consent
- Enterprises requiring compliance infrastructure

**Next Steps**:
- Beta customer onboarding
- Performance optimization
- Additional regulation support
- Mobile SDKs (Swift, Kotlin)
- Webhook integrations

---

## How to Update This Changelog

When making changes, update the **[Unreleased]** section following these categories:

- **Added** for new features
- **Changed** for changes in existing functionality
- **Deprecated** for soon-to-be removed features
- **Removed** for now removed features
- **Fixed** for any bug fixes
- **Security** for vulnerability fixes

When releasing a new version:

1. Change `[Unreleased]` to the version number with date: `[X.Y.Z] - YYYY-MM-DD`
2. Add a new `[Unreleased]` section at the top
3. Update links at the bottom of the file

## Version Links

[Unreleased]: https://github.com/tracebase/tracebase/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/tracebase/tracebase/releases/tag/v0.1.0
