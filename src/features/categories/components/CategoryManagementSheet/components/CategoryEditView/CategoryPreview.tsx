import { Category } from '@/lib/types';
import { getCategoryColors } from '@/shared/utils/colorUtils';
import { CategorySquircle } from '@/shared/components/ui';

interface CategoryPreviewProps {
    category: Category;
    isDarkMode: boolean;
}

export function CategoryPreview({ category, isDarkMode }: CategoryPreviewProps) {
    const categoryColors = getCategoryColors(category.name, category.color, isDarkMode);

    return (
        <div className="p-4 rounded-xl" style={{ background: isDarkMode ? '#2c2c2e' : '#f2f2f7' }}>
            <div className="text-xs uppercase tracking-wider mb-3 opacity-60" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                Preview
            </div>
            <div className="flex items-center gap-2">
                {/* Squircle Icon */}
                <div className="flex-shrink-0">
                    <CategorySquircle
                        icon={category.icon || 'ph:list-bullets-fill'}
                        category={category}
                        size="list"
                        isDarkMode={isDarkMode}
                        ariaLabel={`${category.name} category`}
                    />
                </div>
                {/* Title and Category Label */}
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold mb-1" style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
                        Item Name
                    </h3>
                    <span
                        className="font-semibold uppercase"
                        style={{
                            color: categoryColors.color,
                            fontSize: '11px',
                            letterSpacing: '0.3px',
                        }}
                    >
                        {category.name}
                    </span>
                </div>
            </div>
        </div>
    );
}
