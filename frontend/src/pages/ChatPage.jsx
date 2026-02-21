import { useState, useEffect, useRef, useCallback } from 'react';
import MessageBubble from '../components/MessageBubble.jsx';
import ChatInput from '../components/ChatInput.jsx';
import WelcomeScreen from '../components/WelcomeScreen.jsx';
import {
  getConversation, createConversation, updateConversation, streamChat,
} from '../services/api.js';
import { AlertCircle } from 'lucide-react';

export default function ChatPage({ conversationId, onConversationCreated, onConversationUpdated }) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [model, setModel] = useState('gpt-4o-mini');
  const [streamingMessage, setStreamingMessage] = useState(null);
  const [streamingTools, setStreamingTools] = useState([]);
  const bottomRef = useRef(null);
  const stopRef = useRef(null);

  useEffect(() => {
    if (conversationId) loadConversation();
    else { setMessages([]); setError(null); }
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage]);

  const loadConversation = async () => {
    try {
      const { data } = await getConversation(conversationId);
      setMessages(data.messages.filter((m) => m.role !== 'tool'));
      setModel(data.model || 'gpt-4o-mini');
      setError(null);
    } catch (err) {
      setError('Failed to load conversation');
    }
  };

  const handleSend = useCallback(async (text) => {
    setError(null);
    setIsLoading(true);
    setStreamingTools([]);

    // Optimistically add user message
    const userMsg = { role: 'user', content: text, _id: Date.now() };
    setMessages((prev) => [...prev, userMsg]);

    // Create conversation if new
    let convId = conversationId;
    if (!convId) {
      const { data } = await createConversation({ title: text.slice(0, 50), model });
      convId = data._id;
      onConversationCreated?.(data);
    }

    // Init streaming assistant message
    const assistantMsg = { role: 'assistant', content: '', _id: `stream-${Date.now()}` };
    setStreamingMessage(assistantMsg);

    const tools = [];

    stopRef.current = streamChat(convId, text, model, {
      onContent: (chunk) => {
        setStreamingMessage((prev) => ({ ...prev, content: (prev?.content || '') + chunk }));
      },
      onToolExecuting: ({ toolName, args }) => {
        tools.push({ toolName, args, result: null });
        setStreamingTools([...tools]);
      },
      onToolResult: ({ toolName, result, toolCallId }) => {
        const idx = tools.findLastIndex((t) => t.toolName === toolName && !t.result);
        if (idx >= 0) tools[idx] = { ...tools[idx], result, toolCallId };
        setStreamingTools([...tools]);
      },
      onDone: async ({ conversationId: cid }) => {
        setStreamingMessage(null);
        setStreamingTools([]);
        setIsLoading(false);
        await loadConversation();
        if (!conversationId) onConversationUpdated?.(cid);
      },
      onError: (msg) => {
        setError(msg || 'Something went wrong');
        setStreamingMessage(null);
        setStreamingTools([]);
        setIsLoading(false);
      },
    });
  }, [conversationId, model]);

  const handleStop = () => {
    stopRef.current?.();
    setIsLoading(false);
    setStreamingMessage(null);
    setStreamingTools([]);
  };

  const displayMessages = [...messages];
  if (streamingMessage) displayMessages.push(streamingMessage);

  const showWelcome = !conversationId && messages.length === 0 && !isLoading;

  return (
    <div className="flex flex-col h-full bg-[#0f0f0f]">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-800 bg-[#111111]">
        <div>
          <h2 className="text-sm font-semibold text-white">
            {conversationId ? 'Conversation' : 'New Chat'}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Model: {model}</p>
        </div>
        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-indigo-400">
            <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            Agent is thinking...
          </div>
        )}
      </div>

      {/* Messages */}
      {showWelcome ? (
        <WelcomeScreen onExampleClick={handleSend} />
      ) : (
        <div className="flex-1 overflow-y-auto px-4">
          <div className="max-w-3xl mx-auto">
            {displayMessages.map((msg, i) => (
              <MessageBubble
                key={msg._id || i}
                message={msg}
                isStreaming={msg === streamingMessage}
                streamingTools={msg === streamingMessage ? streamingTools : []}
              />
            ))}
            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm py-3 px-4 bg-red-400/10 rounded-xl my-2">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>
      )}

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        isLoading={isLoading}
        onStop={handleStop}
        selectedModel={model}
        onModelChange={setModel}
      />
    </div>
  );
}

