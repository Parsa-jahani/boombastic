# Contributing

Thanks for your interest in contributing.

## Development setup

```bash
make setup
make dev
```

If you prefer npm directly:

```bash
npm install
npm run dev
```

## Quality checks

Run these before opening a PR:

```bash
make lint
make test
make build
```

## Branching and commits

- Use focused commits.
- Follow Conventional Commits when possible (`feat:`, `fix:`, `docs:`, `test:`).
- Keep pull requests small and easy to review.

## Pull request checklist

- Explain what changed and why.
- Include test evidence (`make test` output).
- Include screenshots for UI changes.
- Confirm lint/build/test pass locally.
