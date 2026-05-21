import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { AI_PROMPTS } from '@/lib/gemini';

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

// Mock responses for demo (fallback)
const MOCK_RESPONSES: Record<string, (input: string) => string> = {
  'sprintPlanner': (input: string) => `# Sprint Plan: ${input}

## Generated Tasks:

### Frontend
- **User Interface Design** (High Priority)
  - Create component structure
  - Implement styling
  - Add animations
  - Time: 8-10 hours

### Backend  
- **API Development** (High Priority)
  - Setup routes
  - Database integration
  - Authentication
  - Time: 12-15 hours

### Database
- **Schema Design** (Medium Priority)
  - Design models
  - Create indexes
  - Setup relations
  - Time: 4-6 hours

## Timeline: 2 weeks
## Dependencies: None
## Complexity: Medium`,

  'blockerDetector': (input: string) => `# Project Risk Analysis

## 🔴 Critical Blockers Detected:

1. **Backend API Delays**
   - Status: Overdue by 4 days
   - Impact: Blocking 5 frontend tasks
   - Recommendation: Add resources or extend timeline

2. **Database Schema**
   - Status: Incomplete
   - Impact: Backend team waiting
   - Recommendation: Prioritize and complete ASAP

## ⚠️ Risk Alerts:

- Team member overloaded (5 concurrent tasks)
- Documentation falling behind
- 3 tasks approaching deadline

## ✅ Recommendations:

1. Redistribute tasks from overloaded developer
2. Fast-track database schema completion
3. Daily standup to track progress
4. Consider sprint scope reduction`,

  'codeReviewer': (input: string) => `# Code Review Analysis

## 🐛 Issues Found:

### Critical
- Missing error handling in API calls
- SQL injection vulnerability in query builder
- Race condition in async operations

### Major
- Performance issue: O(n²) loop optimization needed
- Memory leak in event listeners
- Poor naming conventions

### Minor
- Missing comments on complex logic
- Inconsistent spacing

## 📈 Code Quality Score: 6.5/10

## 🚀 Improvements:

1. Add try-catch blocks
2. Use parameterized queries
3. Implement proper async/await patterns
4. Add input validation

## ⚡ Performance Wins:

- Optimize database queries with indexes
- Implement caching layer
- Use memoization for expensive calculations`,

  'standup': (input: string) => `# Daily Standup

## Yesterday
✅ Completed user authentication UI
✅ Integrated JWT with API
✅ Created project dashboard layout
✅ Fixed mobile responsiveness issues

## Today
🎯 Implementing project creation workflow
🎯 Adding real-time collaboration features
🎯 Writing unit tests for auth module
🎯 Code review for PR #42

## Blockers
⚠️ Awaiting backend API documentation
⚠️ Database schema changes from DevOps team
⚠️ Need clarification on business requirements

## Next Steps
- Sync with backend team at 2 PM
- Deploy staging environment
- Internal QA testing`,

  'architecture': (input: string) => `# System Architecture: ${input}

\`\`\`
┌─────────────────────────────────────────┐
│          Frontend (Next.js)              │
│  React + TypeScript + Tailwind CSS       │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│    API Gateway & WebSocket Server       │
│  Express.js + Socket.io (Real-time)     │
└────────────────────┬────────────────────┘
                     │
        ┌────────────┴────────────┐
        ▼                         ▼
┌──────────────────┐      ┌──────────────────┐
│   AI Services    │      │  Business Logic  │
│   Gemini API     │      │   Node.js        │
└──────────────────┘      └─────────┬────────┘
                                    │
                          ┌─────────┴─────────┐
                          ▼                   ▼
                    ┌───────────┐        ┌──────────┐
                    │ MongoDB   │        │ Redis    │
                    │ Atlas     │        │ Cache    │
                    └───────────┘        └──────────┘
\`\`\`

## Tech Stack:
- **Frontend**: Next.js 15, React 19, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas
- **Cache**: Redis
- **Real-time**: Socket.io
- **AI**: Gemini 1.5 Flash API
- **Deployment**: Vercel + Render

## Security:
- JWT authentication
- OAuth 2.0 integration
- API rate limiting
- Data encryption at rest

## Scalability:
- Horizontal scaling with load balancer
- Database replication
- CDN for static assets
- Queue system for background jobs`,

  'burnout': (input: string) => `# Team Health Analysis & Burnout Detection

## ⚠️ High Risk Members:

### 🔴 Sanjay (Critical)
- Late-night commits: 8 this week (1 AM - 4 AM)
- Overdue tasks: 5
- Commit frequency: Very high (unusual)
- Recommendation: IMMEDIATE action needed
  - Reduce workload by 40%
  - Implement mandatory breaks
  - Redistribute critical tasks
  - Offer support/mentoring

### 🟡 Priya (Medium Risk)
- Working weekends: 3 days last week
- Task burn rate: High
- Negative commit messages detected
- Recommendation:
  - Monitor closely
  - Adjust sprint capacity
  - Pair with senior dev

## ✅ Team Overview:
- Average daily commits: 12
- Overdue tasks: 8
- Team satisfaction: 7/10
- Recommended actions: Team retrospective needed

## 💡 Long-term Improvements:
1. Better sprint planning to avoid overload
2. Pair programming sessions
3. Knowledge sharing to distribute expertise
4. Flexible work hours policy`,
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let { type, input } = body;

    if (!type || !input) {
      return NextResponse.json(
        { error: 'Missing type or input' },
        { status: 400 }
      );
    }

    // Convert kebab-case to camelCase for AI_PROMPTS lookup
    type = type.split('-').reduce((acc: string, word: string, index: number) => {
      if (index === 0) return word;
      return acc + word.charAt(0).toUpperCase() + word.slice(1);
    });

    // Get the prompt template
    const promptFn = (AI_PROMPTS as Record<string, any>)[type];
    if (!promptFn) {
      return NextResponse.json(
        { error: 'Invalid AI feature type' },
        { status: 400 }
      );
    }

    const prompt = promptFn(input);

    // Try to use Gemini API first
    if (GEMINI_API_KEY && GEMINI_API_KEY !== 'your-gemini-api-key-here') {
      try {
        const response = await axios.post(
          `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
          {
            contents: [
              {
                parts: [{ text: prompt }],
              },
            ],
          },
          {
            timeout: 30000,
          }
        );

        const result = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (result) {
          return NextResponse.json({ result, source: 'gemini' });
        }
      } catch (apiError) {
        console.error('Gemini API error, falling back to mock:', apiError);
        // Fall through to mock response
      }
    }

    // Use mock response as fallback
    const mockResponse = MOCK_RESPONSES[type]?.(input);
    if (mockResponse) {
      return NextResponse.json({
        result: mockResponse,
        source: 'mock',
        note: 'Using demo response. Add GEMINI_API_KEY for real AI responses.',
      });
    }

    return NextResponse.json(
      { error: 'Unable to generate response' },
      { status: 500 }
    );
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
