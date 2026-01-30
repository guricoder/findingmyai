import { ExternalLink, CheckCircle } from 'lucide-react';
import type { AITool } from '@/shared/types';

interface ToolCardProps {
  tool: AITool;
}

export default function ToolCard({ tool }: ToolCardProps) {
  const getPricingColor = (pricing: string) => {
    switch (pricing.toLowerCase()) {
      case 'free':
        return 'bg-green-100 text-green-700';
      case 'freemium':
        return 'bg-blue-100 text-blue-700';
      case 'paid':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-gray-50 rounded-2xl p-5 hover:bg-gray-100 transition-all duration-200 group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-900 text-base truncate">
              {tool.name}
            </h3>
            {tool.is_verified && (
              <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
            )}
          </div>
          <span className="inline-block text-xs font-medium text-gray-500 bg-white px-2 py-1 rounded-lg">
            {tool.category}
          </span>
        </div>
      </div>

      <p className="text-sm text-gray-600 leading-relaxed mb-4 line-clamp-3">
        {tool.description}
      </p>

      <div className="flex items-center justify-between">
        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getPricingColor(tool.pricing)}`}>
          {tool.pricing}
        </span>
        
        <a
          href={tool.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors"
        >
          <span>Visit</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
