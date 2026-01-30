import { useState, useEffect } from 'react';
import { Scale, Loader2, Check, X, Plus, Trash2 } from 'lucide-react';

interface Tool {
  id: number;
  name: string;
  category: string;
  description: string;
  url: string;
  pricing: string;
  is_verified: number;
}

interface ComparisonResult {
  winner: string;
  reasoning: string;
  features: {
    [toolName: string]: string[];
  };
  prosAndCons: {
    [toolName: string]: {
      pros: string[];
      cons: string[];
    };
  };
  recommendation: string;
}

export default function CompareTools() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [selectedTools, setSelectedTools] = useState<Tool[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTools();
  }, []);

  const fetchTools = async () => {
    try {
      const response = await fetch('/api/tools');
      if (!response.ok) throw new Error('Failed to fetch tools');
      const data = await response.json();
      setTools(data);
    } catch (err) {
      console.error('Error fetching tools:', err);
    }
  };

  const filteredTools = tools.filter(tool =>
    tool.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedTools.find(t => t.id === tool.id)
  );

  const addTool = (tool: Tool) => {
    if (selectedTools.length < 3) {
      setSelectedTools([...selectedTools, tool]);
      setSearchTerm('');
    }
  };

  const removeTool = (toolId: number) => {
    setSelectedTools(selectedTools.filter(t => t.id !== toolId));
    setComparison(null);
  };

  const compareTools = async () => {
    if (selectedTools.length < 2) {
      setError('Please select at least 2 tools to compare');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tools: selectedTools.map(t => ({
            name: t.name,
            category: t.category,
            description: t.description,
            pricing: t.pricing,
          })),
        }),
      });

      if (!response.ok) throw new Error('Failed to compare tools');

      const data = await response.json();
      setComparison(data);
    } catch (err) {
      setError('Failed to generate comparison. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <Scale className="w-4 h-4 text-blue-600" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900">Compare AI Tools</h2>
      </div>

      <p className="text-sm text-gray-600 mb-6">
        Select 2-3 tools to compare and get factual analysis
      </p>

      {/* Selected Tools */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm font-medium text-gray-700">
            Selected Tools ({selectedTools.length}/3)
          </span>
        </div>
        
        {selectedTools.length > 0 ? (
          <div className="space-y-2 mb-4">
            {selectedTools.map((tool) => (
              <div
                key={tool.id}
                className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-xl p-3"
              >
                <div className="flex-1">
                  <div className="font-medium text-gray-900 text-sm">{tool.name}</div>
                  <div className="text-xs text-gray-600 mt-0.5">{tool.category}</div>
                </div>
                <button
                  onClick={() => removeTool(tool.id)}
                  className="p-1.5 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center mb-4">
            <Plus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">No tools selected yet</p>
          </div>
        )}

        {selectedTools.length >= 2 && (
          <button
            onClick={compareTools}
            disabled={loading}
            className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white text-sm font-medium rounded-xl transition-colors inline-flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Comparing...
              </>
            ) : (
              <>
                <Scale className="w-4 h-4" />
                Compare Tools
              </>
            )}
          </button>
        )}
      </div>

      {/* Search and Add Tools */}
      {selectedTools.length < 3 && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Add Tool to Compare
          </label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for a tool..."
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          
          {searchTerm && filteredTools.length > 0 && (
            <div className="mt-2 bg-white border border-gray-200 rounded-xl max-h-60 overflow-y-auto">
              {filteredTools.slice(0, 10).map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => addTool(tool)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                >
                  <div className="font-medium text-gray-900 text-sm">{tool.name}</div>
                  <div className="text-xs text-gray-600 mt-0.5">{tool.category} • {tool.pricing}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Comparison Results */}
      {comparison && !loading && (
        <div className="space-y-6">
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Comparison Results</h3>
            
            {/* Winner */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Check className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-green-900 mb-1">Best Choice: {comparison.winner}</h4>
                  <p className="text-sm text-green-800 leading-relaxed">{comparison.reasoning}</p>
                </div>
              </div>
            </div>

            {/* Features Comparison */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Key Features</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(comparison.features).map(([toolName, features]) => (
                  <div key={toolName} className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                    <h5 className="font-medium text-gray-900 mb-2 text-sm">{toolName}</h5>
                    <ul className="space-y-1.5">
                      {features.map((feature, idx) => (
                        <li key={idx} className="text-xs text-gray-700 flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Pros and Cons */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Pros & Cons</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(comparison.prosAndCons).map(([toolName, data]) => (
                  <div key={toolName} className="bg-white border border-gray-200 rounded-xl p-4">
                    <h5 className="font-medium text-gray-900 mb-3 text-sm">{toolName}</h5>
                    
                    <div className="mb-3">
                      <div className="text-xs font-medium text-green-700 mb-2">Pros</div>
                      <ul className="space-y-1.5">
                        {data.pros.map((pro, idx) => (
                          <li key={idx} className="text-xs text-gray-700 flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-green-600 flex-shrink-0 mt-0.5" />
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <div className="text-xs font-medium text-red-700 mb-2">Cons</div>
                      <ul className="space-y-1.5">
                        {data.cons.map((con, idx) => (
                          <li key={idx} className="text-xs text-gray-700 flex items-start gap-2">
                            <X className="w-3.5 h-3.5 text-red-600 flex-shrink-0 mt-0.5" />
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Final Recommendation */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">Recommendation</h4>
              <p className="text-sm text-blue-800 leading-relaxed">{comparison.recommendation}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
