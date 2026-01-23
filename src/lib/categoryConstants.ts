// Category color styles for light and dark modes
export const CATEGORY_STYLES: Record<string, { light: { bg: string; icon: string; text: string }; dark: { bg: string; icon: string; text: string } }> = {
  health: {
    light: { bg: 'bg-red-100', icon: 'text-red-600', text: 'text-red-700' },
    dark: { bg: 'dark:bg-red-500/20', icon: 'dark:text-red-500', text: 'dark:text-red-400' }
  },
  finance: {
    light: { bg: 'bg-emerald-100', icon: 'text-emerald-600', text: 'text-emerald-700' },
    dark: { bg: 'dark:bg-emerald-500/20', icon: 'dark:text-emerald-500', text: 'dark:text-emerald-400' }
  },
  car: {
    light: { bg: 'bg-blue-100', icon: 'text-blue-600', text: 'text-blue-700' },
    dark: { bg: 'dark:bg-blue-500/20', icon: 'dark:text-blue-500', text: 'dark:text-blue-400' }
  },
  home: {
    light: { bg: 'bg-indigo-100', icon: 'text-indigo-600', text: 'text-indigo-700' },
    dark: { bg: 'dark:bg-indigo-500/20', icon: 'dark:text-indigo-500', text: 'dark:text-indigo-400' }
  },
  pets: {
    light: { bg: 'bg-orange-100', icon: 'text-orange-600', text: 'text-orange-700' },
    dark: { bg: 'dark:bg-orange-500/20', icon: 'dark:text-orange-500', text: 'dark:text-orange-400' }
  },
  tech: {
    light: { bg: 'bg-cyan-100', icon: 'text-cyan-600', text: 'text-cyan-700' },
    dark: { bg: 'dark:bg-cyan-500/20', icon: 'dark:text-cyan-500', text: 'dark:text-cyan-500' }
  },
  talk: {
    light: { bg: 'bg-yellow-100', icon: 'text-yellow-600', text: 'text-yellow-700' },
    dark: { bg: 'dark:bg-yellow-500/20', icon: 'dark:text-yellow-500', text: 'dark:text-yellow-400' }
  },
  people: {
    light: { bg: 'bg-purple-100', icon: 'text-purple-600', text: 'text-purple-700' },
    dark: { bg: 'dark:bg-purple-500/20', icon: 'dark:text-purple-500', text: 'dark:text-purple-400' }
  },
  personal: {
    light: { bg: 'bg-teal-100', icon: 'text-teal-600', text: 'text-teal-700' },
    dark: { bg: 'dark:bg-teal-500/20', icon: 'dark:text-teal-500', text: 'dark:text-teal-400' }
  },
  work: {
    light: { bg: 'bg-pink-100', icon: 'text-pink-600', text: 'text-pink-700' },
    dark: { bg: 'dark:bg-pink-500/20', icon: 'dark:text-pink-500', text: 'dark:text-pink-400' }
  },
  fitness: {
    light: { bg: 'bg-violet-100', icon: 'text-violet-600', text: 'text-violet-700' },
    dark: { bg: 'dark:bg-violet-500/20', icon: 'dark:text-violet-500', text: 'dark:text-violet-400' }
  }
};

