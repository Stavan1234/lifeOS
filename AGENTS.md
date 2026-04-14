<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

# LifeOS Project Rules for AI Agents

## Tech Stack
- Next.js 15 with App Router (use `app/` directory, not `src/`)
- TypeScript (strict mode)
- Tailwind CSS v4 (CSS-first config with `@theme` in `globals.css`)
- MongoDB with Mongoose (models in `lib/db/models/`)
- Auth.js v5 (NextAuth) for authentication

## Code Quality
- Use async/await instead of callbacks
- Validate API inputs with Zod
- Never commit secrets (`.env.local` is in `.gitignore`)
- Use `'use client'` only for components with interactivity

## File Structure
- `app/` - Next.js pages and API routes
- `components/` - Reusable UI components
- `lib/db/` - MongoDB connection and models
- `lib/db/models/` - Mongoose schemas

## Git Conventions
- Feature branches: `feature/module-name`
- Commit messages: `feat(module): description`

## Testing (Future)
- Unit tests for all API routes
- Component tests for interactive UI
<!-- END:nextjs-agent-rules -->
