import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import ToolCallDisplay from './ToolCallDisplay.jsx';

export default function MessageBubble({ message, isStreaming, streamingTools }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';

  const copyText = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (message.role === 'tool') return null;

  return (
    <div className={`flex gap-3 py-4 px-2 group ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
          <Bot size={16} className="text-white" />
        </div>
      )}

      <div className={`flex flex-col max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        {/* Role label */}
        <span className="text-xs text-gray-500 mb-1 px-1">
          {isUser ? 'You' : 'AI Agent'}
        </span>

        {/* Message box */}
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? 'bg-indigo-600 text-white rounded-tr-sm'
              : 'bg-[#1a1a1a] border border-gray-800 text-gray-100 rounded-tl-sm'
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div>
              {/* Streaming tool calls */}
              {isStreaming && streamingTools?.map((tool, i) => (
                <ToolCallDisplay
                  key={i}
                  toolName={tool.toolName}
                  args={tool.args}
                  result={tool.result}
                  isExecuting={!tool.result}
                />
              ))}

              {/* Content */}
              {message.content && (
                <div className={`markdown-content ${isStreaming && !message.content ? 'typing-cursor' : ''}`}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.content + (isStreaming ? '' : '')}
                  </ReactMarkdown>
                  {isStreaming && <span className="typing-cursor" />}
                </div>
              )}

              {/* Empty streaming state */}
              {isStreaming && !message.content && streamingTools?.length === 0 && (
                <span className="typing-cursor text-gray-400 text-sm">Thinking</span>
              )}
            </div>
          )}
        </div>

        {/* Copy button */}
        {isAssistant && !isStreaming && message.content && (
          <button
            onClick={copyText}
            className="mt-1 px-2 py-0.5 text-xs text-gray-600 hover:text-gray-400 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        )}
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center shrink-0 mt-0.5">
          <User size={16} className="text-gray-300" />
        </div>
      )}
    </div>
  );
}

