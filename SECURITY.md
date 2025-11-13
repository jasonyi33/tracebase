# Security Policy

## Supported Versions

We actively support the following versions of Tracebase with security updates:

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |
| < 0.1   | :x:                |

## Reporting a Vulnerability

The Tracebase team takes security vulnerabilities seriously. We appreciate your efforts to responsibly disclose your findings and will make every effort to acknowledge your contributions.

### How to Report a Security Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report security vulnerabilities by emailing:

**security@tracebase.io**

Include the following information to help us better understand the nature and scope of the issue:

* **Type of vulnerability** (e.g., SQL injection, XSS, authentication bypass, etc.)
* **Full paths of source file(s)** related to the vulnerability
* **Location of the affected source code** (tag/branch/commit or direct URL)
* **Step-by-step instructions** to reproduce the issue
* **Proof-of-concept or exploit code** (if possible)
* **Impact of the issue**, including how an attacker might exploit it
* **Any special configuration** required to reproduce the issue

### What to Expect

After submitting a vulnerability report, you should expect:

1. **Acknowledgment**: We will acknowledge receipt of your vulnerability report within **48 hours**
2. **Investigation**: We will investigate the issue and determine its severity within **7 days**
3. **Updates**: We will keep you informed about our progress addressing the vulnerability
4. **Resolution**: We aim to resolve critical vulnerabilities within **30 days**
5. **Disclosure**: Once fixed, we will coordinate disclosure timing with you

### Responsible Disclosure Policy

We kindly ask that you:

* **Give us reasonable time** to investigate and address the vulnerability before public disclosure
* **Make a good faith effort** to avoid privacy violations, data destruction, or service interruption
* **Do not exploit** the vulnerability beyond what is necessary to demonstrate it
* **Do not access or modify** data that doesn't belong to you

### Bug Bounty Program

We currently do not have a formal bug bounty program, but we deeply appreciate security research and will publicly acknowledge researchers who report valid vulnerabilities (with their permission).

## Security Best Practices for Contributors

### Backend (Python/FastAPI)

1. **Authentication & Authorization**
   - Always validate authentication tokens
   - Implement proper authorization checks
   - Never trust user input

2. **Database Security**
   - Use parameterized queries (SQLAlchemy ORM)
   - Never construct SQL queries with string concatenation
   - Implement proper access controls

3. **API Security**
   - Validate all input data with Pydantic schemas
   - Implement rate limiting
   - Use CORS properly
   - Sanitize error messages (no stack traces in production)

4. **Secrets Management**
   - Never commit secrets to version control
   - Use environment variables for sensitive configuration
   - Rotate API keys and secrets regularly

### Frontend (React/TypeScript)

1. **XSS Prevention**
   - React escapes content by default, but be careful with `dangerouslySetInnerHTML`
   - Sanitize user-generated content
   - Validate all URLs before redirecting

2. **Authentication**
   - Store JWT tokens securely (httpOnly cookies preferred)
   - Implement proper logout functionality
   - Handle token expiration gracefully

3. **HTTPS**
   - Always use HTTPS in production
   - Set secure flags on cookies
   - Implement HSTS headers

4. **Dependencies**
   - Regularly update dependencies
   - Review security advisories
   - Use `npm audit` before releases

### SDK (TypeScript)

1. **Input Validation**
   - Validate all user-provided configuration
   - Sanitize data before sending to API
   - Handle edge cases safely

2. **Privacy**
   - Never collect data without explicit consent
   - Implement proper data minimization
   - Respect user privacy preferences

3. **Cryptography**
   - Use established cryptographic libraries
   - Never roll your own crypto
   - Verify blockchain proofs properly

## Security Features

Tracebase implements the following security features:

### Authentication & Authorization
- JWT-based authentication
- API key authentication for SDK
- Role-based access control (RBAC)
- Session management

### Data Protection
- Encryption at rest (database level)
- Encryption in transit (TLS 1.3)
- Secure password hashing (bcrypt)
- PII data protection

### Blockchain Security
- Immutable consent records on Midnight blockchain
- Cryptographic proof verification
- Merkle tree integrity checks
- Zero-knowledge proofs for privacy

### API Security
- Rate limiting (per-IP and per-API-key)
- CORS configuration
- Input validation with Pydantic
- SQL injection prevention (ORM)

### Monitoring & Logging
- Error tracking with Sentry
- Audit logging for sensitive operations
- Failed authentication tracking
- Security event monitoring

## Compliance

Tracebase is designed to help organizations comply with:

- **GDPR** (General Data Protection Regulation)
- **CCPA** (California Consumer Privacy Act)
- **LGPD** (Brazilian General Data Protection Law)
- **PIPEDA** (Canadian Personal Information Protection Act)

## Security Audits

We conduct regular security assessments including:

- **Code reviews** for all changes
- **Dependency scanning** (Dependabot, npm audit)
- **Static analysis** (CodeQL, Bandit, ESLint security plugins)
- **Penetration testing** (planned for production release)

## Security Updates

Security updates are released as soon as possible after vulnerabilities are confirmed and fixes are tested. Critical security updates may be released outside our normal release schedule.

Subscribe to security notifications:
- Watch this repository for security advisories
- Join our security mailing list: security-announce@tracebase.io

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [FastAPI Security Best Practices](https://fastapi.tiangolo.com/tutorial/security/)
- [React Security Best Practices](https://react.dev/learn/thinking-in-react#security)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

## Contact

For security-related questions or concerns:

- **Security Team**: security@tracebase.io
- **PGP Key**: [Available on request]

---

Thank you for helping keep Tracebase and our users safe!
