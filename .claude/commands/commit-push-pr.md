# Commit, Push, and Open PR

Stage changes, commit with a conventional commit message, push, and open a pull request.

## Arguments

`$ARGUMENTS` — Optional: `type(scope): description` and/or `--draft` flag. If no message is provided, analyze the diff and generate one.

## Steps

### 1. Gather context

Run these commands to understand the current state:

```bash
git status --short
```

```bash
git diff --stat HEAD
```

```bash
git log --oneline -5
```

```bash
git branch --show-current
```

### 2. Safety checks

- **If on `main` branch:** STOP. Tell the user to create a feature branch first (`git checkout -b feat/description`). Do not commit to main.
- **If `.env` files are staged:** STOP. Unstage them and warn the user. Never commit `.env` files.
- **If no changes exist:** STOP. Tell the user there is nothing to commit.

### 3. Stage changes

Stage all relevant changes. Exclude any `.env` files, `__pycache__/`, `node_modules/`, or other artifacts.

### 4. Commit

Use conventional commit format: `type(scope): description`

Valid types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`

Valid scopes: `backend`, `frontend`, `sdk`, `contracts`, `ci`, `docs`

If `$ARGUMENTS` includes a commit message, use it. Otherwise, analyze the staged diff and generate a clear, concise message.

### 5. Push

Push the current branch to origin:

```bash
git push -u origin $(git branch --show-current)
```

### 6. Open PR

Check if `$ARGUMENTS` contains `--draft`. If so, add the `--draft` flag.

Create a PR using the project's template:

```bash
gh pr create --fill --template .github/PULL_REQUEST_TEMPLATE.md
```

Fill in the PR description based on the commit(s) being included. Set the title to match the commit message.

### 7. Report

Output the PR URL and a summary of what was committed.
