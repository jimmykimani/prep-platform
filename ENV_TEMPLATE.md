# Environment Variables Template

Copy this file to `.env` and fill in your actual values:

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/interview_platform?schema=public"

# OpenAI API Key (or use Groq)
OPENAI_API_KEY="your-openai-api-key-here"

# Groq API Key (alternative to OpenAI)
GROQ_API_KEY="your-groq-api-key-here"

# Select which LLM provider to use: "openai" or "groq"
LLM_PROVIDER="openai"

# NextAuth Configuration (optional for MVP)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-here"

# Node Environment
NODE_ENV="development"
```

## Setup Instructions

1. Copy this template to `.env`: 
   ```bash
   cp ENV_TEMPLATE.md .env
   ```

2. Edit `.env` and add your actual credentials

3. For local development with PostgreSQL:
   ```bash
   # Using Docker
   docker run --name interview-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=interview_platform -p 5432:5432 -d postgres:14
   
   # Or use Prisma's dev database
   npx prisma dev
   ```

4. Run migrations:
   ```bash
   npx prisma migrate dev --name init
   ```

5. Seed the database:
   ```bash
   npm run seed
   ```
