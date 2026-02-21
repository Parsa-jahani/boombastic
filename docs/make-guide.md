# Makefile Guide

This project includes a `Makefile` for common development tasks and optional background dev-server management.

## Prerequisites

- Node.js and npm installed

## Common Targets

### `make setup`

Install dependencies.

### `make dev`

Run the Vite dev server in foreground.

### `make lint`

Run ESLint checks.

### `make test`

Run test suite using Vitest.

### `make build`

Create production build.

## Background Dev Server Targets

### `make start`

Runs the dev server in background and stores PID in `.devserver.pid`.

### `make stop`

Stops the background dev server using stored PID.

### `make restart`

Equivalent to running `make stop` then `make start`.

### `make status`

Prints current background server state.

## Host and Port

Defaults:

- `HOST=127.0.0.1`
- `PORT=4173`

Override example:

```bash
make start HOST=0.0.0.0 PORT=3000
```

## Runtime Files

- `.devserver.pid`: background server process id
- `.devserver.log`: server logs
