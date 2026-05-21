import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  skills: string[];
  githubLink?: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
}

export interface TaskComment {
  id: string;
  user: string;
  content: string;
  timestamp: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'P0' | 'P1' | 'P2';
  assignee: string;
  dueDate: string;
  labels: string[];
  attachments: string[];
  comments: TaskComment[];
  createdAt: string;
}

export interface Snippet {
  id: string;
  projectId: string;
  title: string;
  language: string;
  code: string;
  tags: string[];
  description: string;
  createdAt: string;
}

export interface WikiVersion {
  version: number;
  content: string;
  updatedAt: string;
  updatedBy: string;
}

export interface WikiPage {
  id: string;
  projectId: string;
  title: string;
  content: string;
  history: WikiVersion[];
  updatedAt: string;
  updatedBy: string;
}

export interface Activity {
  id: string;
  projectId: string;
  userName: string;
  action: string;
  type: 'task' | 'comment' | 'wiki' | 'snippet' | 'member';
  details: string;
  timestamp: string;
}

export interface SystemNotification {
  id: string;
  type: 'task' | 'mention' | 'wiki' | 'snippet' | 'member';
  message: string;
  timestamp: string;
  projectId: string;
  read: boolean;
}

export interface Workspace {
  id: string;
  name: string;
  ownerEmail: string;
  members: string[]; // List of emails
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  progress: number;
  status: 'todo' | 'in-progress' | 'completed';
}

interface DevCollabState {
  // Current User Profile
  user: UserProfile | null;
  setUser: (user: UserProfile) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;

  // Workspaces
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  createWorkspace: (name: string, email: string) => Workspace;
  inviteMember: (email: string) => void;

  // Projects
  projects: Project[];
  currentProject: Project | null;
  setCurrentProject: (project: Project | null) => void;
  createProject: (name: string) => Project | null;

  // Tasks
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  createTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'comments'>) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  moveTask: (taskId: string, targetStatus: Task['status']) => void;
  addTaskComment: (taskId: string, content: string) => void;

  // Snippets
  snippets: Snippet[];
  createSnippet: (snippetData: Omit<Snippet, 'id' | 'createdAt'>) => void;

  // Wiki Pages
  wikiPages: WikiPage[];
  createWikiPage: (title: string, content: string, projectId: string) => void;
  updateWikiPage: (pageId: string, content: string) => void;
  rollbackWikiPage: (pageId: string, versionNumber: number) => void;

  // Activity Feed
  activities: Activity[];
  logActivity: (projectId: string, action: string, type: Activity['type'], details: string) => void;

  // Notifications
  notifications: SystemNotification[];
  addNotification: (notification: Omit<SystemNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;

  // Subscription Plan
  plan: 'free' | 'pro';
  upgradeToPro: () => void;

  // Real-Time Socket Collaboration
  socket: Socket | null;
  presenceList: any[];
  initSocket: (projectId: string) => void;
  disconnectSocket: () => void;
}

