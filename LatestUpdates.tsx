import { useState } from 'react';
import { TrendingUp, Loader2, RefreshCw, Sparkles, Zap, Star, X } from 'lucide-react';

interface Update {
  title: string;
  description: string;
  category: string;
  date: string;
}

interface DetailedUpdate extends Update {
  details?: string;
}

export default function LatestUpdates() {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedUpdate, setSelectedUpdate] = useState<DetailedUpdate | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const fetchUpdates = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/updates');
      
      if (!response.ok) {
        throw new Error('Failed to fetch updates');
      }
      
      const data = await response.json();
      setUpdates(data.updates || []);
    } catch (err) {
      setError('Unable to fetch updates. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUpdateDetails = async (update: Update) => {
    setSelectedUpdate(update);
    setLoadingDetails(true);
    
    try {
      const response = await fetch('/api/update-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: update.title, category: update.category }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch details');
      }
      
      const data = await response.json();
      setSelectedUpdate({ ...update, details: data.details });
    } catch (err) {
      console.error(err);
      setSelectedUpdate({ ...update, details: update.description });
    } finally {
      setLoadingDetails(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    if (category.toLowerCase().includes('new')) return <Star className="w-3.5 h-3.5" />;
    if (category.toLowerCase().includes('update')) return <Zap className="w-3.5 h-3.5" />;
    return <Sparkles className="w-3.5 h-3.5" />;
  };

  const getCategoryColor = (category: string) => {
    if (category.toLowerCase().includes('new')) return 'bg-green-100 text-green-700';
    if (category.toLowerCase().includes('update')) return 'bg-blue-100 text-blue-700';
    return 'bg-purple-100 text-purple-700';
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-orange-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Latest Updates</h2>
          </div>
          <button
            onClick={fetchUpdates}
            disabled={loading}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            title="Refresh updates"
          >
            <RefreshCw className={`w-4 h-4 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        
        <p className="text-sm text-gray-600 mb-4">
          Latest AI tool releases and updates
        </p>
        
        {updates.length === 0 && !error && (
          <div className="text-center py-8">
            <button
              onClick={fetchUpdates}
              disabled={loading}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white text-sm font-medium rounded-xl transition-colors inline-flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Fetching...
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4" />
                  Get Updates
                </>
              )}
            </button>
          </div>
        )}
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs">
            {error}
          </div>
        )}
        
        {updates.length > 0 && !loading && (
          <div className="space-y-3">
            {updates.map((update, index) => (
              <div 
                key={index}
                onClick={() => fetchUpdateDetails(update)}
                className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center font-semibold text-xs">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 text-sm leading-tight">
                          {update.title}
                        </h3>
                        {update.date && (
                          <p className="text-xs text-gray-500 mt-1">
                            {update.date}
                          </p>
                        )}
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium flex-shrink-0 ${getCategoryColor(update.category)}`}>
                        {getCategoryIcon(update.category)}
                        {update.category}
                      </span>
                    </div>
                    <p className="text-gray-600 text-xs leading-relaxed">
                      {update.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedUpdate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setSelectedUpdate(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {selectedUpdate.title}
                </h3>
                <div className="flex items-center gap-3">
                  {selectedUpdate.date && (
                    <span className="text-sm text-gray-500">
                      {selectedUpdate.date}
                    </span>
                  )}
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${getCategoryColor(selectedUpdate.category)}`}>
                    {getCategoryIcon(selectedUpdate.category)}
                    {selectedUpdate.category}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedUpdate(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Overview</h4>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {selectedUpdate.description}
                </p>
              </div>
              
              {loadingDetails ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
                </div>
              ) : selectedUpdate.details ? (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Details</h4>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                      {selectedUpdate.details}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
