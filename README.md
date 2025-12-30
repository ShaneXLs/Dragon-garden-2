# Dragon Garden - MVP

A cozy web-based dragon raising and garden decoration game built with React, Three.js, and Firebase.

## Features

### Core Systems
- **Dragon System**: 6 elemental types (Fire, Water, Nature, Air, Crystal, Shadow) with personality traits
- **Evolution System**: Dragons grow from Egg → Baby → Teen → Adult with cosmetic changes
- **Care Mechanics**: Feed, Wash, Pet, and Play with your dragons
- **Stat Management**: Hunger, Energy, Cleanliness, Happiness with passive decay
- **Bond System**: Build relationships with dragons through care and interactions

### Egg System
- Incubate eggs with countdown timers (2 minutes for testing)
- Mystery, Element, and Seasonal egg types
- Hatch reveal animations with element/personality reveals

### Garden Customization
- Meadow zone (MVP)
- 10 decoration types
- 3 habitat types with stat bonuses
- Drag-and-drop placement system

### Quest System
- 3 daily quests with automatic reset
- Story quest chain for progression
- Reward system with coins and crystals

### Minigames
1. **Egg Warmth**: Keep heat in the sweet spot for 20 seconds
2. **Clean-Up Swipe**: Tap dirty spots to clean your dragon

### Economy
- Coins for regular purchases
- Crystals for premium items
- Wandering merchant with rotating inventory

### 3D Graphics
- Three.js dragon models with idle/walk animations
- Element-specific particle trails
- Interactive 3D garden scene

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **State Management**: Zustand with persistence
- **Database**: Firebase Firestore
- **Authentication**: Firebase Anonymous Auth
- **3D Graphics**: Three.js + React Three Fiber
- **Styling**: Tailwind CSS

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Firebase account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd dragon-garden-2
```

2. Install dependencies:
```bash
npm install
```

3. Configure Firebase:
   - Create a Firebase project at https://console.firebase.google.com
   - Enable Firestore Database
   - Enable Authentication (Anonymous provider)
   - Copy your Firebase config
   - Update `src/services/firebase.config.ts` with your credentials:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

4. Run the development server:
```bash
npm run dev
```

5. Open your browser to `http://localhost:5173`

## Project Structure

```
src/
├── components/
│   ├── screens/        # Main app screens
│   │   ├── GardenScreen.tsx
│   │   ├── DragonListScreen.tsx
│   │   ├── DragonDetailScreen.tsx
│   │   ├── EggScreen.tsx
│   │   ├── QuestScreen.tsx
│   │   ├── MerchantScreen.tsx
│   │   ├── InventoryScreen.tsx
│   │   ├── CustomizeScreen.tsx
│   │   └── MinigameScreen.tsx
│   ├── ui/            # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   └── StatBar.tsx
│   └── three/         # Three.js 3D components
│       ├── DragonModel.tsx
│       ├── TrailParticles.tsx
│       └── Garden3DScene.tsx
├── stores/            # Zustand state management
│   ├── playerStore.ts
│   ├── dragonStore.ts
│   ├── eggStore.ts
│   ├── questStore.ts
│   ├── merchantStore.ts
│   ├── inventoryStore.ts
│   └── gardenStore.ts
├── services/          # Firebase service layer
│   ├── firebase.config.ts
│   ├── auth.service.ts
│   ├── player.service.ts
│   ├── dragon.service.ts
│   ├── egg.service.ts
│   ├── quest.service.ts
│   ├── merchant.service.ts
│   └── inventory.service.ts
├── utils/             # Helper functions and constants
│   ├── constants.ts
│   └── helpers.ts
├── types/             # TypeScript type definitions
│   └── index.ts
└── App.tsx            # Main application component
```

## Game Flow

### New Player Experience
1. App loads → Anonymous authentication
2. New player created with starting resources (500 coins, 5 crystals)
3. Receives starter Mystery Egg
4. Story quests initialized
5. Daily quests generated

### Core Loop
1. Hatch eggs to get dragons
2. Care for dragons (feed, wash, pet, play)
3. Build bond through interactions
4. Evolve dragons (Baby → Teen → Adult)
5. Complete quests for rewards
6. Buy items from merchant
7. Customize garden with decorations

## Configuration

Key game parameters can be adjusted in `src/utils/constants.ts`:

```typescript
export const GAME_CONFIG = {
  EGG_INCUBATION_TIME: 2 * 60 * 1000, // 2 minutes
  MERCHANT_AVAILABILITY_DURATION: 4 * 60 * 60 * 1000, // 4 hours
  STAT_DECAY_RATE: { ... },
  EVOLUTION_REQUIREMENTS: { ... },
  // ... more settings
};
```

## Testing

### Quick Testing Tips
- Egg incubation is set to 2 minutes for fast testing
- Use browser dev tools to inspect Firestore data
- Check console for any Firebase errors
- Use Zustand dev tools for state debugging

### Test Checklist
- [ ] Anonymous auth works
- [ ] New player creation
- [ ] Egg incubation and hatching
- [ ] Dragon care actions update stats
- [ ] Bond points accumulate
- [ ] Evolution requirements met and working
- [ ] Daily quests generate and track progress
- [ ] Merchant inventory loads and purchases work
- [ ] Minigames provide rewards
- [ ] 3D dragons render with animations
- [ ] Particle trails appear when dragons move

## Future Expansion

The codebase is structured to easily add:
- New zones (forest, desert, mountains, etc.)
- Additional dragon elements
- More minigames
- Social features (trading, visiting gardens)
- Breeding system
- Day/night cycle
- Seasonal events
- More customization options

## Troubleshooting

### Firebase Connection Issues
- Check your Firebase config in `firebase.config.ts`
- Ensure Firestore rules allow anonymous read/write
- Verify Authentication is enabled

### Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Three.js Performance
- Reduce MAX_PARTICLES in TrailParticles.tsx
- Limit visible dragons to 1-2
- Disable shadows in production

## License

MIT

## Credits

Built for Dragon Garden MVP - A cozy dragon raising game experience.
