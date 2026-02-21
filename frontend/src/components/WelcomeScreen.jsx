import { Bot, Calculator, Cloud, Search, Clock, Zap } from 'lucide-react';

const CAPABILITIES = [
  { icon: Calculator, color: 'text-yellow-400', bg: 'bg-yellow-400/10', title: 'Math & Calculations', desc: 'Complex equations, algebra, trigonometry' },
  { icon: Cloud, color: 'text-blue-400', bg: 'bg-blue-400/10', title: 'Real-time Weather', desc: 'Current conditions for any location' },
  { icon: Search, color: 'text-green-400', bg: 'bg-green-400/10', title: 'Web Search', desc: 'Search for current information & news' },
  { icon: Clock, color: 'text-purple-400', bg: 'bg-purple-400/10', title: 'Date & Time', desc: 'Timezones, date calculations, scheduling' },
];

const EXAMPLES = [
  { emoji: '🧮', text: 'What is the square root of 144 times pi?' },
  { emoji: '🌤️', text: 'What\'s the weather like in Paris right now?' },
  { emoji: '🔍', text: 'Search for the latest news about artificial intelligence' },
  { emoji: '🕐', text: 'What time is it currently in Tokyo and New York?' },
  { emoji: '📊', text: 'Calculate compound interest: $10,000 at 7% for 10 years' },
  { emoji: '🌍', text: 'How many days until New Year 2027?' },
];

export default function WelcomeScreen({ onExampleClick }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto">
      <div className="max-w-2xl w-full">
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center mx-auto mb-4">
            <Bot size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">AI Agent</h1>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            A powerful AI assistant with real-time tools. Ask me to calculate, search the web,
            check weather, or handle complex multi-step tasks.
          </p>
          <div className="flex items-center justify-center gap-1.5 mt-3">
            <Zap size={13} className="text-indigo-400" />
            <span className="text-xs text-indigo-400">Powered by OpenAI GPT-4 with Tool Calling</span>
          </div>
        </div>

        {/* Capabilities */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {CAPABILITIES.map(({ icon: Icon, color, bg, title, desc }) => (
            <div key={title} className={`rounded-xl p-3.5 border border-gray-800 bg-[#1a1a1a] flex items-start gap-3`}>
              <div className={`p-2 rounded-lg ${bg} shrink-0`}>
                <Icon size={16} className={color} />
              </div>
              <div>
                <p className="text-white text-sm font-medium">{title}</p>
                <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Example prompts */}
        <div>
          <p className="text-gray-600 text-xs uppercase tracking-wider mb-3 text-center">Try asking...</p>
          <div className="grid grid-cols-1 gap-2">
            {EXAMPLES.map(({ emoji, text }) => (
              <button
                key={text}
                onClick={() => onExampleClick(text)}
                className="text-left px-4 py-3 rounded-xl bg-[#1a1a1a] border border-gray-800 hover:border-indigo-500/50 hover:bg-gray-800 transition-all text-sm text-gray-400 hover:text-white flex items-center gap-3"
              >
                <span className="text-lg">{emoji}</span>
                <span>{text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

