# Interview Preparation Platform

A comprehensive, AI-powered platform designed to help software engineers ace their technical interviews. The platform provides realistic interview simulations, focused practice modes, and detailed performance tracking across various tracks and difficulty levels.

![Hero Image](public/hero.png)

## 🚀 Features

- **AI Interview Simulation**: Experience realistic, turn-based interviews with an AI interviewer that provides real-time feedback and evaluation.
- **Focused Practice Mode**: Drill down into specific categories (e.g., JavaScript Core, React, System Design) and difficulty levels.
- **Realistic Question Bank**: Curated senior-level questions covering Frontend, Fullstack, and Backend tracks.
- **Code Execution & Evaluation**: Integrated Monaco Editor for coding tasks with AI-powered code review and optimization suggestions.
- **Skill Progress Tracking**: Monitor your mastery across different categories and tracks with detailed analytics.
- **Review Queue**: Stay sharp with a spaced-repetition inspired review system for previously attempted questions.

## 🛠 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Database**: [SQLite](https://sqlite.org/) (via [Prisma ORM](https://www.prisma.io/))
- **AI Engine**: [OpenAI](https://openai.com/) / [Groq](https://groq.com/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) & [Lucide React](https://lucide.dev/)
- **Editor**: [@monaco-editor/react](https://github.com/suren-atoyan/monaco-react)

## 🏁 Getting Started

### Prerequisites

- Node.js 18+ 
- npm / yarn / pnpm

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/interview-platform.git
   cd interview-platform
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   Copy the environment template and fill in your API keys:
   ```bash
   cp ENV_TEMPLATE.md .env
   ```
   > [!IMPORTANT]
   > Ensure you provide a valid `OPENAI_API_KEY` or `GROQ_API_KEY` and set the `LLM_PROVIDER` accordingly.

4. **Database Setup**:
   Initialize the SQLite database and run migrations:
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Seed the Database**:
   Populate the question bank with senior-level interview questions:
   ```bash
   npm run seed
   ```

### Running the App

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to start your preparation!

## 📊 Data Model

The platform uses a robust schema to track users, sessions, questions, and progress:

- **User**: Authentication and profile management.
- **InterviewSession**: Tracks a full mock interview session.
- **Question**: Comprehensive question bank with metadata and rubrics.
- **Turn**: Individual interaction steps within an interview.
- **PracticeSession/Attempt**: Lightweight practice mode data.
- **SkillProgress**: Aggregated performance metrics per category.
- **ReviewQueue**: Questions flagged for future review.

## 🏗 Project Structure

- `/app`: Next.js App Router pages and API routes.
- `/components`: Reusable UI components (shadcn/ui inspired).
- `/lib`: Shared utilities, Prisma client, and AI service logic.
- `/prisma`: Database schema and seeding scripts.
- `/public`: Static assets and images.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