// Helper to save to local storage
const saveToLocalStorage = (key: string, data: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

// Helper to load from local storage
const loadFromLocalStorage = (key: string, fallback: any) => {
  if (typeof window !== 'undefined') {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  }
  return fallback;
};

export const useStore = create<DevCollabState>((set, get) => ({
  user: loadFromLocalStorage('user_profile', {
    name: 'Sanjay Kumar',
    email: 'sanjay@devfusion.com',
    avatar: '',
    bio: 'Full Stack Engineer & Hackathon Enthusiast',
    skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'TailwindCSS'],
    githubLink: 'https://github.com/sanjay-kumar',
    role: 'owner',
  }),

  setUser: (user) => {
    set({ user });
    saveToLocalStorage('user_profile', user);
  },

  updateProfile: (profile) => {
    const updated = { ...get().user, ...profile } as UserProfile;
    set({ user: updated });
    saveToLocalStorage('user_profile', updated);
  },

  workspaces: loadFromLocalStorage('workspaces', [
    { id: 'w1', name: 'DevFusion Org', ownerEmail: 'sanjay@devfusion.com', members: ['sanjay@devfusion.com', 'priya@devfusion.com', 'amit@devfusion.com', 'rohan@devfusion.com'] }
  ]),

  currentWorkspace: loadFromLocalStorage('current_workspace', {
    id: 'w1', name: 'DevFusion Org', ownerEmail: 'sanjay@devfusion.com', members: ['sanjay@devfusion.com', 'priya@devfusion.com', 'amit@devfusion.com', 'rohan@devfusion.com']
  }),

  createWorkspace: (name, email) => {
    const newWs: Workspace = {
      id: `w_${Date.now()}`,
      name,
      ownerEmail: email,
      members: [email],
    };
    const workspaces = [...get().workspaces, newWs];
    set({ workspaces, currentWorkspace: newWs });
    saveToLocalStorage('workspaces', workspaces);
    saveToLocalStorage('current_workspace', newWs);
    return newWs;
  },

  inviteMember: (email) => {
    const currentWorkspace = get().currentWorkspace;
    if (currentWorkspace) {
      const updatedWs = {
        ...currentWorkspace,
        members: Array.from(new Set([...currentWorkspace.members, email])),
      };
      const workspaces = get().workspaces.map(w => w.id === currentWorkspace.id ? updatedWs : w);
      set({ workspaces, currentWorkspace: updatedWs });
      saveToLocalStorage('workspaces', workspaces);
      saveToLocalStorage('current_workspace', updatedWs);

      get().logActivity('global', `invited ${email}`, 'member', `Sent team invitation link to ${email}`);
    }
  },

  projects: loadFromLocalStorage('projects', [
    { id: '1', workspaceId: 'w1', name: 'DevCollab Platform', progress: 65, status: 'in-progress' },
    { id: '2', workspaceId: 'w1', name: 'API Gateway Service', progress: 45, status: 'in-progress' },
    { id: '3', workspaceId: 'w1', name: 'Developer Documentation Wiki', progress: 0, status: 'todo' },
  ]),

  currentProject: loadFromLocalStorage('current_project', null),

  setCurrentProject: (project) => {
    set({ currentProject: project });
    saveToLocalStorage('current_project', project);
  },

  createProject: (name) => {
    const ws = get().currentWorkspace;
    if (!ws) return null;

    // Check payment limit (Free Plan: Max 3 projects)
    const currentProjCount = get().projects.filter(p => p.workspaceId === ws.id).length;
    if (get().plan === 'free' && currentProjCount >= 3) {
      alert('❌ Project limit reached. Free workspaces are limited to 3 projects. Please upgrade to Pro.');
      return null;
    }

    const newProj: Project = {
      id: `p_${Date.now()}`,
      workspaceId: ws.id,
      name,
      progress: 0,
      status: 'todo',
    };

    const projects = [...get().projects, newProj];
    set({ projects });
    saveToLocalStorage('projects', projects);

    get().logActivity(newProj.id, `created project "${name}"`, 'member', `Project initialized inside ${ws.name}`);
    return newProj;
  },

  tasks: loadFromLocalStorage('tasks', [
    {
      id: 't1',
      projectId: '1',
      title: 'Implement Auth Session JWT',
      description: 'Configure NextAuth session models and JWT callback verification flows.',
      status: 'in-progress',
      priority: 'high',
      assignee: 'Sanjay',
      dueDate: '2026-05-30',
      labels: ['auth', 'backend'],
      attachments: [],
      comments: [
        { id: 'c1', user: 'Priya', content: 'Just pushed initial components directory.', timestamp: '2026-05-21T09:12:00Z' },
        { id: 'c2', user: 'Amit', content: 'Excellent work. Sanjay, can you check the auth tests?', timestamp: '2026-05-21T09:18:00Z' },
      ],
      createdAt: '2026-05-20T10:00:00Z',
    },
    {
      id: 't2',
      projectId: '1',
      title: 'Design Landing Page Hero',
      description: 'Create premium visual hero block with modern web animations and gradient typography.',
      status: 'done',
      priority: 'medium',
      assignee: 'Priya',
      dueDate: '2026-05-25',
      labels: ['design', 'frontend'],
      attachments: [],
      comments: [],
      createdAt: '2026-05-19T08:00:00Z',
    },
    {
      id: 't3',
      projectId: '1',
      title: 'Create DB Models & Schemas',
      description: 'Implement database models and schema relationships for User, Workspaces, and Tasks.',
      status: 'todo',
      priority: 'high',
      assignee: 'Amit',
      dueDate: '2026-05-28',
      labels: ['database', 'backend'],
      attachments: [],
      comments: [],
      createdAt: '2026-05-21T07:30:00Z',
    },
    {
      id: 't4',
      projectId: '1',
      title: 'Configure Vercel CD Pipeline',
      description: 'Hook up GitHub action webhooks to trigger continuous Vercel builds.',
      status: 'todo',
      priority: 'low',
      assignee: 'Rohan',
      dueDate: '2026-06-05',
      labels: ['devops'],
      attachments: [],
      comments: [],
      createdAt: '2026-05-21T08:45:00Z',
    },
    {
      id: 't5',
      projectId: '1',
      title: 'Fix Webhook Timeout Blocker',
      description: 'Solve HTTP 504 errors on automated callback webhook endpoint responses.',
      status: 'review',
      priority: 'high',
      assignee: 'Priya',
      dueDate: '2026-05-24',
      labels: ['bug', 'backend'],
      attachments: [],
      comments: [],
      createdAt: '2026-05-20T14:00:00Z',
    },
  ]),

  setTasks: (tasks) => {
    set({ tasks });
    saveToLocalStorage('tasks', tasks);
  },

  createTask: (taskData) => {
    const newTask: Task = {
      ...taskData,
      id: `t_${Date.now()}`,
      comments: [],
      createdAt: new Date().toISOString(),
    };

    const tasks = [...get().tasks, newTask];
    set({ tasks });
    saveToLocalStorage('tasks', tasks);

    // Sync via socket
    const socket = get().socket;
    const userProfile = get().user;
    if (socket && userProfile) {
      socket.emit('task:update', {
        projectId: newTask.projectId,
        task: newTask,
        action: 'created task',
        userName: userProfile.name,
      });
    }

    get().logActivity(newTask.projectId, `created task "${newTask.title}"`, 'task', `Assigned to: ${newTask.assignee}`);
  },

  updateTask: (taskId, updates) => {
    const tasks = get().tasks.map(t => t.id === taskId ? { ...t, ...updates } : t);
    set({ tasks });
    saveToLocalStorage('tasks', tasks);

    const updatedTask = tasks.find(t => t.id === taskId);
    if (updatedTask) {
      // Sync via socket
      const socket = get().socket;
      const userProfile = get().user;
      if (socket && userProfile) {
        socket.emit('task:update', {
          projectId: updatedTask.projectId,
          task: updatedTask,
          action: 'updated task details',
          userName: userProfile.name,
        });
      }
    }
  },

  moveTask: (taskId, targetStatus) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) return;

    const oldStatus = task.status;
    const tasks = get().tasks.map(t => t.id === taskId ? { ...t, status: targetStatus } : t);
    set({ tasks });
    saveToLocalStorage('tasks', tasks);

    const userProfile = get().user;
    const socket = get().socket;
    
    // Sync via socket
    if (socket && userProfile) {
      socket.emit('task:update', {
        projectId: task.projectId,
        task: { ...task, status: targetStatus },
        action: `moved task from ${oldStatus} to ${targetStatus}`,
        userName: userProfile.name,
      });
    }

    // Log Activity
    get().logActivity(
      task.projectId,
      `moved task "${task.title}"`,
      'task',
      `Shifted column: ${oldStatus} → ${targetStatus}`
    );
  },

  addTaskComment: (taskId, content) => {
    const userProfile = get().user;
    if (!userProfile) return;

    const newComment: TaskComment = {
      id: `c_${Date.now()}`,
      user: userProfile.name,
      content,
      timestamp: new Date().toISOString(),
    };

    const tasks = get().tasks.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          comments: [...t.comments, newComment],
        };
      }
      return t;
    });

    set({ tasks });
    saveToLocalStorage('tasks', tasks);

    const task = tasks.find(t => t.id === taskId);
    if (task) {
      // Sync via socket
      const socket = get().socket;
      if (socket) {
        socket.emit('comment:add', {
          projectId: task.projectId,
          taskId,
          comment: newComment,
          userName: userProfile.name,
        });
      }

      get().logActivity(task.projectId, `commented on "${task.title}"`, 'comment', `"${content.substring(0, 30)}..."`);
    }
  },

  snippets: loadFromLocalStorage('snippets', [
    {
      id: 's1',
      projectId: '1',
      title: 'Debounce Utility Hook',
      language: 'typescript',
      code: `import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}`,
      tags: ['hooks', 'performance'],
      description: 'Limits the rate at which a function can fire, highly useful for search bars and typing events.',
      createdAt: '2026-05-21T04:00:00Z',
    },
  ]),

  createSnippet: (snippetData) => {
    const newSnippet: Snippet = {
      ...snippetData,
      id: `s_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const snippets = [...get().snippets, newSnippet];
    set({ snippets });
    saveToLocalStorage('snippets', snippets);

    const socket = get().socket;
    const userProfile = get().user;
    if (socket && userProfile) {
      socket.emit('snippet:add', {
        projectId: newSnippet.projectId,
        snippet: newSnippet,
        userName: userProfile.name,
      });
    }

    get().logActivity(newSnippet.projectId, `created snippet "${newSnippet.title}"`, 'snippet', `Language: ${newSnippet.language}`);
  },

  wikiPages: loadFromLocalStorage('wiki_pages', [
    {
      id: 'w_page_1',
      projectId: '1',
      title: 'Project Architecture & Setup',
      content: `# DevCollab Architecture Specifications

This wiki lists standard operations guidelines for setting up project architectures.

## Development Setup
1. Clone repository
2. Install packages: \`npm install\`
3. Set environment parameters inside \`.env.local\`
4. Run: \`npm run dev\`

## Database Schema
We run on a multi-tenant MongoDB structure. Each document is bound to a workspace identifier.
`,
      history: [
        { version: 1, content: '# DevCollab Architecture Specifications\n\nInitial draft of project details.', updatedAt: '2026-05-20T09:00:00Z', updatedBy: 'Priya' }
      ],
      updatedAt: '2026-05-21T09:00:00Z',
      updatedBy: 'Sanjay',
    },
  ]),

  createWikiPage: (title, content, projectId) => {
    const userProfile = get().user;
    const author = userProfile ? userProfile.name : 'Unknown';

    const newPage: WikiPage = {
      id: `wiki_${Date.now()}`,
      projectId,
      title,
      content,
      history: [{ version: 1, content, updatedAt: new Date().toISOString(), updatedBy: author }],
      updatedAt: new Date().toISOString(),
      updatedBy: author,
    };

    const wikiPages = [...get().wikiPages, newPage];
    set({ wikiPages });
    saveToLocalStorage('wiki_pages', wikiPages);

    const socket = get().socket;
    if (socket && userProfile) {
      socket.emit('wiki:update', {
        projectId,
        pageId: newPage.id,
        title: newPage.title,
        userName: userProfile.name,
      });
    }

    get().logActivity(projectId, `created wiki page "${title}"`, 'wiki', `Drafted by: ${author}`);
  },

  updateWikiPage: (pageId, content) => {
    const userProfile = get().user;
    const author = userProfile ? userProfile.name : 'Unknown';

    const wikiPages = get().wikiPages.map(page => {
      if (page.id === pageId) {
        const nextVersion = page.history.length + 1;
        const newHistory = [
          ...page.history,
          { version: nextVersion, content, updatedAt: new Date().toISOString(), updatedBy: author }
        ];

        return {
          ...page,
          content,
          history: newHistory,
          updatedAt: new Date().toISOString(),
          updatedBy: author,
        };
      }
      return page;
    });

    set({ wikiPages });
    saveToLocalStorage('wiki_pages', wikiPages);

    const page = wikiPages.find(p => p.id === pageId);
    if (page) {
      const socket = get().socket;
      if (socket && userProfile) {
        socket.emit('wiki:update', {
          projectId: page.projectId,
          pageId,
          title: page.title,
          userName: userProfile.name,
        });
      }

      get().logActivity(page.projectId, `updated wiki page "${page.title}"`, 'wiki', `New version: v${page.history.length}`);
    }
  },

  rollbackWikiPage: (pageId, versionNumber) => {
    const wikiPages = get().wikiPages.map(page => {
      if (page.id === pageId) {
        const version = page.history.find(h => h.version === versionNumber);
        if (version) {
          return {
            ...page,
            content: version.content,
            updatedAt: new Date().toISOString(),
            updatedBy: `${get().user?.name || 'User'} (rolled back to v${versionNumber})`,
          };
        }
      }
      return page;
    });

    set({ wikiPages });
    saveToLocalStorage('wiki_pages', wikiPages);
  },

  activities: loadFromLocalStorage('activities', [
    { id: 'a1', projectId: '1', userName: 'Priya', action: 'created task "Design Landing Page Hero"', type: 'task', details: 'Assigned to: Priya', timestamp: '2026-05-19T08:00:00Z' },
    { id: 'a2', projectId: '1', userName: 'Sanjay', action: 'moved task "Design Landing Page Hero"', type: 'task', details: 'Shifted column: in-progress → done', timestamp: '2026-05-21T09:00:00Z' },
  ]),

  logActivity: (projectId, action, type, details) => {
    const userProfile = get().user;
    if (!userProfile) return;

    const newActivity: Activity = {
      id: `act_${Date.now()}`,
      projectId,
      userName: userProfile.name,
      action,
      type,
      details,
      timestamp: new Date().toISOString(),
    };

    const activities = [newActivity, ...get().activities];
    set({ activities });
    saveToLocalStorage('activities', activities);
  },

  notifications: loadFromLocalStorage('notifications', [
    { id: 'n1', type: 'task', message: 'Riya assigned task "Implement Auth Session JWT" to you', timestamp: '2026-05-21T08:00:00Z', projectId: '1', read: false },
    { id: 'n2', type: 'mention', message: 'Amit mentioned you in comment: "Sanjay, can you check the auth tests?"', timestamp: '2026-05-21T09:18:00Z', projectId: '1', read: false },
  ]),

  addNotification: (notification) => {
    const newNotif: SystemNotification = {
      ...notification,
      id: `notif_${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
    };

    const notifications = [newNotif, ...get().notifications];
    set({ notifications });
    saveToLocalStorage('notifications', notifications);
  },

  markAllNotificationsRead: () => {
    const notifications = get().notifications.map(n => ({ ...n, read: true }));
    set({ notifications });
    saveToLocalStorage('notifications', notifications);
  },

  deleteNotification: (id) => {
    const notifications = get().notifications.filter(n => n.id !== id);
    set({ notifications });
    saveToLocalStorage('notifications', notifications);
  },

  plan: loadFromLocalStorage('plan', 'free'),

  upgradeToPro: () => {
    set({ plan: 'pro' });
    saveToLocalStorage('plan', 'pro');
  },

  // Socket Connection Actions
  socket: null,
  presenceList: [],

  initSocket: (projectId) => {
    const currentSocket = get().socket;
    if (currentSocket) return;

    const userProfile = get().user;
    if (!userProfile) return;

    const socketUrl = 'http://localhost:3001';
    const newSocket = io(socketUrl);

    newSocket.on('connect', () => {
      console.log('Connected to collaboration socket server.');
      
      // Register presence details
      newSocket.emit('user:join', {
        userId: userProfile.email,
        userName: userProfile.name,
        projectId,
        role: userProfile.role
      });
    });

    // Handle incoming presence updates
    newSocket.on('presence:list', (list) => {
      set({ presenceList: list });
    });

    // Handle task synchronization
    newSocket.on('task:updated', ({ task, action, userName }) => {
      const currentTasks = get().tasks;
      const exists = currentTasks.find(t => t.id === task.id);
      
      let updatedTasks;
      if (exists) {
        updatedTasks = currentTasks.map(t => t.id === task.id ? task : t);
      } else {
        updatedTasks = [...currentTasks, task];
      }
      
      set({ tasks: updatedTasks });
      saveToLocalStorage('tasks', updatedTasks);

      // Add activity
      const activity: Activity = {
        id: `act_${Date.now()}`,
        projectId,
        userName,
        action,
        type: 'task',
        details: `Sync update via Socket`,
        timestamp: new Date().toISOString()
      };
      set({ activities: [activity, ...get().activities] });
    });

    // Handle comment synchronization
    newSocket.on('comment:added', ({ taskId, comment }) => {
      const updatedTasks = get().tasks.map(t => {
        if (t.id === taskId) {
          const comments = t.comments || [];
          if (!comments.find(c => c.id === comment.id)) {
            return { ...t, comments: [...comments, comment] };
          }
        }
        return t;
      });
      set({ tasks: updatedTasks });
      saveToLocalStorage('tasks', updatedTasks);
    });

    // Handle wiki page sync
    newSocket.on('wiki:updated', (data) => {
      // Refresh or request wiki details if needed
      // For simplicity, we can reload wiki list
    });

    // Handle snippet sync
    newSocket.on('snippet:added', ({ snippet }) => {
      const currentSnippets = get().snippets;
      if (!currentSnippets.find(s => s.id === snippet.id)) {
        const updated = [...currentSnippets, snippet];
        set({ snippets: updated });
        saveToLocalStorage('snippets', updated);
      }
    });

    // Handle new notification
    newSocket.on('notification:new', (notif) => {
      // Check if it is a mention targeted to this user
      if (notif.type === 'mention') {
        const usernameWithoutSpaces = userProfile.name.replace(/\s+/g, '');
        if (notif.targetUser.toLowerCase() !== usernameWithoutSpaces.toLowerCase()) {
          // Not for us
          return;
        }
      }
      
      const newNotif: SystemNotification = {
        id: notif.id,
        type: notif.type,
        message: notif.message,
        projectId: notif.projectId,
        timestamp: notif.timestamp,
        read: false
      };
      set({ notifications: [newNotif, ...get().notifications] });
      saveToLocalStorage('notifications', [newNotif, ...get().notifications]);
    });

    set({ socket: newSocket });
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null, presenceList: [] });
    }
  }
}));
