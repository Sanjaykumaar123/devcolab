import axios from 'axios';

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

export async function callGeminiAI(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    return 'AI feature requires API key configuration.';
  }

  try {
    const response = await axios.post(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }
    );

    return response.data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error('Gemini API error:', error);
    return 'Error processing AI request. Please try again.';
  }
}

export const AI_PROMPTS = {
  sprintPlanner: (feature: string) => `Act as a senior engineering manager.

Break the following feature into detailed subtasks.

For each task provide:
- title
- description  
- priority (low/medium/high)
- estimated time (hours)
- dependencies
- classification (frontend/backend/database)

Feature: ${feature}

Respond in JSON format with array of tasks.`,

  blockerDetector: (tasks: string) => `Analyze the following project tasks.

Identify:
- blocked tasks
- delay risks
- dependency issues
- inactive contributors

Suggest:
- solutions
- reassignment ideas
- sprint improvements

Tasks:
${tasks}

Provide structured analysis.`,

  codeReviewer: (code: string) => `Act as an elite software engineer.

Review this code for:
- bugs
- performance
- readability
- security
- scalability

Give:
- detailed feedback
- optimized improvements
- quality score out of 10

Code:
\`\`\`
${code}
\`\`\``,

  burnout: (teamMetrics: string) => `Analyze team productivity metrics and identify burnout risks.

Analyze:
- late-night commits
- overdue tasks
- negative patterns
- workload distribution

Provide:
- risk assessment per team member
- recommendations
- workload balancing suggestions

Metrics:
${teamMetrics}`,

  standup: (workDescription: string) => `Convert this work description into a structured standup format.

Yesterday:
[what was completed]

Today:
[what will be done]

Blockers:
[any blockers]

Work: ${workDescription}

Keep it concise and actionable.`,

  architecture: (appDescription: string) => `Act as a solutions architect.

Design the architecture for:
${appDescription}

Provide:
- system architecture (ASCII diagram)
- recommended tech stack
- database schema
- API structure
- deployment plan
- security considerations

Be detailed and practical.`,
};
