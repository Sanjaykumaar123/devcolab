'use client';

import { useState } from 'react';
import { ArrowLeft, Search, Plus, Filter, Calendar, FolderGit2, Users, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useStore, Project, Task } from '@/lib/store';

export default function ProjectsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  // Zustand Store
  const { projects, tasks, createProject, currentWorkspace } = useStore();

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const project = createProject(newProjectName);
    if (project) {
      setNewProjectName('');
      setShowProjectModal(false);
    }
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] to-[#1a0a3d] p-8 text-foreground">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Link href="/workspace" className="p-2 hover:bg-white/10 rounded-lg transition text-gray-300 hover:text-white">
              <ArrowLeft size={24} />
            </Link>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                📁 Projects Hub
              </h1>
              <p className="text-gray-400 text-sm mt-1">Manage, build, and deploy your team's codebases</p>
            </div>
          </div>
          <button
            onClick={() => setShowProjectModal(true)}
            className="px-5 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:opacity-90 transition flex items-center gap-2 shadow-lg shadow-purple-900/30 text-sm"
          >
            <Plus size={18} />
            New Project
          </button>
        </div>

        {/* Filter controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="relative col-span-2">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search projects by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 transition focus:ring-2 focus:ring-cyan-500/20 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-cyan-500 cursor-pointer appearance-none text-sm font-semibold"
              >
                <option value="all" className="bg-[#0f0f23]">All Statuses</option>
                <option value="todo" className="bg-[#0f0f23]">To Do</option>
                <option value="in-progress" className="bg-[#0f0f23]">In Progress</option>
                <option value="completed" className="bg-[#0f0f23]">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((project) => {
              const projectTasks = tasks.filter((t) => t.projectId === project.id);
              const completedTasks = projectTasks.filter((t) => t.status === 'done').length;
              const overdueTasks = projectTasks.filter((t) => t.status !== 'done' && t.priority === 'P0').length;
              const progressPercent = projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;

              return (
                <Link
                  key={project.id}
                  href={`/workspace/projects/${project.id}`}
                  className="glass rounded-2xl p-6 border border-white/5 hover:border-purple-500/30 hover:bg-white/5 transition duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden text-white"
                >
                  {/* Visual Accent */}
                  <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-purple-500 to-cyan-500 opacity-70"></div>

                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition pl-2">
                        {project.name}
                      </h3>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold uppercase ${
                          project.status === 'completed'
                            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                            : project.status === 'todo'
                            ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                            : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <p className="text-gray-400 text-xs mb-6 pl-2 leading-relaxed line-clamp-2">
                      Active workspace project allocated inside Org: {currentWorkspace?.name || 'DevCollab'}
                    </p>

                    {/* Tech stack badges */}
                    <div className="flex flex-wrap gap-2 mb-6 pl-2">
                      {['Next.js', 'TypeScript', 'Zustand', 'Gemini AI'].map((tech, i) => (
                        <span key={i} className="text-[10px] uppercase font-mono px-2 py-0.5 bg-white/5 rounded border border-white/10 text-cyan-300">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    {/* Progress bar */}
                    <div className="pl-2 mb-4">
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="text-gray-400">Completion Progress</span>
                        <span className="font-semibold text-white">{progressPercent}%</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-2 border border-white/5">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-cyan-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${progressPercent}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Footer stats */}
                    <div className="border-t border-white/10 pt-4 mt-2 pl-2 flex justify-between items-center text-xs text-gray-400">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <FolderGit2 size={14} />
                          <strong>{projectTasks.length}</strong> tasks
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={14} />
                          <strong>{currentWorkspace ? currentWorkspace.members.length : 1}</strong> devs
                        </span>
                      </div>
                      
                      {overdueTasks > 0 && (
                        <span className="flex items-center gap-1.5 text-pink-400 font-semibold animate-pulse">
                          <AlertCircle size={14} />
                          {overdueTasks} blocker{overdueTasks > 1 ? 's' : ''}
                        </span>
                      )}

                      {overdueTasks === 0 && (
                        <span className="flex items-center gap-1 text-cyan-400 font-semibold">
                          <Calendar size={14} />
                          Active Sprint
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="glass rounded-2xl border border-white/10 p-12 text-center max-w-lg mx-auto mt-12 text-white">
            <FolderGit2 size={48} className="mx-auto mb-4 text-purple-400 opacity-60 animate-bounce" />
            <h3 className="text-xl font-bold text-white mb-2">No projects found</h3>
            <p className="text-gray-400 text-sm">
              We couldn't find any projects matching your search filter. Try creating a new project.
            </p>
          </div>
        )}
      </div>

      {/* CREATE PROJECT MODAL */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12122b] border border-white/10 rounded-2xl w-full max-w-md p-6 relative">
            <h3 className="text-xl font-bold mb-4 text-white">Create Workspace Project</h3>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Next.js Landing Site"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white text-sm"
                />
              </div>
              
              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-lg text-sm font-semibold hover:opacity-95 transition text-white"
                >
                  Initialize Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
