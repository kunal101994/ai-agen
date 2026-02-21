import Conversation from '../models/Conversation.js';
import { runAgent } from '../services/agentService.js';

// POST /api/chat/stream/:conversationId
export const streamChat = async (req, res) => {
  const { conversationId } = req.params;
  const { message, model = 'gpt-4o-mini' } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    let conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      conversation = new Conversation({ title: message.slice(0, 50), model, messages: [] });
    }

    // Add user message
    conversation.messages.push({ role: 'user', content: message });
    sendEvent('user_message', { role: 'user', content: message });

    const toolCallsForDB = [];
    let assistantContent = '';

    const onChunk = (chunk) => {
      if (chunk.type === 'content') {
        assistantContent += chunk.content;
        sendEvent('content', { content: chunk.content });
      } else if (chunk.type === 'tool_calls_start') {
        sendEvent('tool_calls_start', { toolCalls: chunk.toolCalls });
      } else if (chunk.type === 'tool_executing') {
        sendEvent('tool_executing', { toolName: chunk.toolName, args: chunk.args });
      } else if (chunk.type === 'tool_result') {
        toolCallsForDB.push({
          toolCallId: chunk.toolCallId,
          toolName: chunk.toolName,
          result: chunk.result,
        });
        sendEvent('tool_result', { toolName: chunk.toolName, result: chunk.result, toolCallId: chunk.toolCallId });
      }
    };

    const historyMessages = conversation.messages.map((m) => ({
      role: m.role,
      content: m.content,
      toolCalls: m.toolCalls,
      toolCallId: m.toolCallId,
      toolResult: m.toolResult,
    }));

    await runAgent(historyMessages, model, onChunk);

    // Save assistant message with tool calls
    conversation.messages.push({
      role: 'assistant',
      content: assistantContent,
    });

    // Save tool results
    for (const tc of toolCallsForDB) {
      conversation.messages.push({
        role: 'tool',
        toolCallId: tc.toolCallId,
        toolName: tc.toolName,
        toolResult: tc.result,
        content: JSON.stringify(tc.result),
      });
    }

    await conversation.save();

    sendEvent('done', {
      conversationId: conversation._id,
      messageId: conversation.messages[conversation.messages.length - 1]._id,
    });
    res.end();
  } catch (error) {
    console.error('Stream error:', error);
    sendEvent('error', { message: error.message });
    res.end();
  }
};

// POST /api/chat/:conversationId
export const sendMessage = async (req, res) => {
  const { conversationId } = req.params;
  const { message, model = 'gpt-4o-mini' } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    let conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      conversation = new Conversation({ title: message.slice(0, 50), model, messages: [] });
    }

    conversation.messages.push({ role: 'user', content: message });

    const historyMessages = conversation.messages.map((m) => ({
      role: m.role,
      content: m.content,
      toolCalls: m.toolCalls,
      toolCallId: m.toolCallId,
      toolResult: m.toolResult,
    }));

    const { content, toolCalls } = await runAgent(historyMessages, model, null);

    conversation.messages.push({ role: 'assistant', content });
    for (const { toolCall, result } of toolCalls) {
      conversation.messages.push({
        role: 'tool',
        toolCallId: toolCall.id,
        toolName: toolCall.function.name,
        toolResult: result,
        content: JSON.stringify(result),
      });
    }

    await conversation.save();

    res.json({
      conversationId: conversation._id,
      response: content,
      toolCalls: toolCalls.map(({ toolCall, result }) => ({
        name: toolCall.function.name,
        args: JSON.parse(toolCall.function.arguments),
        result,
      })),
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
};

