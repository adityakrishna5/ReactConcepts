# Docker — Basic to Staff Engineer

> Every concept explained with real examples, commands, and production-level context.

---

## Table of Contents

**Lab Setup (Start Here)**
0. [Local Lab Setup — Install & Verify Everything](#0-local-lab-setup--install--verify-everything)

**Beginner**
1. [What is Docker & Why](#1-what-is-docker--why)
2. [Images vs Containers](#2-images-vs-containers)
3. [Essential Docker Commands](#3-essential-docker-commands)
4. [Writing Your First Dockerfile](#4-writing-your-first-dockerfile)
5. [Dockerfile Instructions Deep Dive](#5-dockerfile-instructions-deep-dive)
6. [Volumes & Bind Mounts](#6-volumes--bind-mounts)
7. [Networking — Bridge, Host, None, Custom](#7-networking--bridge-host-none-custom)
8. [Environment Variables & .env Files](#8-environment-variables--env-files)

**Intermediate**
9. [Docker Compose — Multi-Container Apps](#9-docker-compose--multi-container-apps)
10. [Multi-Stage Builds](#10-multi-stage-builds)
11. [Image Layers & Caching](#11-image-layers--caching)
12. [Container Registries — Push & Pull](#12-container-registries--push--pull)
13. [Health Checks](#13-health-checks)
14. [Resource Limits — CPU & Memory](#14-resource-limits--cpu--memory)
15. [Logging Drivers](#15-logging-drivers)

**Advanced**
16. [The Build Context & .dockerignore](#16-the-build-context--dockerignore)
17. [BuildKit & Advanced Build Features](#17-buildkit--advanced-build-features)
18. [Security — Non-Root, Rootless, Secrets, Scanning](#18-security--non-root-rootless-secrets-scanning)
19. [Distroless & Minimal Base Images](#19-distroless--minimal-base-images)
20. [Docker in CI/CD Pipelines](#20-docker-in-cicd-pipelines)
21. [Container Debugging & Troubleshooting](#21-container-debugging--troubleshooting)
22. [Docker Compose — Production Patterns](#22-docker-compose--production-patterns)

**Staff Engineer**
23. [Container Runtime Internals — namespaces, cgroups, OCI](#23-container-runtime-internals--namespaces-cgroups-oci)
24. [BuildKit Internals & Custom Frontends](#24-buildkit-internals--custom-frontends)
25. [Image Signing & Supply Chain Security](#25-image-signing--supply-chain-security)
26. [Rootless Docker & User Namespaces](#26-rootless-docker--user-namespaces)
27. [Docker + Kubernetes — Image Pipeline](#27-docker--kubernetes--image-pipeline)
28. [Performance Tuning & Layer Optimisation](#28-performance-tuning--layer-optimisation)
29. [Multi-Platform Images — linux/amd64 + linux/arm64](#29-multi-platform-images--linuxamd64--linuxarm64)
30. [PID 1 Problem & Graceful Shutdown](#30-pid-1-problem--graceful-shutdown)
31. [Docker in Docker, Socket Mount & Kaniko](#31-docker-in-docker-socket-mount--kaniko)
32. [Docker Daemon Configuration (daemon.json)](#32-docker-daemon-configuration-daemonjson)
33. [Docker Swarm — Native Orchestration](#33-docker-swarm--native-orchestration)
34. [Image Digests & Pinning](#34-image-digests--pinning)
35. [AppArmor & Seccomp Security Profiles](#35-apparmor--seccomp-security-profiles)
36. [Docker Compose Watch & Dev Workflow](#36-docker-compose-watch--dev-workflow)
37. [Docker Context — Managing Multiple Environments](#37-docker-context--managing-multiple-environments)
38. [Quick-Fire Q&A Cheatsheet](#38-quick-fire-qa-cheatsheet)

---

## 0. Local Lab Setup — Install & Verify Everything

### Install Docker

#### Windows
```powershell
# Option 1: Docker Desktop (recommended — includes BuildKit, Compose, Kubernetes)
# Download from: https://www.docker.com/products/docker-desktop/
# After install, enable WSL2 backend in Settings

# Option 2: via Chocolatey
choco install -y docker-desktop

# Verify
docker --version
docker compose version
docker buildx version
```

#### Mac
```bash
# Download Docker Desktop: https://www.docker.com/products/docker-desktop/
# Or via Homebrew:
brew install --cask docker

# Verify
docker --version
docker compose version
```

#### Linux (Ubuntu/Debian)
```bash
# Remove old versions
sudo apt-get remove docker docker-engine docker.io containerd runc

# Install via convenience script
curl -fsSL https://get.docker.com | sh

# Add your user to docker group (avoid sudo)
sudo usermod -aG docker $USER
newgrp docker

# Start and enable
sudo systemctl enable --now docker

# Verify
docker --version
docker run hello-world
```

### Verify everything works

```bash
# Basic smoke test
docker run hello-world

# Check system info
docker info
docker version

# Enable BuildKit globally (should be default in modern Docker)
export DOCKER_BUILDKIT=1          # Linux/Mac
$env:DOCKER_BUILDKIT=1            # Windows PowerShell

# Or set permanently in Docker daemon config
# Edit /etc/docker/daemon.json (Linux) or Docker Desktop Settings > Docker Engine:
{
  "features": { "buildkit": true }
}
```

### Install helper tools

```bash
# dive — inspect image layers visually
brew install dive                     # Mac
# Windows: choco install dive
# Linux: https://github.com/wagoodman/dive/releases

# hadolint — Dockerfile linter
brew install hadolint                 # Mac
choco install hadolint                # Windows

# trivy — image vulnerability scanner
brew install aquasecurity/trivy/trivy  # Mac
# Linux: https://github.com/aquasecurity/trivy/releases

# ctop — top-like interface for containers
brew install ctop                     # Mac
```

---

## 1. What is Docker & Why

Docker packages applications with all their dependencies into **containers** — lightweight, portable, isolated processes that run identically everywhere.

### The core problem it solves

```
Without Docker:
  "It works on my machine"
  Dev: Python 3.10, lib v2.1
  Staging: Python 3.8, lib v1.9
  Production: Python 3.11, lib v2.0
  → Different behaviour everywhere

With Docker:
  The container includes the exact Python version + exact library versions
  Runs identically on dev laptop, CI, staging, production
```

### VM vs Container

```
┌──────────────────────┐    ┌──────────────────────┐
│      VM              │    │    Container         │
│  ┌────────────────┐  │    │  ┌────────────────┐  │
│  │   App          │  │    │  │   App          │  │
│  │   Runtime      │  │    │  │   Runtime      │  │
│  │   OS (full)    │  │    │  └────────────────┘  │
│  └────────────────┘  │    │  ┌────────────────┐  │
│  Hypervisor          │    │  │   Container    │  │
│  Host OS             │    │  │   Runtime      │  │
│  Hardware            │    │  │   Host OS      │  │
└──────────────────────┘    │  │   Hardware     │  │
  GB of disk, minutes to    └──────────────────────┘
  start, full OS overhead     MB of disk, seconds to
                              start, shared OS kernel
```

### Key concepts

```
Image    = read-only blueprint (like a class)
Container = running instance of an image (like an object)
Registry  = storage for images (Docker Hub, ECR, GCR)
Dockerfile = instructions to build an image
Layer    = each Dockerfile instruction adds a layer (cached independently)
Volume   = persistent storage outside the container lifecycle
Network  = virtual network connecting containers
```

---

## 2. Images vs Containers

```
Image                           Container
──────────────────────          ──────────────────────
Read-only                       Read-write layer on top
Stored on disk                  Running in memory
Shared between containers       Each has its own state
Built from Dockerfile           Created from an image via docker run
Pushed/pulled from registry     Started, stopped, paused, removed
```

```bash
# Images
docker images                    # list local images
docker pull nginx:alpine         # download from registry
docker inspect nginx:alpine      # full metadata
docker history nginx:alpine      # show layers
docker rmi nginx:alpine          # remove image

# Containers
docker ps                        # running containers
docker ps -a                     # all containers (including stopped)
docker inspect <container-id>    # full container metadata
docker stats                     # live resource usage
docker rm <container-id>         # remove stopped container
docker rm -f <container-id>      # force-remove running container
```

---

## 3. Essential Docker Commands

### Run

```bash
# Basic run
docker run nginx:alpine

# Run in background (detached)
docker run -d nginx:alpine

# Run with name
docker run -d --name my-nginx nginx:alpine

# Run and remove when stopped
docker run --rm nginx:alpine echo "hello"

# Run interactively (shell)
docker run -it ubuntu:22.04 bash

# Run with port mapping (host:container)
docker run -d -p 8080:80 --name web nginx:alpine
# Visit http://localhost:8080

# Run with env var
docker run -d -e DATABASE_URL=postgres://localhost/mydb my-app:latest

# Run with volume
docker run -d -v my-volume:/data postgres:16

# Run with bind mount (local folder into container)
docker run -d -v $(pwd)/html:/usr/share/nginx/html nginx:alpine
# Windows:
docker run -d -v ${PWD}/html:/usr/share/nginx/html nginx:alpine

# Run with resource limits
docker run -d --memory=512m --cpus=0.5 nginx:alpine

# Run with network
docker run -d --network my-network nginx:alpine
```

### Exec & Inspect

```bash
# Open shell in running container
docker exec -it my-nginx sh
docker exec -it my-nginx bash          # if bash is available

# Run one-off command
docker exec my-nginx nginx -t          # test nginx config

# Copy files between host and container
docker cp my-nginx:/etc/nginx/nginx.conf ./nginx.conf   # container → host
docker cp ./nginx.conf my-nginx:/etc/nginx/nginx.conf   # host → container

# View logs
docker logs my-nginx
docker logs -f my-nginx                # follow (live tail)
docker logs --tail=50 my-nginx         # last 50 lines
docker logs --since=10m my-nginx       # last 10 minutes
```

### Lifecycle

```bash
docker start my-nginx
docker stop my-nginx                   # SIGTERM, waits 10s, then SIGKILL
docker stop -t 30 my-nginx             # give 30s to gracefully stop
docker restart my-nginx
docker pause my-nginx                  # freeze (cgroup freeze, not stopped)
docker unpause my-nginx
docker kill my-nginx                   # SIGKILL immediately
```

### Cleanup

```bash
docker rm my-nginx                     # remove stopped container
docker rmi nginx:alpine                # remove image

# Nuclear cleanup
docker system prune                    # remove all stopped containers + dangling images
docker system prune -a                 # also remove unused images
docker system prune --volumes          # also remove unused volumes
docker volume prune                    # remove unused volumes only

# Check disk usage
docker system df
docker system df -v                    # verbose (per image/container/volume)
```

---

## 4. Writing Your First Dockerfile

### Node.js app example

```
project/
  src/
    index.js
  package.json
  package-lock.json
  Dockerfile
  .dockerignore
```

```dockerfile
# Dockerfile
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy dependency files first (for layer caching)
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY src/ ./src/

# Expose the port the app listens on
EXPOSE 3000

# Run the application
CMD ["node", "src/index.js"]
```

```bash
# Build the image
docker build -t my-node-app:1.0.0 .

# Run it
docker run -d -p 3000:3000 --name my-app my-node-app:1.0.0

# Test it
curl http://localhost:3000

# View logs
docker logs my-app
```

### Python app example

```dockerfile
FROM python:3.12-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source
COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Go app example

```dockerfile
# Multi-stage: build stage
FROM golang:1.22-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o server .

# Final stage: tiny image
FROM scratch
COPY --from=builder /app/server /server
EXPOSE 8080
ENTRYPOINT ["/server"]
```

---

## 5. Dockerfile Instructions Deep Dive

### FROM

```dockerfile
FROM node:20-alpine           # specific version + variant (ALWAYS pin versions)
FROM node:20-alpine AS build  # named stage for multi-stage builds
FROM scratch                  # empty base (for statically compiled binaries)
```

### WORKDIR

```dockerfile
WORKDIR /app                  # creates dir if it doesn't exist, sets CWD for all
                              # subsequent RUN, COPY, ADD, CMD, ENTRYPOINT
```

### COPY vs ADD

```dockerfile
# COPY — preferred, simple and explicit
COPY package.json .           # copy file
COPY src/ ./src/              # copy directory
COPY package*.json ./         # glob

# ADD — has extra powers (avoid unless needed)
ADD archive.tar.gz /app/      # auto-extracts archives
ADD https://example.com/file / # downloads URLs (use curl/wget in RUN instead)
```

### RUN

```dockerfile
# Shell form (runs in /bin/sh -c)
RUN npm install

# Exec form (preferred — no shell, no variable expansion issues)
RUN ["npm", "install"]

# Chain commands to reduce layers
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        curl \
        git && \
    rm -rf /var/lib/apt/lists/*    # always clean apt cache in same RUN layer!

# Heredoc syntax (BuildKit, cleaner multi-line)
RUN <<EOF
  apt-get update
  apt-get install -y curl git
  rm -rf /var/lib/apt/lists/*
EOF
```

### CMD vs ENTRYPOINT

```dockerfile
# CMD — default command, can be overridden with docker run args
CMD ["node", "server.js"]
# docker run my-app                  → runs: node server.js
# docker run my-app bash             → runs: bash (overrides CMD)

# ENTRYPOINT — always runs, CMD becomes default args
ENTRYPOINT ["nginx"]
CMD ["-g", "daemon off;"]
# docker run my-nginx                → nginx -g "daemon off;"
# docker run my-nginx -t             → nginx -t  (tests config)

# Common pattern: ENTRYPOINT = executable, CMD = default args
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]
```

### ENV, ARG, LABEL

```dockerfile
# ENV — runtime AND build-time environment variable
ENV NODE_ENV=production \
    PORT=3000 \
    LOG_LEVEL=info

# ARG — build-time only (not available in running container)
ARG BUILD_VERSION
ARG GIT_COMMIT=unknown        # with default

# Use ARG in build
RUN echo "Building version: $BUILD_VERSION"

# Pass ARG at build time
# docker build --build-arg BUILD_VERSION=2.1.0 .

# LABEL — metadata
LABEL maintainer="team@company.com" \
      version="2.1.0" \
      description="Checkout API" \
      org.opencontainers.image.source="https://github.com/myorg/checkout"
```

### EXPOSE, USER, VOLUME, HEALTHCHECK

```dockerfile
# EXPOSE — documentation only, doesn't actually publish the port
EXPOSE 8080
EXPOSE 8080/tcp
EXPOSE 5353/udp

# USER — switch to non-root user (security!)
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

# VOLUME — declare mount points (creates anonymous volume if not mounted)
VOLUME ["/data", "/logs"]

# HEALTHCHECK — how Docker checks if container is healthy
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1
```

### STOPSIGNAL & SHELL

```dockerfile
# STOPSIGNAL — change signal sent on docker stop (default: SIGTERM)
STOPSIGNAL SIGQUIT    # for nginx

# SHELL — change the shell for subsequent RUN commands
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
RUN some_command | other_command    # now uses bash with pipefail
```

---

## 6. Volumes & Bind Mounts

```
Types of data storage in Docker:
  Bind mount  — host directory/file mounted into container
  Volume      — Docker-managed storage, isolated from host filesystem
  tmpfs       — in-memory only, not persisted to disk
```

### Named Volumes

```bash
# Create
docker volume create my-data

# List
docker volume ls

# Inspect
docker volume inspect my-data

# Use in run
docker run -d \
  -v my-data:/var/lib/postgresql/data \
  --name postgres \
  postgres:16

# Remove
docker volume rm my-data
docker volume prune              # remove all unused volumes
```

### Bind Mounts

```bash
# Mount current directory into container (great for development)
docker run -d \
  -v $(pwd):/app \               # Linux/Mac
  -p 3000:3000 \
  node:20-alpine \
  node server.js

# Windows PowerShell
docker run -d -v ${PWD}:/app -p 3000:3000 node:20-alpine node server.js

# Read-only bind mount
docker run -d \
  -v $(pwd)/nginx.conf:/etc/nginx/nginx.conf:ro \
  nginx:alpine
```

### tmpfs (in-memory, not persisted)

```bash
# Useful for sensitive data that shouldn't hit disk
docker run -d \
  --tmpfs /tmp:rw,size=100m \
  --tmpfs /run:rw,noexec,nosuid \
  my-app:latest
```

### Volume drivers (advanced)

```bash
# NFS volume — shared across multiple Docker hosts
docker volume create \
  --driver local \
  --opt type=nfs \
  --opt o=addr=192.168.1.100,rw \
  --opt device=:/nfs/shared \
  nfs-volume

# AWS EFS (via rexray/efs driver)
docker volume create \
  --driver rexray/efs \
  --opt size=20 \
  efs-volume
```

---

## 7. Networking — Bridge, Host, None, Custom

### Network types

```bash
# View networks
docker network ls
# NETWORK ID     NAME      DRIVER    SCOPE
# a1b2c3d4e5f6   bridge    bridge    local  ← default
# b2c3d4e5f6a1   host      host      local
# c3d4e5f6a1b2   none      null      local
```

### Bridge (default)

```bash
# Containers on the default bridge can reach each other by IP only (not name)
docker run -d --name app1 nginx:alpine
docker run -d --name app2 nginx:alpine

# app1 can reach app2 by IP but NOT by name "app2"
# This is why you should always use custom bridge networks!

# Custom bridge — containers resolve each other by NAME
docker network create my-app-network

docker run -d --name backend --network my-app-network nginx:alpine
docker run -d --name frontend --network my-app-network nginx:alpine

# frontend can now do: curl http://backend
```

### Host network

```bash
# Container shares host's network namespace — no port mapping needed
# Best performance, but loses network isolation
docker run -d --network host nginx:alpine
# nginx is on host's port 80 directly
```

### None

```bash
# No network — completely isolated
docker run -d --network none my-secure-app:latest
```

### Connect containers between networks

```bash
# One container on two networks
docker network create frontend-net
docker network create backend-net

docker run -d --name api --network backend-net my-api:latest
docker network connect frontend-net api    # api is now on both networks

# Disconnect
docker network disconnect frontend-net api
```

### DNS & service discovery in custom networks

```bash
docker network create app-net

docker run -d --name postgres --network app-net postgres:16
docker run -d --name redis --network app-net redis:alpine
docker run -d --name api --network app-net \
  -e DB_HOST=postgres \       # resolve by container name
  -e CACHE_HOST=redis \
  my-api:latest

# From the api container:
# ping postgres    ← works
# ping redis       ← works
# curl http://postgres:5432  ← works
```

---

## 8. Environment Variables & .env Files

### Passing environment variables

```bash
# Inline
docker run -d \
  -e NODE_ENV=production \
  -e DATABASE_URL=postgres://user:pass@db:5432/mydb \
  -e PORT=3000 \
  my-app:latest

# From a file
docker run -d --env-file .env my-app:latest

# From host environment
docker run -d -e DATABASE_URL my-app:latest   # passes $DATABASE_URL from host
```

### .env file format

```bash
# .env
NODE_ENV=production
DATABASE_URL=postgres://user:pass@localhost:5432/mydb
PORT=3000
SECRET_KEY=abc123
LOG_LEVEL=info

# .env.local  (override for local dev)
DATABASE_URL=postgres://user:pass@localhost:5432/dev_db
LOG_LEVEL=debug
```

### ENV in Dockerfile vs runtime

```dockerfile
# ENV in Dockerfile = baked into image (visible in docker inspect!)
ENV NODE_ENV=production

# Better: set at runtime via docker run -e or docker-compose env:
# This way secrets don't end up in the image
```

> ⚠️ **Never bake secrets into ENV in Dockerfile.** Use runtime `-e` flags, `--secret` (BuildKit), or a secrets manager.

---

## 9. Docker Compose — Multi-Container Apps

Docker Compose defines and runs multi-container applications from a single `compose.yaml` file.

### Full-stack app example

```yaml
# compose.yaml
services:

  # Frontend
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:8080
    depends_on:
      api:
        condition: service_healthy   # wait for api to be healthy
    networks:
      - frontend-net

  # Backend API
  api:
    build:
      context: ./api
      dockerfile: Dockerfile
      args:
        BUILD_VERSION: "2.1.0"
    ports:
      - "8080:8080"
    environment:
      NODE_ENV: production
      DATABASE_URL: postgres://user:secret@postgres:5432/mydb
      REDIS_URL: redis://redis:6379
    env_file:
      - .env.local               # overrides above for local dev
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 15s
    networks:
      - frontend-net
      - backend-net
    restart: unless-stopped

  # PostgreSQL
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: mydb
    volumes:
      - postgres-data:/var/lib/postgresql/data
      - ./db/init.sql:/docker-entrypoint-initdb.d/init.sql   # auto-runs on first start
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d mydb"]
      interval: 5s
      timeout: 3s
      retries: 5
    networks:
      - backend-net
    restart: unless-stopped

  # Redis
  redis:
    image: redis:7-alpine
    command: redis-server --requirepass mysecret --maxmemory 256mb --maxmemory-policy allkeys-lru
    volumes:
      - redis-data:/data
    networks:
      - backend-net
    restart: unless-stopped

  # Nginx reverse proxy
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
    depends_on:
      - frontend
      - api
    networks:
      - frontend-net
    restart: unless-stopped

volumes:
  postgres-data:
  redis-data:

networks:
  frontend-net:
  backend-net:
```

### Compose commands

```bash
# Start everything (build if needed)
docker compose up

# Start in background
docker compose up -d

# Build and start
docker compose up -d --build

# View logs
docker compose logs -f
docker compose logs -f api              # specific service

# Scale a service
docker compose up -d --scale api=3

# Run a one-off command
docker compose run --rm api node scripts/migrate.js

# Stop
docker compose down
docker compose down -v                  # also removes volumes

# Restart one service
docker compose restart api

# View running services
docker compose ps

# Execute in running service
docker compose exec api bash

# Pull latest images
docker compose pull

# See config (resolved, after variable expansion)
docker compose config
```

### Override files for different environments

```bash
# compose.yaml           — base config (shared)
# compose.override.yaml  — auto-merged for local dev (volumes, hot reload)
# compose.prod.yaml      — production overrides

# Development (default — merges compose.yaml + compose.override.yaml)
docker compose up

# Production
docker compose -f compose.yaml -f compose.prod.yaml up -d

# CI testing
docker compose -f compose.yaml -f compose.test.yaml up --abort-on-container-exit
```

```yaml
# compose.override.yaml — local dev overrides
services:
  api:
    build:
      target: development             # use dev stage of multi-stage Dockerfile
    volumes:
      - ./api/src:/app/src            # bind mount for hot reload
    environment:
      NODE_ENV: development
    command: npm run dev              # override to use nodemon/watch
  
  postgres:
    ports:
      - "5432:5432"                  # expose DB port for local tools (DBeaver etc)
```

---

## 10. Multi-Stage Builds

Multi-stage builds produce **small final images** by separating the build environment from the runtime environment.

### Node.js — dev dependencies stay out of final image

```dockerfile
# Stage 1: Install dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Stage 2: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3: Production runtime (only what's needed)
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy only production artifacts
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package.json .

USER appuser
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

```bash
# Build just the final image (default — last stage)
docker build -t my-app:prod .

# Build a specific stage (e.g., run tests in CI)
docker build --target builder -t my-app:build .

# Compare sizes
docker images my-app
# my-app  prod    125MB
# my-app  build   650MB  ← dev tools, test files
```

### Java Spring Boot

```dockerfile
# Stage 1: Build
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /app
COPY .mvn/ .mvn
COPY mvnw pom.xml ./
RUN ./mvnw dependency:go-offline -q     # pre-fetch dependencies
COPY src ./src
RUN ./mvnw package -DskipTests

# Stage 2: Extract layers for better Docker caching
FROM eclipse-temurin:21-jdk-alpine AS extractor
WORKDIR /app
ARG JAR_FILE=target/*.jar
COPY --from=builder /app/${JAR_FILE} app.jar
RUN java -Djarmode=layertools -jar app.jar extract

# Stage 3: Final runtime image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S spring && adduser -S spring -G spring
USER spring
COPY --from=extractor /app/dependencies/ ./
COPY --from=extractor /app/spring-boot-loader/ ./
COPY --from=extractor /app/snapshot-dependencies/ ./
COPY --from=extractor /app/application/ ./
EXPOSE 8080
ENTRYPOINT ["java", "org.springframework.boot.loader.JarLauncher"]
```

### Next.js with standalone output

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S nextjs && adduser -S nextjs -G nextjs

# next.config.js must have: output: 'standalone'
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
```

---

## 11. Image Layers & Caching

Understanding layers is critical for fast builds and small images.

### How layers work

```
Each instruction (FROM, RUN, COPY, ADD) creates a new layer.
Layers are cached by Docker and only rebuilt when they change.
Layers are stacked: each layer = diff from previous.

FROM node:20-alpine       → Layer 1 (220MB)  ← FROM always runs
WORKDIR /app              → Layer 2 (0B)
COPY package*.json ./     → Layer 3 (small)
RUN npm install           → Layer 4 (big)    ← only re-runs if Layer 3 changes
COPY . .                  → Layer 5          ← changes on every code change
RUN npm run build         → Layer 6          ← re-runs when Layer 5 changes
```

### Cache-friendly ordering (most important optimisation)

```dockerfile
# BAD — copies all code first, npm install re-runs on every code change
FROM node:20-alpine
WORKDIR /app
COPY . .                   # ← any file change invalidates cache here
RUN npm install            # ← always re-runs, even for 1 line code change!
RUN npm run build

# GOOD — copy dependencies first, code second
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./   # only changes when deps change
RUN npm install                           # cached unless package*.json changes
COPY . .                                  # code changes don't re-run npm install
RUN npm run build                         # only re-runs when code changes
```

### Check cache usage

```bash
docker build -t my-app . 2>&1 | grep -E "CACHED|RUN|COPY"
# Step 4/8 : RUN npm install
#  ---> Using cache         ← cached!
# Step 5/8 : COPY . .
#  ---> a1b2c3d4e5f6
# Step 6/8 : RUN npm run build
#  ---> Running in 7a8b9c0d1e2f  ← rebuilt
```

### Inspect layers

```bash
# Show each layer and its size
docker history my-app:latest

# Full detail
docker history --no-trunc my-app:latest

# Use dive for visual inspection
dive my-app:latest
```

### Squash layers (BuildKit)

```bash
# Export a flat image (no layer history, smaller but no caching)
docker build --squash -t my-app:flat .

# Or in Dockerfile — combine all RUN into one
RUN apt-get update && apt-get install -y curl wget git \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*
```

---

## 12. Container Registries — Push & Pull

### Docker Hub

```bash
# Login
docker login
docker login -u myusername

# Tag image for Docker Hub
docker tag my-app:latest myusername/my-app:2.1.0
docker tag my-app:latest myusername/my-app:latest

# Push
docker push myusername/my-app:2.1.0
docker push myusername/my-app:latest

# Pull
docker pull myusername/my-app:2.1.0
```

### AWS ECR

```bash
# Authenticate
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin \
  123456789.dkr.ecr.us-east-1.amazonaws.com

# Create repository
aws ecr create-repository --repository-name my-app --region us-east-1

# Tag and push
docker tag my-app:2.1.0 123456789.dkr.ecr.us-east-1.amazonaws.com/my-app:2.1.0
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/my-app:2.1.0

# Pull
docker pull 123456789.dkr.ecr.us-east-1.amazonaws.com/my-app:2.1.0
```

### GitHub Container Registry (GHCR)

```bash
# Login with personal access token (needs packages:write scope)
echo $CR_PAT | docker login ghcr.io -u USERNAME --password-stdin

# Tag
docker tag my-app:2.1.0 ghcr.io/myorg/my-app:2.1.0

# Push
docker push ghcr.io/myorg/my-app:2.1.0
```

### Run a private registry locally

```bash
# Start local registry (useful for local K8s testing with kind)
docker run -d \
  -p 5000:5000 \
  --name local-registry \
  --restart always \
  -v registry-data:/var/lib/registry \
  registry:2

# Tag and push to local registry
docker tag my-app:latest localhost:5000/my-app:latest
docker push localhost:5000/my-app:latest

# Pull
docker pull localhost:5000/my-app:latest

# Connect kind cluster to local registry
# (kind-config.yaml - add containerdConfigPatches)
containerdConfigPatches:
  - |-
    [plugins."io.containerd.grpc.v1.cri".registry.mirrors."localhost:5000"]
      endpoint = ["http://local-registry:5000"]
```

---

## 13. Health Checks

```dockerfile
# Dockerfile health check
HEALTHCHECK --interval=30s \
            --timeout=10s \
            --start-period=15s \
            --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

# For non-HTTP services:
HEALTHCHECK CMD pg_isready -U postgres || exit 1
HEALTHCHECK CMD redis-cli ping || exit 1
HEALTHCHECK CMD wget -q --spider http://localhost/ || exit 1
```

```bash
# Check health status
docker ps                   # shows healthy/unhealthy/starting in STATUS column
docker inspect --format='{{.State.Health.Status}}' my-container
docker inspect --format='{{json .State.Health}}' my-container | jq
```

```yaml
# Docker Compose health check
services:
  api:
    image: my-api:latest
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 30s       # grace period before health check starts

  postgres:
    image: postgres:16
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $$POSTGRES_USER -d $$POSTGRES_DB"]
      interval: 5s
      timeout: 3s
      retries: 5
```

---

## 14. Resource Limits — CPU & Memory

```bash
# Limit memory
docker run -d \
  --memory=512m \            # hard limit — OOMKilled if exceeded
  --memory-swap=512m \       # swap = 0 (--memory-swap == --memory means no swap)
  --memory-reservation=256m \ # soft limit (hint to Docker)
  nginx:alpine

# Limit CPU
docker run -d \
  --cpus=0.5 \               # 50% of one CPU core
  --cpu-shares=512 \         # relative weight (default 1024)
  nginx:alpine

# Limit both
docker run -d \
  --memory=1g \
  --cpus=1.0 \
  --name api \
  my-api:latest
```

```yaml
# Docker Compose resource limits
services:
  api:
    image: my-api:latest
    deploy:
      resources:
        limits:
          cpus: "0.5"
          memory: 512M
        reservations:
          cpus: "0.25"
          memory: 256M
```

```bash
# Check resource usage live
docker stats
docker stats --no-stream         # snapshot (one-time)
docker stats --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"

# ctop — nicer UI
ctop
```

---

## 15. Logging Drivers

```bash
# Default: json-file — logs written to /var/lib/docker/containers/<id>/<id>-json.log
docker run -d --name api --log-driver=json-file \
  --log-opt max-size=10m \
  --log-opt max-file=5 \
  my-api:latest

# syslog
docker run -d --log-driver=syslog \
  --log-opt syslog-address=udp://192.168.1.100:514 \
  my-api:latest

# AWS CloudWatch
docker run -d --log-driver=awslogs \
  --log-opt awslogs-region=us-east-1 \
  --log-opt awslogs-group=/myapp/api \
  --log-opt awslogs-stream=container-1 \
  my-api:latest

# Splunk
docker run -d --log-driver=splunk \
  --log-opt splunk-token=<token> \
  --log-opt splunk-url=https://splunk.company.com:8088 \
  my-api:latest
```

```json
// /etc/docker/daemon.json — set default log driver system-wide
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "5"
  }
}
```

> **Production pattern:** Use `json-file` locally. In production on K8s, use a log collector sidecar (Fluent Bit) that reads from the container's stdout/stderr (captured by containerd/docker to json-file) and ships to ELK, CloudWatch, Datadog, etc.

---

## 16. The Build Context & .dockerignore

The **build context** is everything sent to the Docker daemon when you run `docker build`. Smaller context = faster builds.

```bash
# The . in docker build -t app . means "entire current directory is the build context"
docker build -t app .
# CAUTION: if . contains node_modules (700MB), it ALL gets sent to the daemon

# Specify a different context
docker build -t app -f docker/Dockerfile.prod ./             # Dockerfile in subdir
docker build -t app https://github.com/myorg/myapp.git       # Git repo as context
```

### .dockerignore

```dockerignore
# .dockerignore — like .gitignore for Docker build context

# Dependencies (large, should be installed inside container)
node_modules/
vendor/
.venv/
__pycache__/

# Build outputs
dist/
build/
.next/
out/
target/

# Version control
.git/
.gitignore

# Development config
.env
.env.*
!.env.example       # exception — include the example

# IDE
.vscode/
.idea/
*.swp

# Docs
README.md
docs/

# Tests (don't include in production image)
**/__tests__/
**/*.test.js
**/*.spec.ts
coverage/

# Docker files (no need to include in image)
Dockerfile*
docker-compose*
.dockerignore

# OS files
.DS_Store
Thumbs.db
```

```bash
# Check what's being sent as build context
docker build --no-cache -t test . 2>&1 | head -5
# [+] Building 0.1s (0/1)
# => [internal] load build context
# => => transferring context: 1.25MB   ← this should be small!
```

---

## 17. BuildKit & Advanced Build Features

BuildKit is the modern Docker build engine (default since Docker 23). It's faster, more secure, and more capable.

### Enable BuildKit

```bash
# Inline (one-time)
DOCKER_BUILDKIT=1 docker build -t my-app .

# Permanent (Linux/Mac ~/.bashrc or ~/.zshrc)
export DOCKER_BUILDKIT=1

# Or use buildx (always uses BuildKit)
docker buildx build -t my-app .
```

### BuildKit secrets — don't bake secrets into layers

```dockerfile
# access secret at build time without it appearing in any layer
RUN --mount=type=secret,id=npmrc cat /run/secrets/npmrc | npm config set //registry.npmjs.org/:_authToken $(sed -n 's/.*_authToken=//p')

# Or more practically:
RUN --mount=type=secret,id=npmrc cp /run/secrets/npmrc ~/.npmrc && \
    npm ci && \
    rm ~/.npmrc
```

```bash
# Pass the secret at build time
docker buildx build \
  --secret id=npmrc,src=~/.npmrc \
  -t my-app .
```

### SSH mount — use host's SSH agent in build

```dockerfile
# Clone a private repo using host SSH key (key never touches the image)
RUN --mount=type=ssh git clone git@github.com:myorg/private-lib.git
```

```bash
docker buildx build --ssh default -t my-app .
```

### Cache mount — persist directories between builds

```dockerfile
# apt cache — never re-download packages
RUN --mount=type=cache,target=/var/cache/apt \
    --mount=type=cache,target=/var/lib/apt \
    apt-get update && apt-get install -y curl \
    && rm -rf /var/lib/apt/lists/*   # this only clears layer; cache mount persists

# npm cache
RUN --mount=type=cache,target=/root/.npm \
    npm ci

# pip cache
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt

# Go module cache
RUN --mount=type=cache,target=/go/pkg/mod \
    go mod download
```

### Bind mount at build time (no COPY needed)

```dockerfile
# Mount source code at build time — never written to image layer
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=package-lock.json,target=package-lock.json \
    npm ci
```

### BuildKit inline cache

```bash
# Export cache to registry (great for CI)
docker buildx build \
  --cache-to type=registry,ref=myregistry/my-app:cache,mode=max \
  --cache-from type=registry,ref=myregistry/my-app:cache \
  -t myregistry/my-app:latest \
  --push .
```

---

## 18. Security — Non-Root, Rootless, Secrets, Scanning

### Run as non-root user

```dockerfile
# Node.js — use the built-in node user
FROM node:20-alpine
WORKDIR /app
COPY --chown=node:node . .
RUN npm ci
USER node                          # switch to non-root
CMD ["node", "server.js"]

# Custom user (for images without a built-in user)
FROM python:3.12-slim
RUN groupadd -r appgroup && useradd -r -g appgroup appuser
WORKDIR /app
COPY --chown=appuser:appgroup . .
RUN pip install -r requirements.txt
USER appuser
CMD ["python", "app.py"]

# Alpine (uses adduser/addgroup)
FROM nginx:alpine
RUN addgroup -S webgroup && adduser -S webuser -G webgroup
USER webuser
```

### Read-only filesystem

```bash
docker run -d \
  --read-only \                    # root filesystem is read-only
  --tmpfs /tmp \                   # allow writes only to /tmp
  --tmpfs /var/run \               # and /var/run for PID files
  my-app:latest
```

### Drop capabilities

```bash
docker run -d \
  --cap-drop ALL \                 # drop ALL Linux capabilities
  --cap-add NET_BIND_SERVICE \     # only add back what's needed (bind ports < 1024)
  my-app:latest
```

### No new privileges

```bash
docker run -d \
  --security-opt no-new-privileges:true \  # prevent privilege escalation via setuid
  my-app:latest
```

### Scan for vulnerabilities

```bash
# Trivy (recommended — fast and comprehensive)
trivy image my-app:latest
trivy image --severity HIGH,CRITICAL my-app:latest
trivy image --format json my-app:latest > report.json

# Scan before pushing in CI
trivy image --exit-code 1 --severity CRITICAL my-app:latest
# exit code 1 = fail CI if CRITICAL CVEs found

# Docker Scout (built into Docker Desktop)
docker scout cves my-app:latest
docker scout recommendations my-app:latest

# Grype
grype my-app:latest
```

### Secrets at runtime (NOT in image)

```bash
# Docker secrets (Swarm mode)
echo "mysecretpassword" | docker secret create db_password -

docker service create \
  --secret db_password \           # mounted at /run/secrets/db_password
  my-app:latest

# In app code:
# password = open('/run/secrets/db_password').read().strip()
```

```bash
# Standalone containers — use environment variables from secrets manager
# AWS Secrets Manager pattern:
DB_PASSWORD=$(aws secretsmanager get-secret-value \
  --secret-id prod/myapp/db_password \
  --query SecretString --output text)

docker run -d -e DB_PASSWORD="$DB_PASSWORD" my-app:latest
```

---

## 19. Distroless & Minimal Base Images

Smaller base images = smaller attack surface + smaller image size.

### Base image comparison

| Base image | Size | Shell | Package manager | Use case |
|---|---|---|---|---|
| `ubuntu:22.04` | 77MB | bash | apt | General purpose |
| `debian:slim` | 74MB | bash | apt | General + smaller |
| `alpine:3.19` | 7MB | sh | apk | Smallest with shell |
| `gcr.io/distroless/base` | 20MB | ❌ | ❌ | Production (no shell) |
| `gcr.io/distroless/nodejs20` | 115MB | ❌ | ❌ | Node.js production |
| `scratch` | 0MB | ❌ | ❌ | Static binaries only |

### Distroless images

```dockerfile
# Node.js — distroless
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

FROM gcr.io/distroless/nodejs20-debian12
WORKDIR /app
COPY --from=builder /app .
EXPOSE 3000
CMD ["server.js"]             # distroless uses the node binary directly

# Python — distroless
FROM python:3.12-slim AS builder
COPY requirements.txt .
RUN pip install --user -r requirements.txt

FROM gcr.io/distroless/python3-debian12
COPY --from=builder /root/.local /root/.local
COPY . /app
WORKDIR /app
CMD ["app.py"]

# Go — scratch (best: static binary, empty image)
FROM golang:1.22-alpine AS builder
WORKDIR /app
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o server .

FROM scratch
COPY --from=builder /app/server /server
COPY --from=builder /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/  # for HTTPS
EXPOSE 8080
ENTRYPOINT ["/server"]
```

> **Debugging distroless:** Use `kubectl debug` (K8s) or `docker debug` (Docker Desktop paid) to inject a sidecar. Or temporarily use an `-debug` variant: `gcr.io/distroless/nodejs20-debian12:debug` (includes busybox shell).

---

## 20. Docker in CI/CD Pipelines

### GitHub Actions — build, scan, push

```yaml
# .github/workflows/docker.yml
name: Build and Push

on:
  push:
    branches: [main]
    tags: ["v*"]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write

    steps:
      - uses: actions/checkout@v4

      # Set up BuildKit (docker/setup-buildx-action)
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      # Extract metadata (tags, labels)
      - name: Extract Docker metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=semver,pattern={{version}}
            type=semver,pattern={{major}}.{{minor}}
            type=sha,prefix=sha-
            type=raw,value=latest,enable=${{ github.ref == 'refs/heads/main' }}

      # Login to registry
      - name: Log in to GHCR
        if: github.event_name != 'pull_request'
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      # Build with cache
      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: .
          push: ${{ github.event_name != 'pull_request' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha                    # GitHub Actions cache
          cache-to: type=gha,mode=max
          platforms: linux/amd64,linux/arm64      # multi-platform

      # Scan for vulnerabilities
      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:sha-${{ github.sha }}
          format: sarif
          output: trivy-results.sarif

      - name: Upload Trivy results to GitHub Security tab
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: trivy-results.sarif
```

### GitLab CI

```yaml
# .gitlab-ci.yml
stages:
  - build
  - scan
  - push

variables:
  DOCKER_BUILDKIT: "1"
  IMAGE: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA

build:
  stage: build
  image: docker:24
  services:
    - docker:24-dind
  script:
    - docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY
    - docker buildx create --use
    - docker buildx build
        --cache-from type=registry,ref=$CI_REGISTRY_IMAGE:cache
        --cache-to type=registry,ref=$CI_REGISTRY_IMAGE:cache,mode=max
        --push
        -t $IMAGE
        .

scan:
  stage: scan
  image: aquasec/trivy:latest
  script:
    - trivy image --exit-code 1 --severity CRITICAL $IMAGE

push-latest:
  stage: push
  image: docker:24
  only:
    - main
  script:
    - docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY
    - docker pull $IMAGE
    - docker tag $IMAGE $CI_REGISTRY_IMAGE:latest
    - docker push $CI_REGISTRY_IMAGE:latest
```

---

## 21. Container Debugging & Troubleshooting

### CrashLoopBackOff / container exits immediately

```bash
# Check exit code
docker inspect my-container --format='{{.State.ExitCode}}'
# 0 = clean exit, 1 = app error, 137 = OOMKilled (128+9), 139 = segfault (128+11)

# View logs of crashed container
docker logs my-container
docker logs --tail=50 my-container

# Run interactively to debug
docker run -it --entrypoint sh my-app:latest   # override entrypoint
docker run -it --entrypoint bash my-app:latest
```

### Container running but behaving wrong

```bash
# Execute shell in running container
docker exec -it my-container sh

# Check processes inside container
docker exec my-container ps aux

# Check env vars
docker exec my-container env

# Check open network connections
docker exec my-container netstat -tulpn
docker exec my-container ss -tulpn

# Check mounted files/volumes
docker exec my-container ls -la /app
docker exec my-container cat /app/config.yaml

# Check filesystem usage
docker exec my-container df -h
```

### Network issues

```bash
# Inspect container's network
docker inspect my-container --format='{{json .NetworkSettings}}' | jq

# Test connectivity from container
docker exec my-container ping postgres
docker exec my-container curl -v http://api-service:8080/health
docker exec my-container nslookup postgres

# Temporary debug container on the same network
docker run -it --rm \
  --network my-app-network \
  nicolaka/netshoot \
  bash
# Then: curl http://api:8080, dig postgres, tcpdump -i eth0

# Check iptables / port forwarding
docker port my-container                # show port mappings
```

### Out of memory

```bash
# Check if container was OOMKilled
docker inspect my-container --format='{{.State.OOMKilled}}'
# true = yes, container was killed for using too much memory

# Increase memory limit
docker update --memory 1g my-container

# Find memory-hungry containers
docker stats --no-stream --format "table {{.Name}}\t{{.MemUsage}}\t{{.MemPerc}}"
```

### Image issues

```bash
# Container image not found
docker pull my-registry/my-app:2.1.0   # manually pull and see error
docker login my-registry.company.com   # check authentication

# Wrong architecture (ARM vs AMD64)
docker inspect my-app:latest | grep -i architecture
# Build for right platform: docker buildx build --platform linux/amd64 .
```

---

## 22. Docker Compose — Production Patterns

### Profiles — selectively start services

```yaml
services:
  api:
    image: my-api:latest

  postgres:
    image: postgres:16
    profiles: [db]             # only starts with: docker compose --profile db up

  redis:
    image: redis:alpine
    profiles: [cache]

  mailhog:
    image: mailhog/mailhog     # email testing tool
    profiles: [dev]            # only in dev

  adminer:
    image: adminer             # DB GUI
    profiles: [dev, db]
```

```bash
docker compose up                               # only api
docker compose --profile db up                 # api + postgres
docker compose --profile db --profile cache up # api + postgres + redis
docker compose --profile dev up                # api + mailhog
```

### Extend / inherit services

```yaml
# compose.base.yaml
x-common-env: &common-env          # YAML anchor
  NODE_ENV: production
  LOG_LEVEL: info
  NEW_RELIC_LICENSE_KEY: ${NEW_RELIC_KEY}

services:
  api:
    environment:
      <<: *common-env               # merge common env
      PORT: 8080

  worker:
    environment:
      <<: *common-env               # same common env
      PORT: 8081
```

### Secrets in Compose

```yaml
services:
  api:
    secrets:
      - db_password
      - api_key

secrets:
  db_password:
    file: ./secrets/db_password.txt    # local file (dev)
  api_key:
    external: true                     # from Docker Swarm secrets (prod)
```

### Depends on with health condition

```yaml
services:
  api:
    depends_on:
      postgres:
        condition: service_healthy    # wait for postgres to be healthy
      redis:
        condition: service_healthy
      migrations:
        condition: service_completed_successfully   # wait for Job to finish

  migrations:
    image: my-api:latest
    command: ["npm", "run", "db:migrate"]
    depends_on:
      postgres:
        condition: service_healthy
    restart: "no"                     # don't restart — it's a one-shot job
```

---

## 23. Container Runtime Internals — namespaces, cgroups, OCI

Understanding what Docker actually does under the hood.

### What Docker does when you run a container

```
docker run nginx

 1. Docker CLI sends request to Docker daemon (dockerd) via Unix socket
 2. dockerd talks to containerd (higher-level runtime)
 3. containerd uses runc (OCI runtime) to actually create the container
 4. runc calls the kernel:

    a. Creates namespaces (isolation):
       - pid namespace      → container has its own process tree (PID 1 = your app)
       - net namespace      → container has its own network interfaces
       - mnt namespace      → container has its own filesystem view
       - uts namespace      → container has its own hostname
       - ipc namespace      → container has its own IPC resources
       - user namespace     → container has its own UID/GID mapping (rootless)

    b. Creates cgroups (resource limits):
       - memory cgroup     → enforces --memory limit (OOMKiller)
       - cpu cgroup        → enforces --cpus limit (throttling)
       - blkio cgroup      → I/O limits
       - pids cgroup       → max number of processes

    c. Sets up overlay filesystem (image layers):
       - Lower layers = read-only image layers
       - Upper layer = read-write container layer
       - Presented as single unified filesystem to process

    d. Runs your process (PID 1 in the container)
```

### OCI — Open Container Initiative

```
OCI standards (vendor-neutral):
  Image Spec   → how images are structured and stored (layers, manifests, config)
  Runtime Spec → how runtimes (runc, crun) create and run containers
  Distribution Spec → how registries serve images (HTTP API)

Runtimes:
  runc   — standard, reference implementation (used by Docker, containerd)
  crun   — faster, written in C (used by Podman)
  kata   — VMs as containers (hardware isolation for multi-tenant)
  gVisor — sandboxed kernel syscalls (Google Cloud Run uses this)

Container image format = OCI image = tarball of layers + JSON config + manifest
```

### Namespaces deep dive

```bash
# See namespaces of a running container
docker run -d --name demo nginx:alpine
PID=$(docker inspect demo --format='{{.State.Pid}}')
ls -la /proc/$PID/ns/

# lrwxrwxrwx net -> net:[4026532345]  ← different from host (4026531992)
# lrwxrwxrwx pid -> pid:[4026532348]
# lrwxrwxrwx mnt -> mnt:[4026532346]

# Host network mode — shares host's net namespace
docker run -d --network host nginx:alpine
PID=$(docker inspect <id> --format='{{.State.Pid}}')
# ls /proc/$PID/ns/net → same inode as host's net namespace
```

### cgroups deep dive

```bash
# Container cgroups are at:
# /sys/fs/cgroup/memory/docker/<container-id>/
# /sys/fs/cgroup/cpu/docker/<container-id>/

docker run -d --memory=256m --name limited nginx:alpine
CID=$(docker inspect limited --format='{{.Id}}')

# Check memory limit
cat /sys/fs/cgroup/memory/docker/$CID/memory.limit_in_bytes
# 268435456  (= 256MB)
```

### OverlayFS — image layers

```bash
# Inspect overlay mount of a container
docker run -d --name test nginx:alpine
docker inspect test --format='{{json .GraphDriver}}' | jq

# Shows:
# {
#   "Name": "overlay2",
#   "Data": {
#     "LowerDir": "/var/lib/docker/overlay2/abc.../diff:...",  ← image layers (R/O)
#     "MergedDir": "/var/lib/docker/overlay2/xyz.../merged",  ← unified view
#     "UpperDir": "/var/lib/docker/overlay2/xyz.../diff",     ← container writes
#     "WorkDir": "/var/lib/docker/overlay2/xyz.../work"
#   }
# }
```

---

## 24. BuildKit Internals & Custom Frontends

### How BuildKit processes a Dockerfile

```
Dockerfile text
     ↓
Frontend (dockerfile2llb) parses Dockerfile
     ↓
LLB (Low-Level Build graph) — DAG of operations
     ↓
BuildKit solver executes DAG (parallel where possible!)
     ↓
Snapshots (content-addressable storage)
     ↓
Final image
```

### Parallelism in BuildKit

```dockerfile
# These two stages run IN PARALLEL (BuildKit detects no dependency)
FROM node:20-alpine AS frontend-builder
RUN npm ci && npm run build

FROM node:20-alpine AS backend-builder
RUN npm ci && npm run build

# This stage depends on both — runs after both complete
FROM node:20-alpine AS final
COPY --from=frontend-builder /app/dist ./public
COPY --from=backend-builder /app/dist ./server
```

### Custom frontends (not just Dockerfile!)

```dockerfile
# Use a different frontend with: # syntax=...
# syntax=docker/dockerfile:1.7
FROM ubuntu:22.04
...

# HereDocs frontend
# syntax=docker/dockerfile:1.7-labs
RUN <<EOF
  apt-get update
  apt-get install -y curl
EOF

# You can write your own frontend that parses ANY input format
# and emits LLB — e.g., a frontend that reads a Pulumi config
```

### BuildKit export formats

```bash
# Export as Docker image (default)
docker buildx build -t my-app --output type=docker .

# Export as OCI tar
docker buildx build --output type=oci,dest=./my-app.tar .

# Export as plain files (no image, just the filesystem)
docker buildx build --output type=local,dest=./output .

# Push to registry
docker buildx build --output type=registry --push -t myregistry/my-app:latest .
```

---

## 25. Image Signing & Supply Chain Security

### Sign images with cosign (Sigstore)

```bash
# Install cosign
brew install cosign                 # Mac
choco install cosign                # Windows

# Generate a key pair
cosign generate-key-pair

# Sign an image (after pushing to registry)
cosign sign --key cosign.key myregistry/my-app:2.1.0

# Verify signature
cosign verify --key cosign.pub myregistry/my-app:2.1.0

# Keyless signing (uses OIDC — great for CI)
# In GitHub Actions:
cosign sign --yes ghcr.io/${{ github.repository }}:${{ github.sha }}
```

### Attestations — SBOM and provenance

```bash
# Generate SBOM (Software Bill of Materials)
syft myregistry/my-app:2.1.0 -o spdx-json > sbom.json

# Attach SBOM as attestation
cosign attest --predicate sbom.json --type spdx myregistry/my-app:2.1.0

# Generate build provenance with GitHub Actions
# Use: slsa-framework/slsa-github-generator

# Verify all attestations
cosign verify-attestation --type spdx myregistry/my-app:2.1.0
```

### Content trust in Docker

```bash
# Enable Docker Content Trust — only run signed images
export DOCKER_CONTENT_TRUST=1

# Sign when pushing
docker push myregistry/my-app:2.1.0   # prompts for signing key

# Only pull signed images
docker pull myregistry/my-app:2.1.0   # fails if not signed
```

---

## 26. Rootless Docker & User Namespaces

### Rootless Docker

Run the entire Docker daemon without root privileges. Containers can't escalate to root on the host even if they escape.

```bash
# Install rootless Docker (Linux)
dockerd-rootless-setuptool.sh install

# Start
systemctl --user start docker

# Use
export DOCKER_HOST=unix:///run/user/1000/docker.sock
docker run hello-world

# Check
docker info | grep -i rootless
```

### User namespace remapping

```json
// /etc/docker/daemon.json
{
  "userns-remap": "default"
}
```

```bash
# With userns-remap:
# UID 0 (root) inside container = UID 165536 on the host
# Even if a container process escapes, it runs as an unprivileged host user
```

### Podman — rootless alternative to Docker

```bash
# Podman is daemon-less, rootless by default
brew install podman         # Mac
# Linux: sudo apt install podman

# Same commands as Docker!
podman run -d nginx:alpine
podman build -t my-app .
podman push my-app:latest

# Docker Compose compatible
podman compose up

# Drop-in alias
alias docker=podman
```

---

## 27. Docker + Kubernetes — Image Pipeline

### Image tagging strategy

```
Pattern:
  <registry>/<org>/<service>:<version>-<platform>

Examples:
  ghcr.io/myorg/checkout-api:2.1.0               # semver
  ghcr.io/myorg/checkout-api:sha-abc1234         # git SHA (immutable)
  ghcr.io/myorg/checkout-api:main-20260303       # branch + date

Rules:
  ✅ Never use :latest in Kubernetes manifests
  ✅ Use immutable tags (git SHA or semver)
  ✅ imagePullPolicy: IfNotPresent for immutable tags
  ✅ imagePullPolicy: Always only for mutable tags (:latest, :main)
```

### CI/CD pipeline: code change → running in K8s

```
1. Developer pushes to main
2. GitHub Actions triggers:
   a. Run tests
   b. docker buildx build --push -t ghcr.io/myorg/api:sha-${SHA} .
   c. trivy image --exit-code 1 --severity CRITICAL ghcr.io/myorg/api:sha-${SHA}
   d. cosign sign ghcr.io/myorg/api:sha-${SHA}
3. Update Kubernetes manifest:
   - kustomize edit set image api=ghcr.io/myorg/api:sha-${SHA}
   - git commit -m "deploy: api sha-${SHA}" && git push
4. ArgoCD detects Git change → syncs → kubectl set image on Deployment
5. K8s performs rolling update with readiness probe gating
```

```yaml
# GitHub Actions: full image pipeline
- name: Build, scan, sign and push
  env:
    SHA: ${{ github.sha }}
  run: |
    # Build
    docker buildx build \
      --platform linux/amd64,linux/arm64 \
      --cache-from type=registry,ref=ghcr.io/${{ github.repository }}:cache \
      --cache-to type=registry,ref=ghcr.io/${{ github.repository }}:cache,mode=max \
      --push \
      -t ghcr.io/${{ github.repository }}:sha-${SHA::8} \
      .

    # Scan
    trivy image --exit-code 1 --severity CRITICAL \
      ghcr.io/${{ github.repository }}:sha-${SHA::8}

    # Sign
    cosign sign --yes ghcr.io/${{ github.repository }}:sha-${SHA::8}

    # Update K8s manifest
    cd k8s
    kustomize edit set image api=ghcr.io/${{ github.repository }}:sha-${SHA::8}
    git config --global user.email "ci@company.com"
    git add kustomization.yaml
    git commit -m "deploy: sha-${SHA::8}"
    git push
```

---

## 28. Performance Tuning & Layer Optimisation

### Measure and benchmark

```bash
# Build time breakdown
BUILDKIT_PROGRESS=plain docker buildx build -t my-app . 2>&1 | \
  grep -E "^\[|^#[0-9]" | head -50

# Image size
docker images my-app --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"

# Dive — see per-layer size and what changed
dive my-app:latest

# Slim — automatically remove unused files from image
docker-slim build my-app:latest
# Often reduces image by 30x
```

### Optimisation checklist

```dockerfile
# 1. Use specific slim/alpine base images
FROM node:20-alpine          # not FROM node:20 (full = 1GB+)

# 2. Combine RUN commands to reduce layers
RUN apt-get update && apt-get install -y curl git \
    && rm -rf /var/lib/apt/lists/*

# 3. Use --mount=type=cache for package managers
RUN --mount=type=cache,target=/root/.npm npm ci

# 4. Use multi-stage builds (dev deps don't appear in final image)
# (see section 10)

# 5. .dockerignore to reduce build context
# (see section 16)

# 6. Sort apt/apk installs alphabetically (human readability + cache)
RUN apk add --no-cache \
    curl \
    git \
    openssl

# 7. Use COPY --link (BuildKit 1.4+) — truly parallel, independent layers
COPY --link package.json package-lock.json ./
COPY --link --chown=node:node src/ ./src/

# 8. Pin dependency versions in package.json (reproducible builds)
# package.json: "express": "4.18.2"  not "express": "^4"

# 9. Use npm ci not npm install (uses lockfile, faster, deterministic)
RUN npm ci --only=production

# 10. Remove unnecessary files
RUN pip install -r requirements.txt \
    && find /usr/local/lib -name "*.pyc" -delete \
    && find /usr/local/lib -name "__pycache__" -type d -exec rm -rf {} +
```

---

## 29. Multi-Platform Images — linux/amd64 + linux/arm64

Build one image that runs on Intel/AMD servers AND Apple Silicon (M-series) AND ARM-based servers (AWS Graviton).

### Setup buildx with multi-platform support

```bash
# Create a builder with multi-platform support
docker buildx create --name multiplatform --driver docker-container --use
docker buildx inspect --bootstrap

# Verify platforms available
docker buildx ls
# multiplatform    docker-container    running   linux/amd64, linux/arm64, linux/arm/v7
```

### Build and push multi-platform image

```bash
# Build for multiple platforms and push (must push, can't load multi-platform locally)
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  --push \
  -t myregistry/my-app:2.1.0 \
  .

# The registry stores a manifest list:
# myregistry/my-app:2.1.0 → {
#   manifests: [
#     { platform: linux/amd64, digest: sha256:abc... },
#     { platform: linux/arm64, digest: sha256:def... }
#   ]
# }
# Docker automatically pulls the right one per host architecture
```

### Platform-specific Dockerfile instructions

```dockerfile
# ARG TARGETPLATFORM, TARGETOS, TARGETARCH are set by BuildKit automatically
FROM --platform=$BUILDPLATFORM golang:1.22 AS builder
ARG TARGETOS TARGETARCH
WORKDIR /app
COPY . .
RUN GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o server .

FROM --platform=$TARGETPLATFORM alpine:3.19
COPY --from=builder /app/server /server
ENTRYPOINT ["/server"]
```

```bash
# Inspect a multi-platform manifest
docker manifest inspect myregistry/my-app:2.1.0

# Build for specific platform locally (loads into Docker)
docker buildx build --platform linux/arm64 --load -t my-app:arm64 .
```

---

## 30. PID 1 Problem & Graceful Shutdown

One of the most overlooked production issues in Docker.

### The PID 1 problem

```
In normal Linux: PID 1 = systemd/init, which:
  1. Forwards signals to all child processes
  2. Reaps zombie processes (wait() for dead children)

In Docker: PID 1 = YOUR APP (node, python, java, ...)
  Problem 1: docker stop sends SIGTERM to PID 1 only.
             If PID 1 is a shell script, it may NOT forward SIGTERM to your app.
  Problem 2: If your app forks subprocesses and they die, PID 1 must reap them.
             Most apps don't do this → zombie process accumulation.
```

### Shell form vs exec form — signal forwarding

```dockerfile
# SHELL FORM — BAD for signal handling
CMD node server.js
# Docker sees:  /bin/sh -c "node server.js"
# PID 1 = /bin/sh
# node is a CHILD of sh
# docker stop → SIGTERM → sh → sh silently ignores it → app never gets SIGTERM
# Result: 10s timeout, then SIGKILL — no graceful shutdown

# EXEC FORM — GOOD
CMD ["node", "server.js"]
# PID 1 = node directly
# docker stop → SIGTERM → node receives it → can graceful shutdown
```

```bash
# Verify PID 1 in your container
docker exec my-container ps aux
# PID 1 should be your app, not sh/bash
```

### Fix with tini (light init process)

```dockerfile
# Install tini — forwards signals + reaps zombie processes
FROM node:20-alpine
RUN apk add --no-cache tini
ENTRYPOINT ["/sbin/tini", "--"]   # tini is PID 1, your app is PID 2
CMD ["node", "server.js"]         # tini forwards SIGTERM to node correctly
```

```bash
# Or use --init flag (Docker injects tini automatically)
docker run --init my-app:latest

# Compose
services:
  api:
    init: true
```

### dumb-init alternative

```dockerfile
FROM python:3.12-slim
RUN pip install dumb-init
ENTRYPOINT ["dumb-init", "--"]
CMD ["python", "app.py"]
```

### Graceful shutdown in your app

```javascript
// Node.js
const server = app.listen(3000);
process.on('SIGTERM', () => {
  console.log('SIGTERM received — shutting down gracefully');
  server.close(() => {
    // close DB connections, flush queues
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000); // force exit after 10s
});
```

```python
# Python
import signal, sys
def handle_sigterm(signum, frame):
    print("SIGTERM received, shutting down")
    # cleanup here
    sys.exit(0)
signal.signal(signal.SIGTERM, handle_sigterm)
```

### Entrypoint wrapper scripts — use exec

```bash
#!/bin/sh
# docker-entrypoint.sh
set -e

# Startup logic (migrations, config generation, etc.)
echo "Running DB migrations..."
python manage.py migrate

# exec replaces the shell with the app process
# This makes the app PID 1 (not the shell) — signals work correctly!
exec "$@"    # expands to CMD args
```

```dockerfile
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["python", "app.py"]
```

```bash
# Give container more time to shut down (default 10s)
docker stop --time=30 my-container

# In Compose:
services:
  api:
    stop_grace_period: 30s
    stop_signal: SIGTERM
```

---

## 31. Docker in Docker, Socket Mount & Kaniko

Building Docker images inside CI containers — three approaches.

### Comparison

```
Approach 1: Docker-in-Docker (DinD)
  - Run a privileged container that starts its own Docker daemon
  - True isolation from host
  - ⚠️ Requires --privileged (full host access — security risk)
  - ⚠️ Slow: overlay2 inside overlay2
  - ✅ Commonly used in GitLab CI

Approach 2: Docker Socket Mount (DooD)
  - Mount /var/run/docker.sock into the CI container
  - CI container talks to the HOST Docker daemon directly
  - ✅ Fast — uses host daemon and layer cache
  - ⚠️ Security risk: socket access = root on host
  - ⚠️ Containers created become siblings on host, not children of CI job

Approach 3: Kaniko / Buildah (recommended for K8s)
  - Build images without Docker daemon, no privileged flags
  - ✅ Safe in K8s, works as unprivileged pod
  - ✅ Supports BuildKit-compatible layer caching
  - Slight learning curve vs plain Dockerfile
```

### DinD (GitLab CI)

```yaml
# .gitlab-ci.yml
build:
  image: docker:24
  services:
    - docker:24-dind                    # DinD sidecar
  variables:
    DOCKER_HOST: tcp://docker:2375      # point to DinD
    DOCKER_TLS_CERTDIR: ""              # disable TLS for simplicity
    DOCKER_BUILDKIT: "1"
  script:
    - docker build -t my-app:$CI_COMMIT_SHA .
    - docker push my-app:$CI_COMMIT_SHA
```

### Docker socket mount (Jenkins)

```groovy
// Jenkinsfile
pipeline {
  agent {
    docker {
      image 'docker:24'
      args '-v /var/run/docker.sock:/var/run/docker.sock'
    }
  }
  stages {
    stage('Build') {
      steps { sh 'docker build -t my-app:${GIT_COMMIT} .' }
    }
  }
}
```

### Kaniko — safe builds in Kubernetes

```yaml
# K8s Job: build with Kaniko (no privileged, no Docker daemon)
apiVersion: batch/v1
kind: Job
metadata:
  name: kaniko-build
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: kaniko
          image: gcr.io/kaniko-project/executor:latest
          args:
            - --context=git://github.com/myorg/myapp.git
            - --dockerfile=Dockerfile
            - --destination=ghcr.io/myorg/myapp:latest
            - --cache=true
            - --cache-repo=ghcr.io/myorg/myapp-cache
          volumeMounts:
            - name: registry-creds
              mountPath: /kaniko/.docker
      volumes:
        - name: registry-creds
          secret:
            secretName: registry-credentials     # docker config.json
            items:
              - key: .dockerconfigjson
                path: config.json
```

```bash
# Kaniko locally (test without K8s)
docker run -v $(pwd):/workspace \
  -v ~/.docker:/kaniko/.docker:ro \
  gcr.io/kaniko-project/executor:latest \
  --context=dir:///workspace \
  --dockerfile=/workspace/Dockerfile \
  --destination=myregistry/myapp:latest \
  --no-push                              # build without pushing
```

### Buildah — daemonless builds on Linux

```bash
# Build and push without Docker or daemon
buildah bud -t my-app:latest .
buildah push my-app:latest docker://myregistry/my-app:latest

# Works rootless and in Tekton pipelines
```

---

## 32. Docker Daemon Configuration (daemon.json)

Global configuration file for the Docker daemon.

```
Location:
  Linux:           /etc/docker/daemon.json
  Docker Desktop:  Settings → Docker Engine (UI editor)
  Windows:         C:\ProgramData\docker\config\daemon.json
```

### Full annotated daemon.json

```json
{
  "storage-driver": "overlay2",
  "storage-opts": ["overlay2.override_kernel_check=true"],

  "data-root": "/var/lib/docker",

  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "5",
    "compress": "true"
  },

  "registry-mirrors": [
    "https://mirror.company.internal"
  ],

  "insecure-registries": [
    "localhost:5000",
    "192.168.1.100:5000"
  ],

  "default-ulimits": {
    "nofile": { "Name": "nofile", "Hard": 65536, "Soft": 65536 }
  },

  "features": { "buildkit": true },

  "userns-remap": "default",

  "runtimes": {
    "runsc": { "path": "/usr/local/bin/runsc" }
  },

  "ipv6": true,
  "fixed-cidr-v6": "fd00::/80",

  "dns": ["8.8.8.8", "8.8.4.4"],
  "dns-search": ["company.internal"],

  "max-concurrent-downloads": 10,
  "max-concurrent-uploads": 5,

  "icc": false
}
```

```bash
# Validate JSON
python3 -m json.tool /etc/docker/daemon.json

# Reload daemon (Linux — without restarting containers)
sudo systemctl reload docker

# Full restart (disrupts running containers!)
sudo systemctl restart docker

# Check effective settings
docker info | grep -A5 "Storage Driver"
docker info | grep -A5 "Logging Driver"
```

### Storage drivers comparison

| Driver | Performance | Notes |
|---|---|---|
| `overlay2` | Best | Default. Always use this on modern Linux. |
| `fuse-overlayfs` | Good | Rootless mode fallback. |
| `btrfs` | Good | Needs btrfs filesystem. |
| `zfs` | Good | Needs ZFS filesystem. |
| `devicemapper` | Slow | Legacy, avoid. |
| `vfs` | Terrible | No copy-on-write. Dev/testing only. |

---

## 33. Docker Swarm — Native Orchestration

Docker's built-in clustering and orchestration. Simpler than K8s, good for small-to-medium deployments.

### Core concepts

```
Node      = Docker host in the swarm (manager or worker)
Manager   = controls swarm, schedules services, stores state via Raft consensus
Worker    = executes tasks; no scheduling decisions
Service   = desired-state declaration ("run 3 replicas of nginx")
Task      = a single container instance running as part of a service
Stack     = group of services from a Compose file (docker stack deploy)
Overlay   = multi-host virtual network
Secret    = encrypted sensitive data stored in Raft, mounted at /run/secrets/
Config    = non-sensitive config data (like ConfigMap in Kubernetes)
```

### Bootstrap a swarm cluster

```bash
# Init on first manager
docker swarm init --advertise-addr 192.168.1.100

# Join tokens
docker swarm join-token worker    # for workers
docker swarm join-token manager   # for additional managers

# On a worker:
docker swarm join --token SWMTKN-1-... 192.168.1.100:2377

# View nodes
docker node ls

# Promote worker to manager / demote manager to worker
docker node promote worker-1
docker node demote manager-2

# Drain node for maintenance (reschedules all its tasks)
docker node update --availability drain node-1
docker node update --availability active node-1   # re-enable
```

### Services

```bash
# Create replicated service
docker service create \
  --name web \
  --replicas 3 \
  --publish published=80,target=80 \
  --update-delay 10s \
  --update-parallelism 1 \
  nginx:alpine

docker service ls                  # list services
docker service ps web              # list tasks (which node each runs on)
docker service scale web=5         # scale

# Rolling update
docker service update --image nginx:1.27 web
# Updates 1 replica at a time with 10s delay

# Rollback
docker service rollback web

# View logs
docker service logs -f web

docker service rm web
```

### Stacks — Compose for Swarm

```yaml
# stack.yaml
version: "3.9"
services:
  api:
    image: myregistry/api:2.1.0
    ports:
      - "8080:8080"
    secrets:
      - db_password
    environment:
      DB_PASSWORD_FILE: /run/secrets/db_password
    deploy:
      replicas: 3
      update_config:
        parallelism: 1
        delay: 10s
        failure_action: rollback
        order: start-first          # blue/green-style: start new before stopping old
      rollback_config:
        parallelism: 0              # rollback all at once
      restart_policy:
        condition: on-failure
        delay: 5s
        max_attempts: 3
      placement:
        constraints:
          - node.role == worker
          - node.labels.zone == us-east-1a
      resources:
        limits:
          cpus: "0.5"
          memory: 512M
    networks:
      - backend

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    volumes:
      - postgres-data:/var/lib/postgresql/data
    deploy:
      replicas: 1
      placement:
        constraints:
          - node.role == manager    # pin stateful services
    networks:
      - backend

volumes:
  postgres-data:

networks:
  backend:
    driver: overlay
    encrypted: true                 # encrypt VXLAN traffic between nodes

secrets:
  db_password:
    external: true                  # pre-created via docker secret create
```

```bash
docker stack deploy -c stack.yaml myapp
docker stack ls
docker stack services myapp
docker stack ps myapp
docker stack rm myapp
```

### Secrets and Configs

```bash
# Secrets — encrypted, stored in Raft, mounted at /run/secrets/<name>
echo "mysecretpassword" | docker secret create db_password -
cat ./ssl.key | docker secret create ssl_key -

docker secret ls
docker secret rm db_password        # can't remove if used by running service

# Configs — non-sensitive config files
docker config create nginx-config ./nginx.conf

docker service create \
  --config source=nginx-config,target=/etc/nginx/nginx.conf,mode=0440 \
  nginx:alpine
```

### Swarm vs Kubernetes

| | Docker Swarm | Kubernetes |
|---|---|---|
| Setup time | Minutes (`docker swarm init`) | Hours (kubeadm, EKS, etc.) |
| Learning curve | Low | High |
| YAML complexity | Simple (Compose syntax) | Complex |
| Auto-scaling | Manual only | HPA / VPA / KEDA |
| Rolling updates | Built-in | Built-in |
| Secrets | Built-in encrypted | etcd (encrypt at rest recommended) |
| Ecosystem | Small | Massive |
| Multi-tenancy | Limited | Namespaces + RBAC |
| Best for | Small teams, simple stacks | Cloud-native, large scale |

---

## 34. Image Digests & Pinning

### Tags are mutable — digests are immutable

```bash
# Tag can be reassigned any time:
docker pull nginx:alpine     # today: sha256:abc123
docker pull nginx:alpine     # next week: sha256:def456 ← DIFFERENT IMAGE!

# Digest is the sha256 of the manifest — content-addressed, never changes:
docker pull nginx:alpine@sha256:a8f3f4d3...
# Always gets exactly that image, forever.
```

### Find the digest

```bash
# After pulling
docker images --digests nginx
# REPOSITORY  TAG     DIGEST                          IMAGE ID
# nginx       alpine  sha256:a8f3f4d3c2b1a0e9d8c7...  abc1234

# From registry without pulling
docker manifest inspect nginx:alpine | python3 -m json.tool | grep digest

# Visual inspection (multi-platform manifest)
docker buildx imagetools inspect nginx:alpine

# With crane
crane digest nginx:alpine
```

### Pin by digest in Dockerfile

```dockerfile
# Mutable — can change any time:
FROM node:20-alpine

# Immutable — reproducible build every time:
FROM node:20-alpine@sha256:a7f1f9e2b16d9f4c3e8...

# Best practice: include tag (human-readable) AND digest (machine-verified)
FROM node:20-alpine@sha256:a7f1f9e2b16d9f4c3e8...
```

### Pin by digest in Kubernetes

```yaml
# Mutable tag — re-pulls different image if tag moves:
image: nginx:alpine

# Immutable — exact image every deployment:
image: nginx:alpine@sha256:a8f3f4d3c2b1a0e9d8c7...
```

### Manifest structure

```bash
# Single-platform manifest
docker manifest inspect nginx:1.27.0-alpine
# {
#   "schemaVersion": 2,
#   "mediaType": "application/vnd.docker.distribution.manifest.v2+json",
#   "config": { "digest": "sha256:...", "size": 1234 },
#   "layers": [
#     { "digest": "sha256:...", "size": 3000000 },
#     ...
#   ]
# }

# Multi-platform manifest list (fat manifest)
docker manifest inspect nginx:alpine
# {
#   "mediaType": "application/vnd.docker.distribution.manifest.list.v2+json",
#   "manifests": [
#     { "platform": {"os": "linux", "architecture": "amd64"}, "digest": "sha256:..." },
#     { "platform": {"os": "linux", "architecture": "arm64"}, "digest": "sha256:..." }
#   ]
# }
```

### Tooling for digest management

```bash
# crane — Google's registry CLI
brew install crane

crane digest nginx:alpine                             # get digest without pulling
crane ls myregistry/my-app                            # list all tags
crane copy nginx:alpine myregistry/nginx:alpine       # copy between registries
crane delete myregistry/my-app:old                    # delete a tag

# regctl
regctl image digest nginx:alpine
regctl tag ls myregistry/my-app

# Renovate bot — auto-updates digests in Dockerfile/K8s manifests
# Add renovate.json to repo → it opens PRs updating:
# nginx:alpine@sha256:OLD → nginx:alpine@sha256:NEW
```

---

## 35. AppArmor & Seccomp Security Profiles

### Seccomp — syscall filtering

Docker's default seccomp profile blocks ~44 dangerous syscalls (`ptrace`, `kexec_load`, `mount`, `reboot`, etc.).

```bash
# Check if seccomp is active
docker info | grep -i seccomp
# Security Options: seccomp   ← active

# Disable seccomp (debugging only — NEVER in production)
docker run --security-opt seccomp=unconfined nginx:alpine

# Apply a custom profile
docker run --security-opt seccomp=/path/to/my-profile.json nginx:alpine
```

```json
// Allow-all except dangerous operations (deny-list approach)
{
  "defaultAction": "SCMP_ACT_ALLOW",
  "syscalls": [
    {
      "names": ["reboot", "kexec_load", "mount", "umount2", "ptrace"],
      "action": "SCMP_ACT_ERRNO",
      "errnoRet": 1
    }
  ]
}
```

```json
// Strict: deny all, allow only specific syscalls (allow-list approach — most secure)
{
  "defaultAction": "SCMP_ACT_ERRNO",
  "syscalls": [
    {
      "names": [
        "accept4", "bind", "brk", "close", "connect", "dup2",
        "epoll_create1", "epoll_ctl", "epoll_wait", "execve",
        "exit", "exit_group", "fcntl", "fstat", "futex",
        "getcwd", "getdents64", "getpid", "getuid", "listen",
        "mmap", "mprotect", "munmap", "nanosleep", "open",
        "openat", "read", "recvfrom", "sendto", "socket",
        "stat", "write"
      ],
      "action": "SCMP_ACT_ALLOW"
    }
  ]
}
```

### AppArmor — file/network/capability MAC

Mandatory Access Control — restricts what files, networks, and capabilities a container process can use.

```bash
# Check AppArmor status
aa-status | grep docker-default
# Profiles in enforce mode:  docker-default

# Run with a custom profile
docker run --security-opt apparmor=my-app-profile nginx:alpine

# Disable (debugging only)
docker run --security-opt apparmor=unconfined nginx:alpine
```

```bash
# /etc/apparmor.d/docker-myapp — custom profile
#include <tunables/global>

profile docker-myapp flags=(attach_disconnected,mediate_deleted) {
  #include <abstractions/base>

  /app/** r,
  /app/logs/ rw,
  /app/logs/** rw,
  /tmp/** rw,

  deny /etc/** w,
  deny /usr/** w,

  network tcp,
  network udp,
  deny network raw,

  capability setuid,
  capability setgid,
  deny capability net_admin,
  deny capability sys_admin,
}

# Load the profile:
# sudo apparmor_parser -r -W /etc/apparmor.d/docker-myapp
```

### Maximum security hardening — all options combined

```bash
docker run -d \
  --name api \
  --read-only \                                    # read-only root filesystem
  --tmpfs /tmp:rw,size=64m,noexec,nosuid \         # writable temp only
  --user 1000:1000 \                               # non-root user
  --cap-drop ALL \                                 # drop ALL capabilities
  --cap-add NET_BIND_SERVICE \                     # add only what's needed
  --security-opt no-new-privileges:true \          # no privilege escalation
  --security-opt seccomp=/profiles/app.json \      # custom syscall filter
  --security-opt apparmor=docker-myapp \           # custom AppArmor
  --memory=512m \
  --cpus=0.5 \
  --pids-limit=100 \                               # limit proc count (fork bombs)
  my-app:latest
```

---

## 36. Docker Compose Watch & Dev Workflow

Docker Compose Watch (v2.22+, Docker Desktop 4.24+) — hot reload without a bind mount.

### The problem it solves

```
Old way (bind mount):
  volumes:
    - ./src:/app/src          ← mounts entire host directory
  Problems:
    ⚠️ node_modules conflicts (host OS bins vs container OS)
    ⚠️ File permission mismatches
    ⚠️ macOS performance issues (osxfs latency)

New way (Compose Watch):
  develop:
    watch:
      - action: sync
        path: ./src
        target: /app/src
  Benefits:
    ✅ No node_modules conflicts
    ✅ Docker controls what syncs and when
    ✅ inotify-based (fast, no polling)
    ✅ Can trigger rebuild only when package.json changes
```

### compose.yaml with watch

```yaml
services:
  api:
    build: ./api
    ports:
      - "8080:8080"
    develop:
      watch:
        # sync: copy changed files into container instantly (hot reload)
        - action: sync
          path: ./api/src
          target: /app/src
          ignore:
            - node_modules/

        # sync+restart: sync AND restart the container process
        - action: sync+restart
          path: ./api/config.yaml
          target: /app/config.yaml

        # rebuild: full image rebuild (for dependency changes)
        - action: rebuild
          path: ./api/package.json

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    develop:
      watch:
        - action: sync
          path: ./frontend/src
          target: /app/src
          ignore:
            - node_modules/
        - action: rebuild
          path: ./frontend/package.json
```

```bash
# Start with watch mode
docker compose watch

# Or start services first, then watch
docker compose up -d
docker compose watch --no-up
```

### Action reference

| Action | Triggers on | Container restart? | Image rebuild? |
|---|---|---|---|
| `sync` | Code changes (hot reload via HMR/nodemon) | No | No |
| `sync+restart` | Config file changes | Yes | No |
| `rebuild` | package.json, requirements.txt, Dockerfile | Yes | Yes |

### Multi-stage Dockerfile for dev + prod

```dockerfile
FROM node:20-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Development — includes dev deps, runs nodemon
FROM dependencies AS development
RUN npm ci --include=dev
COPY . .
CMD ["npx", "nodemon", "src/server.js"]

# Production — minimal
FROM dependencies AS production
COPY src/ ./src/
USER node
CMD ["node", "src/server.js"]
```

```yaml
# compose.override.yaml — auto-merged in development
services:
  api:
    build:
      context: ./api
      target: development         # use dev stage
    environment:
      NODE_ENV: development
    develop:
      watch:
        - action: sync
          path: ./api/src
          target: /app/src
        - action: rebuild
          path: ./api/package.json
```

---

## 37. Docker Context — Managing Multiple Environments

Switch the target Docker daemon with a single command.

### List and switch

```bash
docker context ls
# NAME           TYPE    DESCRIPTION                DOCKER ENDPOINT
# default *      moby    Current DOCKER_HOST        unix:///var/run/docker.sock
# desktop-linux  moby    Docker Desktop             ...

docker context use desktop-linux

# Run a single command against a specific context without switching
docker --context production ps
```

### Create contexts

```bash
# Remote via SSH (uses your existing SSH key automatically — no setup needed)
docker context create prod-server \
  --description "Production server" \
  --docker "host=ssh://user@prod.company.com"

# Use it
docker context use prod-server
docker ps                    # lists containers on remote server!
docker run -d nginx:alpine   # runs on the remote server!
docker context use default   # back to local

# Local Unix socket (e.g., rootless Docker)
docker context create local-rootless \
  --docker "host=unix:///run/user/1000/docker.sock"

# Remote via TLS
docker context create remote-tls \
  --docker "host=tcp://remote-host:2376,ca=/certs/ca.pem,cert=/certs/cert.pem,key=/certs/key.pem"
```

### Export/import contexts (share with team)

```bash
docker context export prod-server --output prod-server.dockercontext
docker context import prod-server prod-server.dockercontext
```

### Compose with contexts

```bash
# Deploy stack to remote server
docker --context prod-server compose -f compose.yaml -f compose.prod.yaml up -d

# Follow logs from prod
docker --context prod-server compose logs -f api

# Check what's running on staging
docker --context staging-server compose ps
```

### Context vs DOCKER_HOST env var

```bash
# DOCKER_HOST overrides the active context
export DOCKER_HOST=ssh://user@staging.company.com
docker ps                    # talks to staging
unset DOCKER_HOST            # back to context default

# DOCKER_CONTEXT env var overrides the default context selection
export DOCKER_CONTEXT=prod-server
docker ps                    # uses prod-server context
```

---

## 38. Quick-Fire Q&A Cheatsheet

| Question | Answer |
|---|---|
| Image vs Container? | Image = read-only blueprint. Container = running instance with a writable layer on top. |
| How to reduce image size? | Multi-stage builds, alpine base, combine RUN commands, .dockerignore, remove apt/pip caches. |
| CMD vs ENTRYPOINT? | ENTRYPOINT = always runs, can't be overridden (only args can). CMD = default command/args, overridable with `docker run <image> <override>`. |
| COPY vs ADD? | COPY is explicit and preferred. ADD auto-extracts tarballs and downloads URLs — only use ADD when you need those features. |
| ENV vs ARG? | ENV = available at build time AND runtime. ARG = build-time only, gone after build. Neither should hold secrets. |
| What is a layer cache? | Docker caches each instruction result. If a layer hasn't changed, it reuses the cache. Order instructions least-to-most-changed. |
| How to not break cache on npm install? | COPY package*.json ./ before COPY . . so npm install only re-runs when package.json changes. |
| What is multi-stage build? | Multiple FROM statements. Final image only contains what you explicitly COPY from earlier stages. |
| Volume vs Bind mount? | Volume = Docker-managed (/var/lib/docker/volumes). Bind mount = specific host path. Volumes are portable, bind mounts are host-specific. |
| Bridge vs Host network? | Bridge = isolated, container gets own IP, port mapping required. Host = shares host network stack, no port mapping, better performance, less isolation. |
| What is .dockerignore? | Excludes files from build context (what gets sent to Docker daemon). Like .gitignore. Always exclude node_modules, .git, dist. |
| What is BuildKit? | Modern Docker build engine. Enables parallelism, cache mounts, secret mounts, SSH mounts, multi-platform. Default since Docker 23. |
| How to pass secrets at build time? | `RUN --mount=type=secret,id=mysecret` + `docker build --secret id=mysecret,src=./secret.txt`. Never use ENV for secrets. |
| What does docker system prune do? | Removes stopped containers, dangling images, unused networks. Add -a to also remove unused images. Add --volumes for volumes. |
| What is distroless? | Base images with no shell, package manager, or OS extras. Smaller attack surface. Debug with ephemeral containers. |
| How to debug a container that crashes immediately? | `docker run -it --entrypoint sh my-image` overrides CMD/ENTRYPOINT and opens a shell. |
| What is OCI? | Open Container Initiative. Vendor-neutral specs for image format, runtime, and registry API. Ensures portability across Docker/Podman/K8s. |
| What is containerd? | Container runtime daemon. Docker uses it under the hood. Kubernetes can use it directly (without Docker). |
| What is runc? | Low-level OCI runtime. Actually calls kernel APIs (namespaces, cgroups). Used by containerd. |
| What are Linux namespaces? | Kernel feature providing process isolation: pid, net, mnt, uts, ipc, user. Each container gets its own namespace per type. |
| What are cgroups? | Control groups — kernel feature limiting resource usage (CPU, memory, I/O) per process group. How Docker enforces --memory and --cpus. |
| What is overlay2? | Docker's storage driver. Container filesystem = read-only image layers + read-write container layer, merged by the kernel. |
| ExitCode 137? | OOMKilled — container exceeded memory limit and was killed by the kernel (128 + SIGKILL(9)). |
| ExitCode 1? | Application error — check `docker logs`. |
| ExitCode 0? | Clean exit — CMD finished normally. |
| How to run a container as non-root? | `USER 1000` in Dockerfile (or after creating a user with adduser). Use `--chown=user:group` on COPY. |
| What is cosign? | Tool for signing container images. Uses Sigstore/OIDC. Enables keyless signing in CI. |
| Multi-platform build? | `docker buildx build --platform linux/amd64,linux/arm64 --push`. Creates manifest list — Docker pulls right arch automatically. |
| Docker vs Podman? | Podman is daemon-less, rootless by default, OCI-compatible. Drop-in replacement for Docker CLI. Red Hat's alternative. |
| What is SBOM? | Software Bill of Materials — list of all packages/dependencies in an image. Required for supply chain security compliance. |
| What is the PID 1 problem? | PID 1 in a container doesn't forward signals to children and doesn't reap zombies. Fix: exec-form CMD, add tini/dumb-init, or `docker run --init`. |
| Shell form vs exec form for CMD? | Shell form `CMD node app.js` → PID 1 = `/bin/sh`, signals lost. Exec form `CMD ["node", "app.js"]` → PID 1 = your app, signals delivered correctly. |
| What is tini / dumb-init? | Minimal init processes for containers. Handle zombie reaping and signal forwarding. `apk add tini` + `ENTRYPOINT ["/sbin/tini", "--"]`. |
| What does `exec "$@"` do in an entrypoint? | Replaces the shell with the CMD process, making it PID 1 so it receives signals directly. Critical for graceful shutdown. |
| DinD vs Docker socket mount? | DinD = privileged container runs full Docker daemon (isolated, slow). Socket mount = share host daemon via `/var/run/docker.sock` (fast, but grants root-equivalent host access). |
| What is Kaniko? | Google's tool to build container images inside K8s pods without Docker daemon or --privileged. Reads Dockerfile, builds, pushes — no root needed. |
| What is Buildah? | Red Hat's daemonless, rootless OCI image builder. Compatible with Dockerfiles. Alternative to Docker for building images. |
| What is daemon.json? | Docker daemon global config at `/etc/docker/daemon.json`. Controls log driver, storage driver, registry mirrors, insecure registries, ulimits. |
| What is Docker Swarm? | Docker's built-in orchestration. Manages services, stacks, overlay networks, secrets/configs. `docker swarm init` to start. Simpler than K8s. |
| Swarm service vs K8s deployment? | Both declare desired replicas + rolling update strategy. Swarm: `docker service create --replicas 3`. K8s: `Deployment` YAML with `replicas: 3`. |
| What is a Swarm overlay network? | Multi-host virtual network. Containers on any node discover each other by service name. `--encrypted` encrypts VXLAN traffic. |
| Tag vs Digest? | Tag is mutable (`:latest` can point to a different image over time). Digest is immutable sha256 of the manifest. Pin by digest for reproducible, tamper-proof deploys. |
| What is a fat manifest? | A multi-platform manifest list. Contains per-platform digests. Docker automatically pulls the correct arch. Built with `docker buildx build --platform ...`. |
| What does Docker's default seccomp profile do? | Blocks ~44 dangerous syscalls (ptrace, kexec_load, mount, reboot). Applied automatically to all containers unless `--security-opt seccomp=unconfined`. |
| What is AppArmor in Docker? | Linux Mandatory Access Control. Docker applies `docker-default` AppArmor profile restricting file access, network, and capabilities. |
| What is Compose Watch? | `docker compose watch` monitors source files and hot-reloads (`sync`), restarts (`sync+restart`), or rebuilds (`rebuild`) containers without full bind mounts. |
| Compose Watch: sync vs rebuild? | `sync` = copy file into container instantly (no restart). `rebuild` = rebuild image (for package.json changes). `sync+restart` = sync then restart process. |
| What is a Docker Context? | A named Docker endpoint config. Points CLI at a different daemon (local socket, remote SSH, TLS). `docker context use prod` switches target. |
| How to run commands on a remote Docker host? | `docker context create prod --docker "host=ssh://user@host"`, then `docker context use prod` — all Docker commands now target the remote host. |

---

## Cheatsheet — Most Used Commands

```bash
# Build
docker build -t my-app:1.0.0 .
docker build -t my-app:1.0.0 --no-cache .
docker buildx build --platform linux/amd64,linux/arm64 --push -t reg/my-app:1.0.0 .

# Run
docker run -d -p 8080:80 --name web nginx:alpine
docker run -it --rm ubuntu:22.04 bash
docker run --rm -v $(pwd):/app -w /app node:20-alpine npm test

# Inspect
docker ps
docker ps -a
docker logs -f my-container
docker exec -it my-container sh
docker inspect my-container
docker stats
docker top my-container

# Images
docker images
docker pull nginx:alpine
docker tag my-app:latest myregistry/my-app:1.0.0
docker push myregistry/my-app:1.0.0
docker rmi my-app:latest
docker history my-app:latest

# Volumes
docker volume ls
docker volume create my-data
docker volume inspect my-data
docker volume rm my-data

# Networks
docker network ls
docker network create my-net
docker network connect my-net my-container

# Cleanup
docker rm my-container
docker rmi my-image
docker system prune -a
docker system df

# Compose
docker compose up -d
docker compose up -d --build
docker compose logs -f api
docker compose exec api bash
docker compose down -v
docker compose ps

# Debug
docker run -it --entrypoint sh my-app:latest          # override entrypoint
docker run --rm nicolaka/netshoot                     # network debug container
trivy image my-app:latest                             # vulnerability scan
dive my-app:latest                                    # inspect layers
```

---

*Last updated: March 2026*
