import OpenAI from "openai";
import { calculatorTool } from "./tools/calculator.js";
import { weatherTool } from "./tools/weatherTool.js";
import { searchTool } from "./tools/searchTool.js";
import { datetimeTool } from "./tools/datetimeTool.js";

// Lazy init to ensure dotenv is loaded first
let _openai = null;
const getOpenAI = () => {
  if (!_openai) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error(
        "OPENAI_API_KEY is not set in environment variables. Please add it to backend/.env",
      );
    }
    _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return _openai;
};

const TOOLS = [calculatorTool, weatherTool, searchTool, datetimeTool];
const TOOL_MAP = {
  calculator: calculatorTool.execute,
  get_weather: weatherTool.execute,
  web_search: searchTool.execute,
  get_datetime: datetimeTool.execute,
};

const SYSTEM_PROMPT = `You are a highly capable AI Agent with access to real-time tools.

You have the following tools available:
🧮 **calculator** - Perform any mathematical computation
🌤️ **get_weather** - Get real-time weather for any location
🔍 **web_search** - Search the web for current information
🕐 **get_datetime** - Get current date/time for any timezone

Guidelines:
- Always use tools when the user asks for calculations, weather, current events, or date/time
- Be concise but thorough in your responses
- When using tools, explain what you're doing and interpret the results clearly
- If a tool returns an error, explain it and suggest alternatives
- Format responses with markdown for readability
- Be helpful, friendly, and proactive in suggesting related information`;

export const runAgent = async (
  messages,
  model = "gpt-4o-mini",
  onChunk = null,
) => {
  const formattedMessages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages.map((m) => {
      if (m.role === "tool") {
        return {
          role: "tool",
          content: JSON.stringify(m.toolResult),
          tool_call_id: m.toolCallId,
        };
      }
      if (m.role === "assistant" && m.toolCalls?.length > 0) {
        return {
          role: "assistant",
          content: m.content || null,
          tool_calls: m.toolCalls,
        };
      }
      return { role: m.role, content: m.content };
    }),
  ];

  const toolCallsAccumulator = [];
  let fullContent = "";

  // Agentic loop - keep running until no more tool calls
  let iteration = 0;
  const MAX_ITERATIONS = 5;

  while (iteration < MAX_ITERATIONS) {
    iteration++;

    if (onChunk) {
      // Streaming mode
      const stream = await getOpenAI().chat.completions.create({
        model,
        messages: formattedMessages,
        tools: TOOLS.map((t) => t.definition),
        tool_choice: "auto",
        stream: true,
      });

      let currentToolCalls = [];
      fullContent = "";

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta;
        if (delta?.content) {
          fullContent += delta.content;
          onChunk({ type: "content", content: delta.content });
        }
        if (delta?.tool_calls) {
          for (const tc of delta.tool_calls) {
            if (!currentToolCalls[tc.index]) {
              currentToolCalls[tc.index] = {
                id: "",
                type: "function",
                function: { name: "", arguments: "" },
              };
            }
            if (tc.id) currentToolCalls[tc.index].id = tc.id;
            if (tc.function?.name)
              currentToolCalls[tc.index].function.name += tc.function.name;
            if (tc.function?.arguments)
              currentToolCalls[tc.index].function.arguments +=
                tc.function.arguments;
          }
        }
        if (chunk.choices[0]?.finish_reason === "stop") break;
      }

      if (currentToolCalls.length === 0) break;

      onChunk({ type: "tool_calls_start", toolCalls: currentToolCalls });
      formattedMessages.push({
        role: "assistant",
        content: fullContent || null,
        tool_calls: currentToolCalls,
      });

      for (const tc of currentToolCalls) {
        const toolFn = TOOL_MAP[tc.function.name];
        let result;
        try {
          const args = JSON.parse(tc.function.arguments);
          onChunk({ type: "tool_executing", toolName: tc.function.name, args });
          result = toolFn
            ? await toolFn(args)
            : { error: `Unknown tool: ${tc.function.name}` };
        } catch (e) {
          result = { error: e.message };
        }
        onChunk({
          type: "tool_result",
          toolName: tc.function.name,
          result,
          toolCallId: tc.id,
        });
        toolCallsAccumulator.push({ toolCall: tc, result });
        formattedMessages.push({
          role: "tool",
          content: JSON.stringify(result),
          tool_call_id: tc.id,
        });
      }
    } else {
      // Non-streaming mode
      const response = await getOpenAI().chat.completions.create({
        model,
        messages: formattedMessages,
        tools: TOOLS.map((t) => t.definition),
        tool_choice: "auto",
      });

      const msg = response.choices[0].message;
      fullContent = msg.content || "";

      if (!msg.tool_calls || msg.tool_calls.length === 0) break;

      formattedMessages.push(msg);
      for (const tc of msg.tool_calls) {
        const toolFn = TOOL_MAP[tc.function.name];
        let result;
        try {
          const args = JSON.parse(tc.function.arguments);
          result = toolFn
            ? await toolFn(args)
            : { error: `Unknown tool: ${tc.function.name}` };
        } catch (e) {
          result = { error: e.message };
        }
        toolCallsAccumulator.push({ toolCall: tc, result });
        formattedMessages.push({
          role: "tool",
          content: JSON.stringify(result),
          tool_call_id: tc.id,
        });
      }
    }
  }

  return { content: fullContent, toolCalls: toolCallsAccumulator };
};
