## Description

<!-- Provide a brief description of the changes in this PR -->

## Type of Change

<!-- Mark the relevant option with an 'x' -->

- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update
- [ ] Code refactoring (no functional changes)
- [ ] Performance improvement
- [ ] Test coverage improvement
- [ ] CI/CD improvement
- [ ] Dependency update

## Related Issues

<!-- Link to related issues -->

Closes #
Relates to #

## Changes Made

<!-- Provide a detailed list of changes -->

-
-
-

## Testing

### Test Coverage

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] E2E tests added/updated (if applicable)
- [ ] Manual testing performed

### Test Results

<!-- Describe your testing approach and results -->

```bash
# Backend tests
pytest
# Result:

# Frontend tests
npm test
# Result:

# E2E tests (if applicable)
npm run test:e2e
# Result:
```

## Screenshots

<!-- If applicable, add screenshots to demonstrate the changes -->

### Before
<!-- Screenshot or description of before state -->

### After
<!-- Screenshot or description of after state -->

## Breaking Changes

<!-- If this PR introduces breaking changes, describe them here -->

- [ ] No breaking changes
- [ ] Breaking changes (describe below):

<!--
If breaking changes exist, describe:
- What breaks
- Migration path for users
- Updated documentation
-->

## Checklist

### Code Quality

- [ ] My code follows the project's style guidelines
- [ ] I have performed a self-review of my own code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] My changes generate no new warnings or errors
- [ ] Pre-commit hooks pass (`pre-commit run --all-files`)

### Testing

- [ ] I have added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally with my changes
- [ ] Any dependent changes have been merged and published

### Documentation

- [ ] I have updated the documentation accordingly
- [ ] I have updated the CHANGELOG.md file
- [ ] I have updated API documentation (if applicable)
- [ ] I have updated the README (if applicable)

### Security & Dependencies

- [ ] My changes don't introduce security vulnerabilities
- [ ] I have checked for and resolved dependency conflicts
- [ ] I have not committed sensitive information (API keys, passwords, etc.)

### Backend Specific (if applicable)

- [ ] Database migrations are included (if schema changes)
- [ ] API endpoints are documented with OpenAPI/Swagger
- [ ] Error handling is comprehensive
- [ ] Logging is appropriate

### Frontend Specific (if applicable)

- [ ] UI changes are responsive (mobile, tablet, desktop)
- [ ] Accessibility standards are met (ARIA labels, keyboard navigation)
- [ ] Browser compatibility tested (Chrome, Firefox, Safari, Edge)
- [ ] No console errors or warnings

### SDK Specific (if applicable)

- [ ] Backward compatibility maintained (or breaking changes documented)
- [ ] TypeScript types are correct and exported
- [ ] Bundle size impact is acceptable
- [ ] Browser compatibility maintained

## Deployment Notes

<!-- Any special notes for deployment? -->

- [ ] No special deployment steps required
- [ ] Requires environment variable updates (list below)
- [ ] Requires database migration
- [ ] Requires infrastructure changes

<!-- If special steps are required, describe them here -->

## Reviewer Notes

<!-- Any specific areas you want reviewers to focus on? -->

---

## For Reviewers

### Review Checklist

- [ ] Code follows project conventions and best practices
- [ ] Tests are comprehensive and pass
- [ ] Documentation is clear and complete
- [ ] No obvious security vulnerabilities
- [ ] Performance impact is acceptable
- [ ] Breaking changes are properly communicated
- [ ] CI/CD checks pass

### Approval Criteria

- [ ] At least one approval from a maintainer
- [ ] All CI/CD checks pass
- [ ] Code coverage doesn't decrease
- [ ] No unresolved comments
