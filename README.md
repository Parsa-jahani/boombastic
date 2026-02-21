# Gesture Music Player

A React + TypeScript web app for controlling music playback with hand gestures.

## Features

- Hand gesture detection via camera
- Gesture-based play/pause and controls
- Voice command support
- Tested core logic with Vitest

## Tech Stack

- React 18
- TypeScript
- Vite
- Vitest
- ESLint

## Quick Start

```bash
make setup
make dev
```

Or with npm:

```bash
npm install
npm run dev
```

## Commands

```bash
make setup   # install dependencies
make dev     # run development server
make lint    # run static checks
make test    # run tests
make build   # production build

make start   # run dev server in background
make status  # check background dev server
make stop    # stop background dev server
```

More details for background server workflow: `docs/make-guide.md`

## Project Structure

- `src/`: app source code
- `tests/`: automated tests
- `docs/`: notes and runbooks
- `assets/`: static assets

## Contributing

Please read `CONTRIBUTING.md` before opening a pull request.

## Security

Please read `SECURITY.md` to report vulnerabilities responsibly.

## License

MIT - see `LICENSE`

## Publish to GitHub

```bash
# 1) initialize local git repository (only once)
git init

# 2) create first commit
git add .
git commit -m "chore: prepare repository for public github release"

# 3) set default branch
git branch -M main

# 4) add your GitHub remote
# replace <USERNAME> and <REPO>
git remote add origin https://github.com/<USERNAME>/<REPO>.git

# 5) push
git push -u origin main
```
