import { useState, useEffect } from 'react';
import { Search, Sparkles, CheckCircle } from 'lucide-react';
import ToolCard from '@/react-app/components/ToolCard';
import SearchBar from '@/react-app/components/SearchBar';
import CategoryFilter from '@/react-app/components/CategoryFilter';
import StatsBar from '@/react-app/components/StatsBar';
import AIRecommendations from '@/react-app/components/AIRecommendations';
import LatestUpdates from '@/react-app/components/LatestUpdates';
import type { AITool, Category, Stats } from '@/shared/types';

export default function Home() {
  const [tools, setTools] = useState<AITool[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchTools();
  }, [searchTerm, selectedCategory, verifiedOnly]);

  const fetchInitialData = async () => {
    try {
      const [categoriesRes, statsRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/stats'),
      ]);
      
      const categoriesData = await categoriesRes.json();
      const statsData = await statsRes.json();
      
      setCategories(categoriesData);
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching initial data:', error);
    }
  };

  const fetchTools = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'All') params.append('category', selectedCategory);
      if (verifiedOnly) params.append('verified', 'true');
      if (searchTerm) params.append('search', searchTerm);
      
      const response = await fetch(`/api/tools?${params}`);
      const data = await response.json();
      setTools(data);
    } catch (error) {
      console.error('Error fetching tools:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Finding My AI</h1>
                <p className="text-sm text-gray-500">Discover & Explore</p>
              </div>
            </div>
          </div>
          
          <SearchBar 
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        {stats && <StatsBar stats={stats} />}

        {/* Filters */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-3 items-center">
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
            
            <label className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl border border-gray-200 cursor-pointer hover:border-gray-300 transition-colors">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 text-purple-600 rounded focus:ring-2 focus:ring-purple-500 focus:ring-offset-0 border-gray-300"
              />
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Verified Only</span>
            </label>
          </div>
        </div>

        {/* AI Features Grid */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <AIRecommendations />
          <LatestUpdates />
        </div>

        {/* Tools Section */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              {selectedCategory !== 'All' ? selectedCategory : 'All Tools'}
            </h2>
            <span className="text-sm text-gray-500">
              {tools.length} {tools.length === 1 ? 'tool' : 'tools'}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-purple-600"></div>
            </div>
          ) : tools.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-lg font-medium text-gray-900 mb-1">No tools found</p>
              <p className="text-sm text-gray-500">Try adjusting your filters or search term</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Powered by OpenAI • Updated regularly with the latest AI innovations
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
