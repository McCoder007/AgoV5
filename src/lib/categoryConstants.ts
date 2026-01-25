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
    keywords: [
      'doctor', 'dr', 'meds', 'medication', 'pill', 'tablet', 'prescription', 'rx', 'pharmacy', 
      'refill', 'sick', 'ill', 'flu', 'cold', 'fever', 'covid', 'vaccine', 'shot', 'booster', 
      'hospital', 'clinic', 'urgent care', 'er', 'emergency', 'ambulance', 'dentist', 'dental', 
      'tooth', 'teeth', 'cleaning', 'cavity', 'filling', 'braces', 'orthodontist', 'vision', 
      'eye', 'optometrist', 'glasses', 'contacts', 'lenses', 'therapy', 'therapist', 'counseling', 
      'psychologist', 'psychiatrist', 'mental health', 'checkup', 'physical', 'exam', 'blood work', 
      'lab', 'dermatologist', 'skin', 'vitamin', 'supplement', 'pain', 'headache', 'migraine', 
      'injury', 'recover', 'surgery', 'operation', 'insurance', 'hsa', 'fsa'
    ],
    priority: 3
  },
  fitness: {
    keywords: [
      'gym', 'workout', 'exercise', 'train', 'training', 'lift', 'weights', 'strength', 'cardio', 
      'run', 'runner', 'jog', 'sprint', 'treadmill', 'walk', 'hike', 'swim', 'pool', 'lap', 
      'bike', 'cycle', 'cycling', 'spin', 'peloton', 'yoga', 'pilates', 'stretch', 'flexibility', 
      'hiit', 'crossfit', 'bootcamp', 'class', 'sport', 'soccer', 'basketball', 'tennis', 'golf', 
      'dance', 'climb', 'boulder', 'row', 'rowing', 'active', 'steps', 'calories', 'apple watch', 
      'fitbit', 'garmin', 'strava', 'nike', 'protein', 'pre-workout', 'creatine', 'coach', 
      'trainer', 'pt', 'barbell', 'dumbbell', 'kettlebell'
    ],
    priority: 3
  },
  pets: {
    keywords: [
      'dog', 'pup', 'puppy', 'canine', 'cat', 'kitten', 'kitty', 'feline', 'pet', 'animal', 
      'vet', 'veterinarian', 'flea', 'tick', 'heartworm', 'shot', 'vaccination', 'rabies', 
      'groom', 'groomer', 'bath', 'nail', 'trim', 'brush', 'walk', 'walker', 'sitter', 
      'boarding', 'kennel', 'daycare', 'food', 'kibble', 'treat', 'litter', 'box', 'poop', 
      'scoop', 'leash', 'collar', 'harness', 'toy', 'bed', 'cage', 'crate', 'tank', 'aquarium', 
      'fish', 'bird', 'hamster', 'guinea pig', 'rabbit', 'bunny', 'reptile', 'turtle'
    ],
    priority: 2
  },
  car: {
    keywords: [
      'car', 'auto', 'vehicle', 'truck', 'suv', 'van', 'motorcycle', 'bike', 'drive', 'ride', 
      'gas', 'fuel', 'petrol', 'diesel', 'charge', 'ev', 'tesla', 'oil', 'change', 'lube', 
      'filter', 'tire', 'wheel', 'rotate', 'rotation', 'alignment', 'balance', 'flat', 'air', 
      'pressure', 'wash', 'detail', 'wax', 'vacuum', 'clean', 'interior', 'exterior', 'repair', 
      'mechanic', 'shop', 'service', 'maintenance', 'brake', 'pad', 'rotor', 'fluid', 'wiper', 
      'battery', 'jump', 'inspection', 'smog', 'emissions', 'registration', 'tab', 'tag', 
      'license', 'dmv', 'renewal', 'insurance', 'geico', 'progressive', 'aaa', 'tow', 
      'parking', 'ticket', 'toll', 'fastrak', 'ezpass'
    ],
    priority: 2
  },
  home: {
    keywords: [
      'home', 'house', 'apartment', 'condo', 'flat', 'room', 'living', 'kitchen', 'bath', 
      'bedroom', 'garage', 'basement', 'attic', 'clean', 'tidy', 'organize', 'declutter', 
      'chore', 'dust', 'vacuum', 'sweep', 'mop', 'scrub', 'wash', 'laundry', 'clothes', 
      'fold', 'iron', 'dry clean', 'trash', 'garbage', 'rubbish', 'recycle', 'bin', 'compost', 
      'dish', 'dishwasher', 'plant', 'water', 'garden', 'yard', 'lawn', 'mow', 'grass', 
      'weed', 'rake', 'leaf', 'snow', 'shovel', 'plow', 'gutter', 'roof', 'paint', 'wall', 
      'decor', 'furniture', 'assemble', 'repair', 'fix', 'tool', 'hardware', 'depot', 'lowes', 
      'ikea', 'appliance', 'fridge', 'oven', 'stove', 'microwave', 'heater', 'ac', 'hvac', 
      'filter', 'furnace', 'plumbing', 'leak', 'clog', 'sink', 'toilet', 'shower', 'drain', 
      'electric', 'bulb', 'light', 'battery', 'smoke detector', 'filter'
    ],
    priority: 5
  },
  finance: {
    keywords: [
      'money', 'cash', 'card', 'credit', 'debit', 'visa', 'amex', 'mastercard', 'bank', 
      'account', 'checking', 'savings', 'transfer', 'deposit', 'withdraw', 'atm', 'balance', 
      'budget', 'expense', 'spend', 'cost', 'price', 'bill', 'pay', 'payment', 'due', 
      'rent', 'mortgage', 'lease', 'loan', 'debt', 'interest', 'fee', 'fine', 'tax', 
      'irs', 'refund', 'audit', 'cpa', 'accountant', 'turbotax', 'invest', 'stock', 
      'share', 'market', 'trade', 'crypto', 'bitcoin', 'eth', 'wallet', 'portfolio', 
      '401k', 'ira', 'roth', 'retirement', 'wealth', 'net worth', 'statement', 'invoice', 
      'receipt', 'subscription', 'renew', 'membership', 'dues', 'utility', 'electric', 
      'water', 'gas', 'sewer', 'internet', 'cable', 'comcast', 'verizon', 'att', 't-mobile'
    ],
    priority: 4
  },
  work: {
    keywords: [
      'work', 'job', 'career', 'office', 'remote', 'wfh', 'company', 'corp', 'business', 
      'startup', 'client', 'customer', 'boss', 'manager', 'lead', 'ceo', 'cto', 'colleague', 
      'coworker', 'team', 'staff', 'employee', 'recruit', 'hire', 'interview', 'resume', 
      'cv', 'linkedin', 'apply', 'application', 'offer', 'contract', 'salary', 'wage', 
      'payroll', 'paystub', 'bonus', 'raise', 'promotion', 'meeting', 'sync', 'standup', 
      'review', 'performance', 'quarterly', 'q1', 'q2', 'q3', 'q4', 'deadline', 'due', 
      'project', 'task', 'jira', 'trello', 'asana', 'slack', 'zoom', 'teams', 'email', 
      'presentation', 'slide', 'deck', 'powerpoint', 'keynote', 'spreadsheet', 'excel', 
      'sheet', 'report', 'doc', 'proposal', 'timesheet', 'expense', 'reimburse'
    ],
    priority: 4
  },
  tech: {
    keywords: [
      'tech', 'technology', 'computer', 'pc', 'mac', 'macbook', 'laptop', 'desktop', 
      'screen', 'monitor', 'display', 'keyboard', 'mouse', 'trackpad', 'hardware', 'software', 
      'app', 'program', 'code', 'coding', 'dev', 'developer', 'bug', 'debug', 'git', 
      'github', 'terminal', 'server', 'cloud', 'aws', 'azure', 'google', 'drive', 'dropbox', 
      'icloud', 'backup', 'restore', 'update', 'upgrade', 'install', 'download', 'upload', 
      'wifi', 'internet', 'network', 'router', 'modem', 'connection', 'bluetooth', 'pair', 
      'device', 'gadget', 'phone', 'mobile', 'smartphone', 'iphone', 'android', 'pixel', 
      'samsung', 'tablet', 'ipad', 'kindle', 'ereader', 'watch', 'wearable', 'headphones', 
      'earbuds', 'airpods', 'speaker', 'printer', 'ink', 'toner', 'scan', 'battery', 
      'charge', 'charger', 'cable', 'usb', 'hdmi', 'game', 'gaming', 'console', 'ps5', 
      'xbox', 'nintendo', 'switch', 'steam'
    ],
    priority: 4
  },
  people: {
    keywords: [
      'people', 'person', 'human', 'family', 'parent', 'mom', 'dad', 'mother', 'father', 
      'child', 'kid', 'baby', 'toddler', 'son', 'daughter', 'brother', 'sister', 'sibling', 
      'grandma', 'grandpa', 'cousin', 'aunt', 'uncle', 'niece', 'nephew', 'spouse', 
      'partner', 'husband', 'wife', 'boyfriend', 'girlfriend', 'friend', 'buddy', 'pal', 
      'bestie', 'neighbor', 'guest', 'visitor', 'group', 'crowd', 'school', 'teacher', 
      'student', 'classmate', 'principal', 'daycare', 'nanny', 'babysitter', 'wedding', 
      'bride', 'groom', 'funeral', 'party', 'birthday', 'anniversary', 'shower', 'reunion', 
      'gathering', 'dinner', 'lunch', 'brunch', 'date', 'social', 'event', 'meetup'
    ],
    priority: 3
  },
  talk: {
    keywords: [
      'talk', 'speak', 'chat', 'discuss', 'conversation', 'gossip', 'catch up', 'hang out', 
      'call', 'phone', 'ring', 'dial', 'facetime', 'video', 'skype', 'whatsapp', 'signal', 
      'telegram', 'messenger', 'dm', 'pm', 'text', 'sms', 'message', 'email', 'mail', 
      'inbox', 'reply', 'respond', 'answer', 'contact', 'reach out', 'write', 'letter', 
      'card', 'post', 'note', 'thank you', 'invite', 'rsvp', 'announce', 'share', 'tell', 
      'ask', 'question', 'feedback', 'review'
    ],
    priority: 3
  },
  personal: {
    keywords: [
      'personal', 'self', 'me', 'myself', 'care', 'wellness', 'mindfulness', 'meditate', 
      'meditation', 'headspace', 'calm', 'journal', 'diary', 'write', 'blog', 'reflect', 
      'goal', 'habit', 'routine', 'morning', 'evening', 'sleep', 'nap', 'rest', 'relax', 
      'hobby', 'interest', 'passion', 'learn', 'study', 'course', 'class', 'lesson', 
      'skill', 'read', 'book', 'novel', 'library', 'listen', 'podcast', 'music', 'art', 
      'draw', 'paint', 'sketch', 'craft', 'knit', 'sew', 'diy', 'cook', 'bake', 'recipe', 
      'chef', 'hair', 'haircut', 'barber', 'salon', 'trim', 'dye', 'style', 'shave', 
      'beard', 'wax', 'nails', 'manicure', 'pedicure', 'mani', 'pedi', 'spa', 'massage', 
      'facial', 'makeup', 'beauty', 'skin'
    ],
    priority: 5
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
