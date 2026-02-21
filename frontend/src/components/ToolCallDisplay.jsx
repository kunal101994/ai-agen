import { useState } from 'react';
import { Calculator, Cloud, Search, Clock, ChevronDown, ChevronRight, CheckCircle, Loader } from 'lucide-react';

const TOOL_ICONS = {
  calculator: { icon: Calculator, color: 'text-yellow-400', bg: 'bg-yellow-400/10', label: 'Calculator' },
  get_weather: { icon: Cloud, color: 'text-blue-400', bg: 'bg-blue-400/10', label: 'Weather' },
  web_search: { icon: Search, color: 'text-green-400', bg: 'bg-green-400/10', label: 'Web Search' },
  get_datetime: { icon: Clock, color: 'text-purple-400', bg: 'bg-purple-400/10', label: 'Date & Time' },
};

export default function ToolCallDisplay({ toolName, args, result, isExecuting }) {
  const [expanded, setExpanded] = useState(false);
  const meta = TOOL_ICONS[toolName] || { icon: Search, color: 'text-gray-400', bg: 'bg-gray-400/10', label: toolName };
  const Icon = meta.icon;

  const renderResult = () => {
    if (!result) return null;
    if (result.error) return <p className="text-red-400 text-xs">{result.error}</p>;

    if (toolName === 'calculator') {
      return (
        <div className="text-xs space-y-1">
          <p className="text-gray-300"><span className="text-gray-500">Expression:</span> {result.expression}</p>
          <p className="text-green-400 font-mono font-bold text-sm">{result.formatted}</p>
        </div>
      );
    }
    if (toolName === 'get_weather') {
      return (
        <div className="text-xs space-y-1">
          <p className="text-white font-medium">{result.location}</p>
          <div className="grid grid-cols-2 gap-1">
            <span className="text-gray-400">🌡️ Temp: <span className="text-blue-300">{result.temperature}</span></span>
            <span className="text-gray-400">💧 Humidity: <span className="text-blue-300">{result.humidity}</span></span>
            <span className="text-gray-400">💨 Wind: <span className="text-blue-300">{result.windSpeed}</span></span>
            <span className="text-gray-400">☁️ Condition: <span className="text-blue-300">{result.condition}</span></span>
          </div>
        </div>
      );
    }
    if (toolName === 'web_search') {
      return (
        <div className="text-xs space-y-2">
          {result.results?.map((r, i) => (
            <div key={i} className="border-l-2 border-green-500/50 pl-2">
              <p className="text-white font-medium">{r.title}</p>
              <p className="text-gray-400 text-xs line-clamp-2">{r.snippet}</p>
              {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="text-green-400 text-xs hover:underline">{r.source}</a>}
            </div>
          ))}
          {result.message && <p className="text-gray-400">{result.message}</p>}
        </div>
      );
    }
    if (toolName === 'get_datetime') {
      return (
        <div className="text-xs space-y-1">
          <p className="text-purple-300 font-medium">{result.local || result.result}</p>
          {result.timezone && <p className="text-gray-400">Timezone: {result.timezone}</p>}
          {result.difference && <p className="text-gray-400">Difference: <span className="text-purple-300">{result.difference}</span></p>}
        </div>
      );
    }

    return <pre className="text-xs text-gray-300 overflow-x-auto">{JSON.stringify(result, null, 2)}</pre>;
  };

  return (
    <div className={`rounded-lg border overflow-hidden my-2 ${meta.bg} border-gray-700/50 ${isExecuting ? 'tool-executing' : ''}`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-3 py-2 text-left"
      >
        <div className={`p-1 rounded ${meta.bg}`}>
          <Icon size={13} className={meta.color} />
        </div>
        <span className={`text-xs font-medium ${meta.color}`}>{meta.label}</span>
        {args && (
          <span className="text-gray-500 text-xs truncate flex-1">
            {toolName === 'calculator' && `= ${args.expression}`}
            {toolName === 'get_weather' && args.location}
            {toolName === 'web_search' && `"${args.query}"`}
            {toolName === 'get_datetime' && (args.timezone || 'UTC')}
          </span>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          {isExecuting ? (
            <Loader size={12} className={`${meta.color} animate-spin`} />
          ) : (
            <CheckCircle size={12} className="text-green-400" />
          )}
          {expanded ? <ChevronDown size={12} className="text-gray-400" /> : <ChevronRight size={12} className="text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="px-3 pb-3 border-t border-gray-700/50 pt-2">
          {args && (
            <div className="mb-2">
              <p className="text-gray-600 text-xs mb-1 uppercase tracking-wider">Input</p>
              <pre className="text-xs text-gray-300 bg-black/20 rounded p-2 overflow-x-auto">
                {JSON.stringify(args, null, 2)}
              </pre>
            </div>
          )}
          {result && (
            <div>
              <p className="text-gray-600 text-xs mb-1 uppercase tracking-wider">Result</p>
              {renderResult()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

