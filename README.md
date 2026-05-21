# DevCollab AI - Project Management OS for Teams

> GitHub + Notion + Jira + Cursor AI + Slack for student developer teams.

An AI-powered project management platform that thinks like your technical lead.

## 🎯 Live Features

### ✅ Completed
- **Landing Page** - Hero section with animated gradients and feature showcase
- **Authentication** - Sign up/login with workspace creation (mock auth for demo)
- **Workspace Dashboard** - Real-time project overview with stats and progress tracking
- **AI Command Center** - 6 intelligent AI features for project management
- **AI Features Implemented:**
  - 🧠 **AI Sprint Planner** - Break down features into detailed tasks with timelines
  - ⚠️ **Blocker Detector** - Identify stuck tasks and predict project delays
  - 🔍 **Code Reviewer** - Get AI feedback on code quality and security
  - 🎯 **Standup Generator** - Convert work descriptions into structured standup notes
  - 🏗️ **Architecture Generator** - Design complete system architecture and tech stack
  - 😴 **Burnout Detector** - Monitor team health and detect stress patterns

### 🚀 Quick Start

#### Prerequisites
- Node.js 18+
- npm or yarn

#### Installation
```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.local .env.local

# Add your Gemini API key (optional - works with mock responses)
# Get key from: https://aistudio.google.com/app/apikeys
```

#### Running the App
```bash
# Start development server
npm run dev

# Open http://localhost:3000
```

#### Demo Walkthrough
1. **Landing Page** - Browse features and click "Create Workspace"
2. **Auth** - Sign up with any email/password
3. **Dashboard** - View projects, tasks, and team stats
4. **AI Command Center** - Try each AI feature with sample inputs

### 📊 Mock Data Available
The app uses **demo/mock responses** by default (no Gemini API key needed):
- **Sprint Planner** - Returns sample task breakdown
- **Blocker Detector** - Returns risk analysis
- **Code Reviewer** - Returns code quality feedback
- **Standup Generator** - Returns formatted standup notes
- **Architecture** - Returns system design
- **Burnout Detector** - Returns team health analysis

### 🔑 Gemini API Integration (Optional)

To use real AI responses:

1. Get API key: https://aistudio.google.com/app/apikeys
2. Add to `.env.local`:
   ```
   NEXT_PUBLIC_GEMINI_API_KEY=your-key-here
   ```
3. The app will automatically use Gemini API if key is configured

### 📁 Project Structure
```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── auth/page.tsx         # Authentication
│   ├── workspace/
│   │   ├── page.tsx          # Main dashboard
│   │   └── ai/page.tsx       # AI Command Center
│   ├── api/ai/route.ts       # AI API endpoint
│   └── globals.css           # Dark theme styles
├── components/               # React components
├── lib/
│   └── gemini.ts            # Gemini API setup & prompts
├── types/
│   └── index.ts             # TypeScript types
└── hooks/                    # React hooks
```

### 🎨 Design Highlights
- **Dark Modern UI** - Glassmorphism effects
- **Smooth Animations** - Framer Motion compatible
- **Gradient Accents** - Purple & Cyan theme
- **Responsive Design** - Works on mobile, tablet, desktop
- **Real-time Updates** - Socket.io ready

### 🛠️ Tech Stack
- **Frontend**: Next.js 15, React 19, Tailwind CSS 4
- **State**: Zustand (ready to integrate)
- **Real-time**: Socket.io (ready to integrate)
- **AI**: Gemini 1.5 Flash API
- **Auth**: Mock (ready for NextAuth/Clerk)
- **Database**: MongoDB ready

### 📝 API Endpoints

#### POST `/api/ai`
Get AI responses for different features.

**Request:**
```json
{
  "type": "sprint-planner|blocker-detector|code-reviewer|standup|architecture|burnout",
  "input": "your input text"
}
```

**Response:**
```json
{
  "result": "AI response content",
  "source": "mock|gemini"
}
```

### 🎓 Features for Hackathon Judges

1. **Innovation** - AI system that learns from team behavior
2. **Burnout Detection** - Unique team health monitoring
3. **Real-time Collaboration** - WebSocket infrastructure ready
4. **Professional UI** - Enterprise-grade design
5. **Scalability** - Built for growth

### 💡 Next Steps to Extend

```
[ ] Connect to real MongoDB database
[ ] Implement real-time collaboration with Socket.io
[ ] Add Kanban board with drag-drop
[ ] Set up NextAuth for production auth
[ ] Deploy to Vercel
[ ] Add voice input for standups
[ ] Create mobile app with React Native
[ ] Add analytics dashboard
[ ] Implement notification system
[ ] Add team presence indicators
```

### 📦 Available Commands
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

### 🔐 Environment Variables
```
NEXT_PUBLIC_GEMINI_API_KEY=   # Gemini API key (optional)
GEMINI_API_KEY=               # Server-side Gemini key (optional)
```

### 📚 Resources
- [Next.js Docs](https://nextjs.org/docs)
- [Gemini API](https://ai.google.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Socket.io](https://socket.io)

### 🎬 Demo Flow for Judges
1. Show landing page animations
2. Sign up and see dashboard load
3. Navigate to AI Command Center
4. Demo Sprint Planner with "Real-time collaboration" feature
5. Demo Burnout Detector with sample team metrics
6. Show code quality feedback from Code Reviewer
7. Demonstrate copy-to-clipboard functionality

### 📞 Support
Built for hackathon. Enjoy! 🚀

---

**Made with ❤️ for student developers**

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
