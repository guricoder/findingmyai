import { useState } from 'react';
import { Sparkles, Loader2, Send } from 'lucide-react';
import type { AITool } from '@/shared/types';

export default function AIRecommendations() {
  const [task, setTask] = useState('');
  const [recommendations, setRecommendations] = useState<AITool[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getRecommendations = async () => {
    if (!task.trim()) return;

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to get recommendations');
      }
      
      const data = await response.json();
      setRecommendations(data.tools || []);
    } catch (err) {
      setError('Unable to get recommendations. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-purple-600" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900">AI Recommendations</h2>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">
        Describe what you want to do and get AI-powered tool suggestions
      </p>
      
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && getRecommendations()}
          placeholder="e.g., create marketing videos"
          className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
        <button
          onClick={getRecommendations}
          disabled={loading || !task.trim()}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white rounded-xl transition-colors flex items-center gap-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs mb-4">
          {error}
        </div>
      )}
      
      {recommendations.length > 0 && (
        <div className="space-y-2">
          {recommendations.map((tool) => (
            <div key={tool.id} className="bg-gray-50 rounded-xl p-3 hover:bg-gray-100 transition-colors">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-medium text-gray-900 text-sm">{tool.name}</h3>
                <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded-md">
                  {tool.category}
                </span>
              </div>
              <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                {tool.description}
              </p>
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-purple-600 hover:text-purple-700"
              >
                Visit tool →
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
