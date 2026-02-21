import { useState } from 'react';
import {
  Plus, MessageSquare, Trash2, Bot, ChevronLeft, ChevronRight, Pencil,
} from 'lucide-react';

export default function Sidebar({
  conversations, activeId, onSelect, onNew, onDelete, onRename, collapsed, onToggle,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const startEdit = (e, conv) => {
    e.stopPropagation();
    setEditingId(conv._id);
    setEditTitle(conv.title);
  };

  const submitEdit = (id) => {
    if (editTitle.trim()) onRename(id, editTitle.trim());
    setEditingId(null);
  };

  return (
    <div
      className={`flex flex-col bg-[#111111] border-r border-gray-800 transition-all duration-300 ${
        collapsed ? 'w-14' : 'w-64'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-800">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Bot size={22} className="text-indigo-400" />
            <span className="font-semibold text-white text-sm">AI Agent</span>
          </div>
        )}
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors ml-auto"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* New Chat */}
      <div className="p-2">
        <button
          onClick={onNew}
          className={`w-full flex items-center gap-2 p-2.5 rounded-lg text-gray-300 hover:text-white hover:bg-indigo-600 transition-all text-sm font-medium ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <Plus size={16} />
          {!collapsed && 'New Chat'}
        </button>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {!collapsed &&
          conversations.map((conv) => (
            <div
              key={conv._id}
              onClick={() => onSelect(conv._id)}
              className={`group flex items-center gap-2 p-2.5 rounded-lg cursor-pointer transition-all text-sm ${
                activeId === conv._id
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <MessageSquare size={14} className="shrink-0" />
              <div className="flex-1 min-w-0">
                {editingId === conv._id ? (
                  <input
                    autoFocus
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onBlur={() => submitEdit(conv._id)}
                    onKeyDown={(e) => e.key === 'Enter' && submitEdit(conv._id)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full bg-gray-700 text-white rounded px-1 text-xs outline-none"
                  />
                ) : (
                  <span className="truncate block text-xs">{conv.title}</span>
                )}
              </div>
              <div className="hidden group-hover:flex items-center gap-1">
                <button
                  onClick={(e) => startEdit(e, conv)}
                  className="p-0.5 hover:text-indigo-400 transition-colors"
                >
                  <Pencil size={11} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(conv._id); }}
                  className="p-0.5 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          ))}
        {collapsed && (
          <div className="flex flex-col items-center gap-1 mt-1">
            {conversations.slice(0, 8).map((conv) => (
              <button
                key={conv._id}
                onClick={() => onSelect(conv._id)}
                title={conv.title}
                className={`p-2 rounded-lg transition-colors ${
                  activeId === conv._id ? 'bg-gray-700 text-white' : 'text-gray-500 hover:bg-gray-800'
                }`}
              >
                <MessageSquare size={14} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {!collapsed && (
        <div className="p-3 border-t border-gray-800 text-xs text-gray-600 text-center">
          Powered by OpenAI GPT-4
        </div>
      )}
    </div>
  );
}

