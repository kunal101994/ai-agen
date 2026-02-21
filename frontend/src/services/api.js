import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Conversations
export const getConversations = () => api.get('/conversations');
export const getConversation = (id) => api.get(`/conversations/${id}`);
export const createConversation = (data) => api.post('/conversations', data);
export const updateConversation = (id, data) => api.patch(`/conversations/${id}`, data);
export const deleteConversation = (id) => api.delete(`/conversations/${id}`);

// Streaming chat via SSE
export const streamChat = (conversationId, message, model, callbacks) => {
  const { onContent, onToolExecuting, onToolResult, onDone, onError } = callbacks;

  const ctrl = new AbortController();

  fetch(`/api/chat/stream/${conversationId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, model }),
    signal: ctrl.signal,
  }).then(async (res) => {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      let currentEvent = null;
      for (const line of lines) {
        if (line.startsWith('event: ')) {
          currentEvent = line.slice(7).trim();
        } else if (line.startsWith('data: ') && currentEvent) {
          try {
            const data = JSON.parse(line.slice(6));
            if (currentEvent === 'content') onContent?.(data.content);
            if (currentEvent === 'tool_executing') onToolExecuting?.(data);
            if (currentEvent === 'tool_result') onToolResult?.(data);
            if (currentEvent === 'done') onDone?.(data);
            if (currentEvent === 'error') onError?.(data.message);
          } catch {}
          currentEvent = null;
        }
      }
    }
  }).catch((err) => {
    if (err.name !== 'AbortError') onError?.(err.message);
  });

  return () => ctrl.abort();
};

export default api;

