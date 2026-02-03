import { Item } from '@/lib/types';
import { GroupedTasks } from '@/shared/utils/dateUtils';
import { ItemCard } from '@/features/items/components/ItemCard';
import { ListViewType } from '@/shared/components/forms/SegmentedControl';
import { AnimatePresence, motion } from 'framer-motion';

interface TaskListViewProps {
  sortedItems: Item[];
  selectedListView: ListViewType;
  upcomingGroups: GroupedTasks | null;
  density: 'compact' | 'regular';
  highlightedItemId: string | null;
  justCompletedItemId: string | null;
  animationKey: string;
  onItemComplete: (itemId: string, actionType: 'done' | 'undo') => void;
}

/**
 * Task list view component with support for Recent and Upcoming views
 * Handles animations and grouped rendering for upcoming tasks
 */
export function TaskListView({
  sortedItems,
  selectedListView,
  upcomingGroups,
  density,
  highlightedItemId,
  justCompletedItemId,
  animationKey,
  onItemComplete
}: TaskListViewProps) {
  // Stable key so we don't remount; ItemCard resets its own state when justCompleted is true
  const entranceStyle = (id: string) =>
    id === justCompletedItemId
      ? { animation: 'completedEntrance 350ms cubic-bezier(0.34, 1.56, 0.64, 1) both' }
      : undefined;

  return (
    <AnimatePresence mode="wait">
      {selectedListView === 'recent' ? (
        <motion.div
          key={animationKey}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
        >
          {sortedItems.map(item => (
            <div key={item.id} style={entranceStyle(item.id)}>
              <ItemCard
                item={item}
                density={density}
                isHighlighted={highlightedItemId === item.id}
                justCompleted={item.id === justCompletedItemId}
                listViewType="recent"
                onDone={(actionType) => onItemComplete(item.id, actionType)}
              />
            </div>
          ))}
        </motion.div>
      ) : upcomingGroups ? (
        <motion.div
          key={animationKey}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
        >
          <div className="space-y-8">
            {Object.entries({
              'Overdue': upcomingGroups.overdue,
              'This Week': upcomingGroups.thisWeek,
              'Next Month': upcomingGroups.nextMonth,
              'Later': upcomingGroups.later
            }).map(([title, groupItems], index) => groupItems.length > 0 && (
              <div key={title} style={{ marginTop: index === 0 ? 0 : '24px' }}>
                <div className="flex items-baseline mb-3 px-1">
                  <h2 className="text-[12px] font-medium uppercase tracking-[0.5px] text-black/50 dark:text-white/50 leading-none">{title}</h2>
                </div>
                <div className="space-y-3">
                  {groupItems.map((item: Item) => (
                    <div key={item.id} style={entranceStyle(item.id)}>
                      <ItemCard
                        item={item}
                        density={density}
                        isHighlighted={highlightedItemId === item.id}
                        justCompleted={item.id === justCompletedItemId}
                        listViewType="upcoming"
                        onDone={(actionType) => onItemComplete(item.id, actionType)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ) : (
        <motion.div
          key={animationKey}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
        >
          {sortedItems.map(item => (
            <div key={item.id} style={entranceStyle(item.id)}>
              <ItemCard
                item={item}
                density={density}
                isHighlighted={highlightedItemId === item.id}
                justCompleted={item.id === justCompletedItemId}
                onDone={(actionType) => onItemComplete(item.id, actionType)}
              />
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
