const http = require('http');
const { Server } = require('socket.io');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('DevCollab Socket.IO Server is running\n');
});

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Store of active users by socket id
// { socketId: { userId, userName, projectId, viewingTaskId, role } }
const activeUsers = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // When a user registers their presence
  socket.on('user:join', ({ userId, userName, projectId, role }) => {
    socket.join(`project:${projectId}`);
    
    activeUsers.set(socket.id, {
      userId,
      userName,
      projectId,
      viewingTaskId: null,
      role: role || 'member'
    });

    console.log(`${userName} joined project:${projectId}`);
    broadcastPresence(projectId);
  });

  // When a user views a specific task
  socket.on('task:viewing', ({ taskId, projectId }) => {
    const user = activeUsers.get(socket.id);
    if (user) {
      user.viewingTaskId = taskId;
      broadcastPresence(projectId);
    }
  });

  // When a user stops viewing a task
  socket.on('task:unviewing', ({ projectId }) => {
    const user = activeUsers.get(socket.id);
    if (user) {
      user.viewingTaskId = null;
      broadcastPresence(projectId);
    }
  });

  // When a task is updated or moved
  socket.on('task:update', (data) => {
    // data: { projectId, task, action, userName }
    const { projectId, task, action, userName } = data;
    socket.to(`project:${projectId}`).emit('task:updated', { task, action, userName });
    
    // Create activity and notification triggers
    const notification = {
      id: Math.random().toString(36).substring(7),
      type: 'task',
      message: `${userName} ${action}: "${task.title}"`,
      timestamp: new Date(),
      projectId,
      read: false
    };
    
    socket.to(`project:${projectId}`).emit('notification:new', notification);
  });

  // When a task comment is added with potential @mention
  socket.on('comment:add', (data) => {
    // data: { projectId, taskId, comment, userName }
    const { projectId, taskId, comment, userName } = data;
    socket.to(`project:${projectId}`).emit('comment:added', { taskId, comment });

    // Handle @mentions
    const mentions = comment.content.match(/@(\w+)/g);
    if (mentions) {
      mentions.forEach(mention => {
        const mentionedUser = mention.substring(1); // remove @
        // Broadcast notification for the @mentioned user
        io.to(`project:${projectId}`).emit('notification:new', {
          id: Math.random().toString(36).substring(7),
          type: 'mention',
          targetUser: mentionedUser,
          message: `${userName} mentioned you in a comment: "${comment.content.substring(0, 40)}..."`,
          timestamp: new Date(),
          projectId,
          taskId,
          read: false
        });
      });
    }
  });

  // When a wiki page is updated
  socket.on('wiki:update', (data) => {
    // data: { projectId, pageId, title, userName }
    const { projectId, pageId, title, userName } = data;
    socket.to(`project:${projectId}`).emit('wiki:updated', data);

    socket.to(`project:${projectId}`).emit('notification:new', {
      id: Math.random().toString(36).substring(7),
      type: 'wiki',
      message: `${userName} updated the wiki page: "${title}"`,
      timestamp: new Date(),
      projectId,
      read: false
    });
  });

  // When a code snippet is added
  socket.on('snippet:add', (data) => {
    // data: { projectId, snippet, userName }
    const { projectId, snippet, userName } = data;
    socket.to(`project:${projectId}`).emit('snippet:added', data);

    socket.to(`project:${projectId}`).emit('notification:new', {
      id: Math.random().toString(36).substring(7),
      type: 'snippet',
      message: `${userName} added code snippet: "${snippet.title}"`,
      timestamp: new Date(),
      projectId,
      read: false
    });
  });

  // Disconnection handler
  socket.on('disconnect', () => {
    const user = activeUsers.get(socket.id);
    if (user) {
      const { projectId, userName } = user;
      activeUsers.delete(socket.id);
      console.log(`${userName} disconnected`);
      broadcastPresence(projectId);
    }
  });
});

// Helper to broadcast presence list for a project
function broadcastPresence(projectId) {
  const usersInProject = [];
  activeUsers.forEach((user, socketId) => {
    if (user.projectId === projectId) {
      usersInProject.push({
        socketId,
        userId: user.userId,
        userName: user.userName,
        viewingTaskId: user.viewingTaskId,
        role: user.role
      });
    }
  });

  io.to(`project:${projectId}`).emit('presence:list', usersInProject);
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.IO Server listening on port ${PORT}`);
});
