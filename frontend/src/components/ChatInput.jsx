import { useState, useRef, useEffect } from 'react';
import { Send, Square, Paperclip } from 'lucide-react';

const MODEL_OPTIONS = [
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
  { value: 'gpt-4o', label: 'GPT-4o' },
  { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
];

export default function ChatInput({ onSend, isLoading, onStop, selectedModel, onModelChange }) {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [input]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-gray-800 bg-[#111111] px-4 py-3">
      {/* Suggestion pills */}
      <div className="flex gap-2 mb-3 flex-wrap">
        {[
          '🧮 Calculate 15% tip on $85',
          '🌤️ Weather in Tokyo',
          '🔍 Latest AI news',
          '🕐 Current time in NYC',
        ].map((s) => (
          <button
            key={s}
            onClick={() => { setInput(s.slice(3)); }}
            className="text-xs px-3 py-1 rounded-full bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white transition-colors"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input area */}
      <div className="flex items-end gap-2 bg-[#1a1a1a] border border-gray-700 rounded-2xl px-4 py-3 focus-within:border-indigo-500 transition-colors">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything... (Shift+Enter for new line)"
          rows={1}
          className="flex-1 bg-transparent text-gray-100 placeholder-gray-600 text-sm resize-none outline-none leading-relaxed min-h-[24px]"
        />
        <div className="flex items-center gap-2 shrink-0">
          {/* Model selector */}
          <select
            value={selectedModel}
            onChange={(e) => onModelChange(e.target.value)}
            className="text-xs bg-gray-800 text-gray-400 rounded-lg px-2 py-1.5 border border-gray-700 outline-none focus:border-indigo-500 cursor-pointer"
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>

          {/* Send / Stop button */}
          {isLoading ? (
            <button
              onClick={onStop}
              className="p-2 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors"
              title="Stop generating"
            >
              <Square size={16} fill="white" />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-700 disabled:text-gray-500 text-white transition-colors"
              title="Send message"
            >
              <Send size={16} />
            </button>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-700 text-center mt-2">
        AI Agent can make mistakes. Verify important information.
      </p>
    </div>
  );
}

