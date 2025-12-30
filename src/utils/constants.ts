export const GAME_CONFIG = {
  // Timers (in milliseconds)
  EGG_INCUBATION_TIME: 2 * 60 * 1000, // 2 minutes for testing
  MERCHANT_AVAILABILITY_DURATION: 4 * 60 * 60 * 1000, // 4 hours
  MERCHANT_SPAWN_HOUR: 12, // 12:00 UTC
  DAILY_QUEST_RESET_HOUR: 0, // 00:00 UTC
  
  // Stats decay rates (per minute)
  STAT_DECAY_RATE: {
    hunger: 2,
    energy: 1.5,
    cleanliness: 1,
    happiness: 0.5,
  },
  
  // Max stats
  MAX_STAT_VALUE: 100,
  
  // Care action effects
  CARE_EFFECTS: {
    feed: { hunger: 30, happiness: 5 },
    wash: { cleanliness: 40, happiness: 10 },
    pet: { happiness: 20, bondPoints: 5 },
    play: { happiness: 25, energy: -15, bondPoints: 10 },
  },
  
  // Evolution requirements
  EVOLUTION_REQUIREMENTS: {
    BabyToTeen: {
      bondLevel: 10,
      careStreak: 2,
    },
    TeenToAdult: {
      bondLevel: 30,
      minigamePlays: 5,
    },
  },
  
  // Bond level requirements
  BOND_POINTS_PER_LEVEL: 50,
  
  // Starting resources
  STARTING_COINS: 500,
  STARTING_CRYSTALS: 5,
  
  // Particle lifetimes (in seconds)
  TRAIL_PARTICLE_LIFETIME: 15,
};

export const ELEMENT_COLORS = {
  Fire: '#FF6B35',
  Water: '#4ECDC4',
  Nature: '#95E1D3',
  Air: '#C7CEEA',
  Crystal: '#E8D5E8',
  Shadow: '#5E5E7E',
};

export const DECORATIONS = [
  { id: 'bench', name: 'Wooden Bench', price: 50 },
  { id: 'flower_pot', name: 'Flower Pot', price: 30 },
  { id: 'rock', name: 'Decorative Rock', price: 20 },
  { id: 'lantern', name: 'Garden Lantern', price: 60 },
  { id: 'pond', name: 'Small Pond', price: 80 },
  { id: 'tree', name: 'Decorative Tree', price: 100 },
  { id: 'grass_tuft', name: 'Grass Tuft', price: 15 },
  { id: 'mushroom', name: 'Decorative Mushroom', price: 25 },
  { id: 'stone_path', name: 'Stone Path', price: 40 },
  { id: 'fountain_base', name: 'Fountain Base', price: 120 },
];

export const HABITATS = [
  { 
    id: 'water_habitat', 
    name: 'Water Habitat', 
    price: 200, 
    effect: { stat: 'cleanliness', amount: 5 } 
  },
  { 
    id: 'fire_habitat', 
    name: 'Fire Habitat', 
    price: 200, 
    effect: { stat: 'energy', amount: 5 } 
  },
  { 
    id: 'nature_habitat', 
    name: 'Nature Habitat', 
    price: 200, 
    effect: { stat: 'hunger', amount: 5 } 
  },
];

export const FOODS = [
  { id: 'apple', name: 'Fresh Apple', price: 10, effect: 15 },
  { id: 'fish', name: 'Grilled Fish', price: 20, effect: 25 },
  { id: 'berries', name: 'Berry Mix', price: 15, effect: 20 },
  { id: 'meat', name: 'Dragon Meat', price: 30, effect: 35 },
];

export const DAILY_QUEST_TEMPLATES = [
  {
    id: 'feed_dragons',
    title: 'Feed Time',
    description: 'Feed any dragon 3 times',
    objective: { type: 'feed' as const, target: 3 },
    rewards: { coins: 50 },
  },
  {
    id: 'play_minigame',
    title: 'Game Time',
    description: 'Play 1 minigame',
    objective: { type: 'minigame' as const, target: 1 },
    rewards: { coins: 75 },
  },
  {
    id: 'collect_coins',
    title: 'Coin Collector',
    description: 'Collect 100 coins',
    objective: { type: 'collect_coins' as const, target: 100 },
    rewards: { coins: 50, crystals: 1 },
  },
  {
    id: 'play_with_dragon',
    title: 'Playtime',
    description: 'Play with any dragon 2 times',
    objective: { type: 'play' as const, target: 2 },
    rewards: { coins: 60 },
  },
];

export const STORY_QUESTS = [
  {
    id: 'welcome',
    title: 'Welcome to Dragon Garden',
    description: 'Start your dragon raising adventure!',
    objectives: [
      { type: 'customize' as const, target: 1, description: 'Place 1 decoration' },
    ],
    rewards: { coins: 100 },
  },
  {
    id: 'first_hatch',
    title: 'Your First Dragon',
    description: 'Hatch your first dragon egg',
    objectives: [
      { type: 'hatch' as const, target: 1, description: 'Hatch 1 egg' },
    ],
    rewards: { coins: 150, crystals: 2 },
  },
  {
    id: 'first_evolution',
    title: 'Growing Up',
    description: 'Evolve your dragon to Teen stage',
    objectives: [
      { type: 'evolve' as const, target: 1, description: 'Evolve 1 dragon' },
    ],
    rewards: { coins: 200, crystals: 3 },
  },
];
