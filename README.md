# Sophia - Visual Knowledge Management App

A local-first, collaborative visual knowledge management application built with Next.js, React Flow, and Supabase.

## Features

- **Interactive Canvas**: Infinite canvas with pan and zoom support using React Flow
- **Rich Text Notes**: Markdown-enabled notes with TipTap editor
- **Visual Shapes**: Geometric shapes for diagrams and flowcharts
- **Freehand Drawing**: Canvas-based drawing nodes for sketches
- **Todo Lists**: Integrated task management with checkable items
- **Local-First Persistence**: Automatic saving to IndexedDB (Dexie.js)
- **Cloud Sync**: Supabase integration for collaboration and backup
- **Real-time Collaboration**: Live cursor tracking and chat with team members
- **Dark Mode**: Apple-inspired UI with glassmorphism effects

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **State Management**: Zustand
- **Canvas**: @xyflow/react (React Flow v12)
- **Rich Text**: TipTap editor with extensions
- **Database (Local)**: IndexedDB via Dexie.js v4
- **Database (Cloud)**: Supabase (PostgreSQL) with Row Level Security
- **Styling**: Tailwind CSS v4 with glassmorphism effects
- **Animations**: Framer Motion
- **Testing**: Bun Test for unit tests, Playwright for E2E
- **Runtime**: Bun

## Getting Started

### Prerequisites

- Bun installed on your machine
- Supabase project (or run without cloud sync)

### Installation

```bash
bun install
```

### Development

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Build

```bash
bun run build
bun start
```

### Testing

```bash
# Unit tests
bun test

# E2E tests
bun run test:e2e

# E2E tests with UI
bun run test:e2e:ui
```

## Project Structure

```
src/
├── app/              # Next.js app directory (pages, layouts)
├── components/       # React components organized by feature
│   ├── canvas/      # Canvas-related components
│   ├── chat/        # Real-time chat
│   ├── editor/      # TipTap editor
│   ├── nodes/       # React Flow node types
│   ├── providers/    # Context providers (Auth, Theme)
│   ├── todo/        # Todo list views
│   ├── toolbar/      # UI toolbars
│   └── ui/         # Reusable UI components
├── hooks/           # Custom React hooks
├── lib/             # Utilities and database setup
│   ├── db.ts        # Dexie.js database schema
│   ├── supabase/    # Supabase client setup
│   └── utils.ts     # Helper functions
├── stores/          # Zustand global stores
└── tests/           # Unit tests
```

## Database Schema

The app uses a dual-storage architecture:

### IndexedDB (Local)
- `projects` - User projects
- `submenus` - Project views (canvas, todos)
- `ideas` - Canvas nodes (notes, shapes, drawings)
- `connections` - Edges between nodes
- `todoLists` - Todo lists
- `todoItems` - Individual todo items

### Supabase (Cloud)
Same schema as IndexedDB with additional tables:
- `project_members` - Team collaboration
- `messages` - Real-time chat
- `profiles` - Public user profiles

## License

MIT