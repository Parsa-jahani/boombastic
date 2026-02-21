# Repository Guidelines

## Project Structure & Module Organization
This repository is currently a clean starting point. As you add code, keep a predictable layout:
- `src/`: application or library source code
- `tests/`: automated tests mirroring `src/` structure
- `assets/`: static files (images, fixtures, sample data)
- `docs/`: design notes, architecture decisions, and runbooks

Example:
- `src/<module>/...`
- `tests/<module>/test_<feature>.*`

## Build, Test, and Development Commands
No build system is configured yet. When introducing tooling, add commands to a top-level `Makefile` or package scripts and keep them stable:
- `make setup`: install dependencies
- `make test`: run full test suite
- `make lint`: run static checks/format validation
- `make dev`: run local development entrypoint

If you use another toolchain (`npm`, `pytest`, `go test`, etc.), document exact equivalents in this file and keep CI aligned.

## Coding Style & Naming Conventions
- Use 4 spaces for indentation unless a language convention requires otherwise.
- Prefer descriptive, domain-focused names (`order_service`, `validate_payload`).
- File/module names: lowercase with separators appropriate to the language (`snake_case` or `kebab-case`).
- Keep functions small and single-purpose; avoid deep nesting.
- Adopt an autoformatter and linter early (for example: Prettier/ESLint, Black/Ruff, or gofmt/golangci-lint).

## Testing Guidelines
- Place tests under `tests/` with paths that mirror source modules.
- Name tests clearly by behavior (for example, `test_rejects_invalid_token`).
- Add at least one happy-path and one failure-path test per feature.
- Run tests locally before opening a PR; ensure deterministic results.

## Commit & Pull Request Guidelines
- Follow Conventional Commits where possible: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Keep commits focused and logically scoped.
- PRs should include:
  - concise summary of what changed and why
  - linked issue/ticket (if available)
  - test evidence (command + result)
  - screenshots/log output for UI or behavior changes

## Security & Configuration Tips
- Never commit secrets; use `.env` files excluded by `.gitignore`.
- Provide a `.env.example` for required variables.
- Pin dependency versions where practical to improve reproducibility.
