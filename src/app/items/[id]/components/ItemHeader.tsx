import { Item, Category } from '@/lib/types';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import { CategorySquircle } from '@/shared/components/ui';
import { BackButton } from '@/shared/components/layout/BackButton';
import { Pencil } from 'lucide-react';

interface ItemHeaderProps {
  item: Item;
  category: Category | undefined;
  displayIcon: string;
  onBack: () => void;
  onEdit: () => void;
}

/**
 * Header section for item detail page with back button, title, category, and edit button
 */
export function ItemHeader({
  item,
  category,
  displayIcon,
  onBack,
  onEdit
}: ItemHeaderProps) {
  return (
    <div className="px-6 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-5 border-b border-border-color dark:border-border-color bg-linear-to-b from-[#f8fafb] to-white dark:from-[#1c1c1e] dark:to-black">
      <div className="flex justify-between items-center mb-5">
        <BackButton onClick={onBack} />
        <button
          onClick={onEdit}
          className="flex items-center justify-center min-w-[44px] min-h-[44px] text-text-secondary dark:text-text-secondary hover:text-text-primary dark:hover:text-white transition-colors"
        >
          <Pencil size={20} />
        </button>
      </div>

      <div className="flex justify-between items-start gap-3">
        {/* Large Squircle Icon */}
        <div className="flex-shrink-0">
          <CategorySquircle
            icon={displayIcon}
            category={category}
            size="header"
            isDarkMode={document.documentElement.classList.contains('dark')}
            ariaLabel={category ? `${category.name} category` : 'Uncategorized'}
          />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold leading-tight tracking-[-0.3px] text-black dark:text-white mb-1.5 line-clamp-3">
            {item.title}
          </h1>
          {category && (
            <span
              className="uppercase"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                letterSpacing: '0.5px',
                color: getCategoryColors(category.name, category.color, document.documentElement.classList.contains('dark')).color
              }}
            >
              {category.name}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