// Keyword mapping for fuzzy matching with priorities (lower = better)
export const KEYWORD_MAP: Record<string, { keywords: string[]; priority: number }> = {
  health: {
    keywords: ['doctor', 'meds', 'gym', 'workout', 'pill', 'sick', 'hospital', 
               'dentist', 'physical', 'checkup', 'prescription', 'therapy', 'vaccine',
               'medicine', 'medical', 'health', 'fitness'],
    priority: 3
  },
  pets: {
    keywords: ['dog', 'cat', 'vet', 'food', 'kibble', 'puppy', 'kitten', 'groom', 
               'flea', 'shots', 'vaccination', 'pet', 'animal'],
    priority: 2
  },
  car: {
    keywords: ['oil', 'tire', 'service', 'wash', 'gas', 'brake', 'smog', 
               'registration', 'insurance', 'inspection', 'alignment', 'battery',
               'mechanic', 'auto', 'vehicle'],
    priority: 2
  },
  home: {
    keywords: ['plants', 'water', 'clean', 'trash', 'repair', 'lawn', 'gutter', 
               'hvac', 'filter', 'paint', 'roof', 'plumbing', 'yard', 'house',
               'home', 'chore'],
    priority: 5
  },
  finance: {
    keywords: ['bill', 'rent', 'tax', 'pay', 'mortgage', 'loan', 'credit', 
               'statement', 'budget', 'invoice', 'debt', 'money', 'bank'],
    priority: 4
  },
  talk: {
    keywords: ['call', 'email', 'text', 'mom', 'dad', 'friend', 'schedule', 
               'meeting', 'catch up', 'zoom', 'phone', 'message', 'chat'],
    priority: 3
  },
  tech: {
    keywords: ['computer', 'laptop', 'wifi', 'router', 'internet', 'backup', 
               'update', 'software', 'gaming', 'console', 'setup', 'tech'],
    priority: 4
  },
  people: {
    keywords: ['family', 'kids', 'school', 'parent', 'child', 'teacher', 
               'student', 'group', 'team', 'people'],
    priority: 3
  },
  personal: {
    keywords: ['goal', 'journal', 'meditate', 'hobby', 'read', 'learn', 
               'habit', 'routine', 'self', 'wellness', 'personal'],
    priority: 5
  },
  work: {
    keywords: ['project', 'deadline', 'presentation', 'report', 'client', 
               'office', 'career', 'job', 'meeting', 'work'],
    priority: 4
  }
};

// Default icon mapping for categories
export const CATEGORY_DEFAULT_ICONS: Record<string, string> = {
  health: 'ph:heart-fill',
  finance: 'ph:credit-card-fill',
  car: 'ph:car-fill',
  home: 'ph:house-fill',
  pets: 'ph:paw-print-fill',
  tech: 'ph:laptop-fill',
  talk: 'ph:chat-circle-text-fill',
  people: 'ph:users-fill',
  personal: 'ph:smiley-fill',
  work: 'ph:briefcase-fill',
  fitness: 'ph:barbell-fill',
};

// Icon metadata for icon picker
export interface IconMetadata {
  name: string; // Icon name (e.g., 'ph:heart-fill', 'mdi:home')
  category: string; // Category name for grouping
  tags: string[]; // Keywords for search
  isBundled?: boolean; // Flag indicating if icon is from a bundled set (default: true for ph icons)
}

