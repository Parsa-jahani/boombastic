SHELL := /bin/zsh

HOST ?= 127.0.0.1
PORT ?= 4173
PID_FILE := .devserver.pid
LOG_FILE := .devserver.log

.PHONY: setup dev test lint build start stop restart status

setup:
	@npm install

dev:
	@npm run dev

test:
	@npm run test

lint:
	@npm run lint

build:
	@npm run build

start:
	@if [ -f "$(PID_FILE)" ] && kill -0 $$(cat "$(PID_FILE)") 2>/dev/null; then \
		echo "Dev server already running on PID $$(cat "$(PID_FILE)")"; \
		echo "URL: http://$(HOST):$(PORT)/"; \
		exit 0; \
	fi
	@nohup npm run dev -- --host $(HOST) --port $(PORT) > "$(LOG_FILE)" 2>&1 & echo $$! > "$(PID_FILE)"
	@sleep 1
	@if kill -0 $$(cat "$(PID_FILE)") 2>/dev/null; then \
		echo "Dev server started."; \
		echo "URL: http://$(HOST):$(PORT)/"; \
		echo "Logs: $(LOG_FILE)"; \
	else \
		echo "Failed to start dev server. Check $(LOG_FILE)"; \
		rm -f "$(PID_FILE)"; \
		exit 1; \
	fi

stop:
	@if [ ! -f "$(PID_FILE)" ]; then \
		echo "Dev server is not running (no PID file)."; \
		exit 0; \
	fi
	@if kill -0 $$(cat "$(PID_FILE)") 2>/dev/null; then \
		kill $$(cat "$(PID_FILE)"); \
		echo "Dev server stopped."; \
	else \
		echo "Process not found; cleaning stale PID file."; \
	fi
	@rm -f "$(PID_FILE)"

restart: stop start

status:
	@if [ -f "$(PID_FILE)" ] && kill -0 $$(cat "$(PID_FILE)") 2>/dev/null; then \
		echo "Running on PID $$(cat "$(PID_FILE)")"; \
		echo "URL: http://$(HOST):$(PORT)/"; \
	else \
		echo "Not running."; \
	fi
