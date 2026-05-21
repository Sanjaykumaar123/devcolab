'use client';

import { ArrowLeft, Bell, Trash2, CheckCircle, AlertTriangle, MessageSquare, Info } from 'lucide-react';
import Link from 'next/link';
import { useStore, SystemNotification } from '@/lib/store';

export default function NotificationsView() {
  const { notifications, markAllNotificationsRead, deleteNotification } = useStore();

  const handleClearAll = () => {
    notifications.forEach((n) => deleteNotification(n.id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'member':
        return <CheckCircle className="text-green-400 shrink-0" size={20} />;
      case 'mention':
        return <AlertTriangle className="text-pink-400 shrink-0 animate-pulse" size={20} />;
      case 'task':
        return <MessageSquare className="text-cyan-400 shrink-0" size={20} />;
      default:
        return <Info className="text-purple-400 shrink-0" size={20} />;
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.round(diffMs / 60000);
      const diffHours = Math.round(diffMs / 3600000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch (e) {
      return 'Recent';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] to-[#1a0a3d] p-8 text-white">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Link href="/workspace" className="p-2 hover:bg-white/10 rounded-lg transition text-gray-300 hover:text-white">
              <ArrowLeft size={24} />
            </Link>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2">
                🔔 System Alert Logs
              </h1>
              <p className="text-gray-400 text-sm mt-1">Track commits, peer notifications, and AI team analytics</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={markAllNotificationsRead}
              className="px-4 py-2.5 rounded-lg border border-white/10 hover:bg-white/5 text-xs text-gray-300 font-semibold transition"
            >
              Mark All Read
            </button>
            <button
              onClick={handleClearAll}
              className="px-4 py-2.5 rounded-lg bg-pink-600/20 text-pink-300 hover:bg-pink-600/30 border border-pink-500/20 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <Trash2 size={14} /> Clear All
            </button>
          </div>
        </div>

        {/* Alerts List */}
        {notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((alert) => (
              <div
                key={alert.id}
                className={`glass rounded-2xl p-5 border transition flex items-start gap-4 relative overflow-hidden ${
                  !alert.read
                    ? 'border-purple-500/30 bg-purple-500/5'
                    : 'border-white/5 hover:border-white/10'
                }`}
              >
                {!alert.read && (
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-purple-500 to-cyan-500"></div>
                )}
                
                {getIcon(alert.type)}

                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                    <h3 className="font-bold text-sm text-white flex items-center gap-2">
                      {alert.type.toUpperCase()}: Alert
                      {!alert.read && (
                        <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
                      )}
                    </h3>
                    <span className="text-[10px] text-gray-500 font-mono">{formatTime(alert.timestamp)}</span>
                  </div>
                  <p className="text-gray-300 text-xs leading-relaxed max-w-2xl">{alert.message}</p>
                </div>

                <button
                  onClick={() => deleteNotification(alert.id)}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-gray-500 hover:text-white transition"
                  title="Delete Alert"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass rounded-2xl border border-white/10 p-12 text-center max-w-md mx-auto mt-12">
            <Bell size={48} className="mx-auto mb-4 text-purple-400 opacity-60" />
            <h3 className="text-lg font-bold text-white mb-1">Inbox completely clear!</h3>
            <p className="text-gray-400 text-xs leading-normal">
              You are all caught up. New team activities and AI assessments will appear here as they occur.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