export const ICON_LIST: IconMetadata[] = [
  // HEALTH
  { name: 'ph:heart-fill', category: 'Health', tags: ['health', 'love', 'cardio', 'heart'] },
  { name: 'ph:pill-fill', category: 'Health', tags: ['meds', 'medication', 'rx', 'vitamin', 'medicine'] },
  { name: 'ph:first-aid-fill', category: 'Health', tags: ['emergency', 'injury', 'hospital', 'medical'] },
  { name: 'ph:activity-fill', category: 'Health', tags: ['cardio', 'heart rate', 'exercise', 'fitness'] },
  { name: 'ph:barbell-fill', category: 'Health', tags: ['gym', 'workout', 'fitness', 'weights', 'lift'] },
  { name: 'ph:tooth-fill', category: 'Health', tags: ['dental', 'dentist', 'teeth', 'oral'] },
  { name: 'ph:eyeglasses-fill', category: 'Health', tags: ['vision', 'glasses', 'eye', 'optometrist'] },
  { name: 'ph:bed-fill', category: 'Health', tags: ['sleep', 'rest', 'bedroom', 'nap'] },
  
  // FINANCE
  { name: 'ph:credit-card-fill', category: 'Finance', tags: ['money', 'pay', 'visa', 'card', 'payment'] },
  { name: 'ph:bank-fill', category: 'Finance', tags: ['saving', 'deposit', 'banking', 'bank'] },
  { name: 'ph:receipt-fill', category: 'Finance', tags: ['bill', 'tax', 'invoice', 'receipt'] },
  { name: 'ph:chart-line-up-fill', category: 'Finance', tags: ['stocks', 'invest', 'crypto', 'trading'] },
  { name: 'ph:wallet-fill', category: 'Finance', tags: ['cash', 'spending', 'purse', 'wallet'] },
  { name: 'ph:coins-fill', category: 'Finance', tags: ['savings', 'money', 'coins', 'currency'] },
  { name: 'ph:money-fill', category: 'Finance', tags: ['dollar', 'cash', 'bill', 'currency'] },
  { name: 'ph:piggy-bank-fill', category: 'Finance', tags: ['savings', 'save', 'piggy', 'goal'] },
  
  // CAR
  { name: 'ph:car-fill', category: 'Car', tags: ['auto', 'drive', 'vehicle', 'car'] },
  { name: 'ph:wrench-fill', category: 'Car', tags: ['repair', 'fix', 'maintenance', 'tool'] },
  { name: 'ph:gas-pump-fill', category: 'Car', tags: ['fuel', 'gas', 'refuel', 'pump'] },
  { name: 'ph:tire-fill', category: 'Car', tags: ['wheel', 'tire', 'rotate', 'tires'] },
  { name: 'ph:engine-fill', category: 'Car', tags: ['motor', 'engine', 'mechanic', 'oil'] },
  { name: 'ph:car-simple-fill', category: 'Car', tags: ['vehicle', 'auto', 'car', 'drive'] },
  
  // HOME
  { name: 'ph:house-fill', category: 'Home', tags: ['home', 'building', 'house', 'residence'] },
  { name: 'ph:plant-fill', category: 'Home', tags: ['plants', 'garden', 'green', 'nature'] },
  { name: 'ph:broom-fill', category: 'Home', tags: ['clean', 'sweep', 'chore', 'cleaning'] },
  { name: 'ph:paint-brush-fill', category: 'Home', tags: ['paint', 'decorate', 'project', 'art'] },
  { name: 'ph:shower-fill', category: 'Home', tags: ['plumbing', 'water', 'bathroom', 'shower'] },
  { name: 'ph:lightbulb-fill', category: 'Home', tags: ['electric', 'light', 'bulb', 'utilities'] },
  { name: 'ph:thermometer-fill', category: 'Home', tags: ['hvac', 'temperature', 'heat', 'ac'] },
  { name: 'ph:door-fill', category: 'Home', tags: ['lock', 'security', 'door', 'entrance'] },
  
  // PETS
  { name: 'ph:paw-print-fill', category: 'Pets', tags: ['pet', 'animal', 'paw', 'dog', 'cat'] },
  { name: 'ph:dog-fill', category: 'Pets', tags: ['dog', 'puppy', 'canine', 'pet'] },
  { name: 'ph:cat-fill', category: 'Pets', tags: ['cat', 'kitten', 'feline', 'pet'] },
  { name: 'ph:bone-fill', category: 'Pets', tags: ['food', 'treat', 'kibble', 'bone'] },
  { name: 'ph:syringe-fill', category: 'Pets', tags: ['vet', 'vaccine', 'shot', 'medical'] },
  
  // TECH
  { name: 'ph:laptop-fill', category: 'Tech', tags: ['computer', 'laptop', 'mac', 'pc'] },
  { name: 'ph:wifi-high-fill', category: 'Tech', tags: ['wifi', 'internet', 'network', 'router'] },
  { name: 'ph:game-controller-fill', category: 'Tech', tags: ['gaming', 'xbox', 'playstation', 'game'] },
  { name: 'ph:plug-fill', category: 'Tech', tags: ['power', 'cable', 'electric', 'charge'] },
  { name: 'ph:hard-drives-fill', category: 'Tech', tags: ['storage', 'backup', 'drive', 'data'] },
  { name: 'ph:desktop-tower-fill', category: 'Tech', tags: ['computer', 'pc', 'desktop', 'tower'] },
  { name: 'ph:database-fill', category: 'Tech', tags: ['data', 'cloud', 'database', 'storage'] },
  
  // TALK
  { name: 'ph:chat-circle-text-fill', category: 'Talk', tags: ['message', 'text', 'sms', 'chat'] },
  { name: 'ph:phone-fill', category: 'Talk', tags: ['call', 'phone', 'mobile', 'contact'] },
  { name: 'ph:envelope-simple-fill', category: 'Talk', tags: ['email', 'mail', 'letter', 'inbox'] },
  { name: 'ph:microphone-fill', category: 'Talk', tags: ['voice', 'record', 'audio', 'mic'] },
  { name: 'ph:video-camera-fill', category: 'Talk', tags: ['video', 'call', 'zoom', 'camera'] },
  { name: 'ph:chats-circle-fill', category: 'Talk', tags: ['group', 'chat', 'conversation', 'messages'] },
  
  // PEOPLE
  { name: 'ph:users-fill', category: 'People', tags: ['group', 'family', 'team', 'people'] },
  { name: 'ph:user-circle-fill', category: 'People', tags: ['profile', 'person', 'account', 'user'] },
  { name: 'ph:baby-fill', category: 'People', tags: ['baby', 'kid', 'child', 'infant'] },
  { name: 'ph:student-fill', category: 'People', tags: ['student', 'school', 'learn', 'education'] },
  { name: 'ph:user-focus-fill', category: 'People', tags: ['person', 'individual', 'profile', 'user'] },
  { name: 'ph:handshake-fill', category: 'People', tags: ['relationship', 'partner', 'meet', 'handshake'] },
  
  // PERSONAL
  { name: 'ph:smiley-fill', category: 'Personal', tags: ['mood', 'happy', 'wellness', 'smile'] },
  { name: 'ph:lock-key-fill', category: 'Personal', tags: ['security', 'password', 'safe', 'key'] },
  { name: 'ph:crown-fill', category: 'Personal', tags: ['goal', 'achievement', 'win', 'success'] },
  { name: 'ph:fingerprint-fill', category: 'Personal', tags: ['id', 'auth', 'biometric', 'security'] },
  { name: 'ph:calendar-fill', category: 'Personal', tags: ['schedule', 'date', 'calendar', 'plan'] },
  { name: 'ph:clipboard-text-fill', category: 'Personal', tags: ['tasks', 'notes', 'list', 'todo'] },
  { name: 'ph:book-fill', category: 'Personal', tags: ['read', 'book', 'learning', 'study'] },
  
  // WORK
  { name: 'ph:briefcase-fill', category: 'Work', tags: ['work', 'job', 'career', 'business'] },
  { name: 'ph:presentation-fill', category: 'Work', tags: ['meeting', 'present', 'slides', 'presentation'] },
  { name: 'ph:folder-fill', category: 'Work', tags: ['project', 'files', 'documents', 'folder'] },
  { name: 'ph:calendar-check-fill', category: 'Work', tags: ['deadline', 'schedule', 'task', 'due'] },
  
  // ADDITIONAL USEFUL ICONS
  { name: 'ph:airplane-fill', category: 'Personal', tags: ['travel', 'flight', 'vacation', 'trip'] },
  { name: 'ph:bicycle-fill', category: 'Personal', tags: ['bike', 'cycling', 'exercise', 'transport'] },
  { name: 'ph:sparkle-fill', category: 'Personal', tags: ['special', 'celebrate', 'sparkle', 'magic'] },
  { name: 'ph:flag-fill', category: 'Personal', tags: ['milestone', 'goal', 'flag', 'achievement'] },
  { name: 'ph:gift-fill', category: 'Personal', tags: ['gift', 'present', 'birthday', 'celebration'] },
  { name: 'ph:tree-fill', category: 'Home', tags: ['outdoor', 'yard', 'tree', 'garden'] },
  { name: 'ph:pizza-fill', category: 'Personal', tags: ['food', 'pizza', 'takeout', 'eat'] },
  { name: 'ph:shopping-bag-fill', category: 'Personal', tags: ['shopping', 'store', 'buy', 'bag'] },
  { name: 'ph:compass-fill', category: 'Personal', tags: ['travel', 'navigation', 'compass', 'explore'] },
  { name: 'ph:umbrella-fill', category: 'Finance', tags: ['insurance', 'protection', 'umbrella', 'coverage'] },
  { name: 'ph:coffee-fill', category: 'Personal', tags: ['coffee', 'drink', 'caffeine', 'morning'] },
  { name: 'ph:cooking-pot-fill', category: 'Home', tags: ['cooking', 'kitchen', 'food', 'meal'] },
  { name: 'ph:shopping-cart-fill', category: 'Personal', tags: ['groceries', 'shopping', 'store', 'cart'] },
];
