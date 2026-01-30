import type { Category } from '@/shared/types';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function CategoryFilter({ 
  categories, 
  selectedCategory, 
  onCategoryChange 
}: CategoryFilterProps) {
  const allCategories = [
    { category: 'All', count: categories.reduce((sum, c) => sum + Number(c.count), 0) },
    ...categories
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {allCategories.map((cat) => (
        <button
          key={cat.category}
          onClick={() => onCategoryChange(cat.category)}
          className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
            selectedCategory === cat.category
              ? 'bg-purple-600 text-white shadow-sm'
              : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
          }`}
        >
          {cat.category}
          <span className={`ml-2 text-xs ${
            selectedCategory === cat.category
              ? 'text-purple-200'
              : 'text-gray-500'
          }`}>
            {cat.count}
          </span>
        </button>
      ))}
    </div>
  );
}
