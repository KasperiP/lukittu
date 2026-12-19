FROM node:26.15.1-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
# Install the pnpm version pinned by "packageManager" in package.json
COPY package.json /tmp/package.json
RUN npm install -g "$(node -p "require('/tmp/package.json').packageManager.split('+')[0]")"

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app


# Copy workspace configuration
COPY pnpm-workspace.yaml ./
COPY package.json ./


# Copy shared package configuration
COPY packages/shared/package.json ./packages/shared/

# Install dependencies
COPY pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --filter @lukittu/shared...

# Build migration image
FROM base AS migration
WORKDIR /app


# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/pnpm-workspace.yaml ./
COPY --from=deps /app/package.json ./

# Copy shared package source
COPY packages/shared ./packages/shared

# Generate Prisma client
WORKDIR /app/packages/shared
RUN pnpm run generate

# Set default working directory
WORKDIR /app/packages/shared

# Default command runs migrations
CMD ["pnpm", "run", "deploy"]
