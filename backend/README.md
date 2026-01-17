# Marketing Tool Backend

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up PostgreSQL database:
   - Option 1: Local PostgreSQL
   - Option 2: Docker (see below)
   - Option 3: Cloud (Supabase/Neon)

3. Update `.env` with your database URL and Anthropic API key

4. Run migrations:
```bash
npm run db:migrate
```

5. Generate Prisma client:
```bash
npm run db:generate
```

6. Start the server:
```bash
npm run dev
```

## Docker PostgreSQL Setup

```bash
docker run --name marketing-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=marketing_tool \
  -p 5432:5432 \
  -d postgres:15
```

## API Endpoints

### Schedules
- `POST /api/schedules` - Create schedule
- `GET /api/schedules/:id` - Get schedule
- `PUT /api/schedules/:id` - Update schedule
- `DELETE /api/schedules/:id` - Delete schedule

### Posts
- `GET /api/posts/schedules/:scheduleId/posts` - Get all posts
- `PUT /api/posts/:id` - Update post
- `POST /api/posts/:id/generate` - Generate draft
- `POST /api/posts/:id/refine` - Refine draft

## Environment Variables

```
DATABASE_URL=postgresql://postgres:password@localhost:5432/marketing_tool
ANTHROPIC_API_KEY=sk-ant-...
PORT=3001
NODE_ENV=development
```
