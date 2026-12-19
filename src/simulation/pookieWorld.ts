import { DedicatedPathwayId } from './pathwayViews';

export type PookieCategory = 'human' | 'animal' | 'fantasy' | 'biological';

export type PookieCharacterId =
  // Humans
  | 'scientist_girl'
  | 'scientist_boy'
  | 'scientist_tube'
  | 'scientist_coffee'
  | 'scientist_microscope'
  | 'student_reading'
  | 'scientist_concerned'
  | 'scientist_celebrate'
  | 'scientist_magnifying'
  | 'scientist_watering'
  // Animals
  | 'bunny'
  | 'kitten'
  | 'puppy'
  | 'panda'
  | 'teddy'
  | 'duckling'
  | 'hamster'
  | 'fox'
  | 'frog'
  | 'capybara'
  // Fantasy
  | 'ghost'
  | 'star'
  | 'cloud'
  | 'mushroom'
  | 'sprite'
  | 'butterfly'
  // Biological
  | 'bacteria'
  | 'dna'
  | 'molecule'
  | 'yeast';

export interface PookieCharacterMeta {
  id: PookieCharacterId;
  name: string;
  category: PookieCategory;
  defaultActivity: string;
  accentHex: string;
}

export const POOKIE_CHARACTER_CATALOG: Record<
  PookieCharacterId,
  PookieCharacterMeta
> = {
  scientist_girl: {
    id: 'scientist_girl',
    name: 'Dr. Pipette',
    category: 'human',
    defaultActivity: 'Waving from the laboratory bench',
    accentHex: '#F6C9D2',
  },
  scientist_boy: {
    id: 'scientist_boy',
    name: 'Researcher Leo',
    category: 'human',
    defaultActivity: 'Checking clipboard kinetics',
    accentHex: '#C9E4F5',
  },
  scientist_tube: {
    id: 'scientist_tube',
    name: 'Lab Assistant Mei',
    category: 'human',
    defaultActivity: 'Carrying a bubbling culture tube',
    accentHex: '#CDEBD8',
  },
  scientist_coffee: {
    id: 'scientist_coffee',
    name: 'Dr. Espresso',
    category: 'human',
    defaultActivity: 'Walking with morning lab coffee',
    accentHex: '#F6D5BE',
  },
  scientist_microscope: {
    id: 'scientist_microscope',
    name: 'Microscopist Hana',
    category: 'human',
    defaultActivity: 'Looking through a pastel microscope',
    accentHex: '#DDD2F5',
  },
  student_reading: {
    id: 'student_reading',
    name: 'Scholar Milo',
    category: 'human',
    defaultActivity: 'Sitting on books reading pathway papers',
    accentHex: '#C9E4F5',
  },
  scientist_concerned: {
    id: 'scientist_concerned',
    name: 'Safety Officer Pip',
    category: 'human',
    defaultActivity: 'Inspecting an enzyme knockout alert',
    accentHex: '#F6C9D2',
  },
  scientist_celebrate: {
    id: 'scientist_celebrate',
    name: 'Dr. Sparkle',
    category: 'human',
    defaultActivity: 'Celebrating completed pathway yield',
    accentHex: '#F8E7A9',
  },
  scientist_magnifying: {
    id: 'scientist_magnifying',
    name: 'Analyst Sora',
    category: 'human',
    defaultActivity: 'Examining enzyme rates with a lens',
    accentHex: '#DDD2F5',
  },
  scientist_watering: {
    id: 'scientist_watering',
    name: 'Botanist Kiko',
    category: 'human',
    defaultActivity: 'Watering tiny laboratory sprouts',
    accentHex: '#CDEBD8',
  },
  bunny: {
    id: 'bunny',
    name: 'Mochi Bunny',
    category: 'animal',
    defaultActivity: 'Hopping softly near the flasks',
    accentHex: '#F6C9D2',
  },
  kitten: {
    id: 'kitten',
    name: 'Purrfect Kitten',
    category: 'animal',
    defaultActivity: 'Swaying tail beside the bench',
    accentHex: '#F6D5BE',
  },
  puppy: {
    id: 'puppy',
    name: 'Biscuit Puppy',
    category: 'animal',
    defaultActivity: 'Trotting playfully with a ball',
    accentHex: '#F8E7A9',
  },
  panda: {
    id: 'panda',
    name: 'Bamboozle Panda',
    category: 'animal',
    defaultActivity: 'Napping calmly on field notes',
    accentHex: '#CDEBD8',
  },
  teddy: {
    id: 'teddy',
    name: 'Honey Bear',
    category: 'animal',
    defaultActivity: 'Holding a tiny beaker',
    accentHex: '#F6D5BE',
  },
  duckling: {
    id: 'duckling',
    name: 'Pip Duckling',
    category: 'animal',
    defaultActivity: 'Waddling along the lab promenade',
    accentHex: '#F8E7A9',
  },
  hamster: {
    id: 'hamster',
    name: 'Glucose Hamster',
    category: 'animal',
    defaultActivity: 'Snacking on sweet sugar crystals',
    accentHex: '#F6D5BE',
  },
  fox: {
    id: 'fox',
    name: 'Saffron Fox',
    category: 'animal',
    defaultActivity: 'Curled up by pathway charts',
    accentHex: '#F6D5BE',
  },
  frog: {
    id: 'frog',
    name: 'Minty Frog',
    category: 'animal',
    defaultActivity: 'Sitting serenely with rosy cheeks',
    accentHex: '#CDEBD8',
  },
  capybara: {
    id: 'capybara',
    name: 'Zen Capybara',
    category: 'animal',
    defaultActivity: 'Balancing an ATP citrus on head',
    accentHex: '#F8E7A9',
  },
  ghost: {
    id: 'ghost',
    name: 'Boo Spirit',
    category: 'fantasy',
    defaultActivity: 'Floating gently above beakers',
    accentHex: '#DDD2F5',
  },
  star: {
    id: 'star',
    name: 'Twinkle Star',
    category: 'fantasy',
    defaultActivity: 'Glowing softly at reaction milestones',
    accentHex: '#F8E7A9',
  },
  cloud: {
    id: 'cloud',
    name: 'Nimbi Cloud',
    category: 'fantasy',
    defaultActivity: 'Drifting calmly across the lab sky',
    accentHex: '#C9E4F5',
  },
  mushroom: {
    id: 'mushroom',
    name: 'Spore Cap',
    category: 'fantasy',
    defaultActivity: 'Sprouting cheerfully beside yeast',
    accentHex: '#F6C9D2',
  },
  sprite: {
    id: 'sprite',
    name: 'Enzyme Sprite',
    category: 'fantasy',
    defaultActivity: 'Sparkling near catalytic sites',
    accentHex: '#DDD2F5',
  },
  butterfly: {
    id: 'butterfly',
    name: 'Pastel Morpho',
    category: 'fantasy',
    defaultActivity: 'Fluttering gracefully around blooms',
    accentHex: '#C9E4F5',
  },
  bacteria: {
    id: 'bacteria',
    name: 'Rosie E. coli',
    category: 'biological',
    defaultActivity: 'Scuttling along metabolic pathways',
    accentHex: '#F6C9D2',
  },
  dna: {
    id: 'dna',
    name: 'Helix Buddy',
    category: 'biological',
    defaultActivity: 'Twirling gently in cytosolic buffer',
    accentHex: '#C9E4F5',
  },
  molecule: {
    id: 'molecule',
    name: 'Glu-chan',
    category: 'biological',
    defaultActivity: 'Floating softly through hexose steps',
    accentHex: '#DDD2F5',
  },
  yeast: {
    id: 'yeast',
    name: 'Saccharo Puff',
    category: 'biological',
    defaultActivity: 'Blowing bubbly fermentation droplets',
    accentHex: '#F8E7A9',
  },
};

export interface PathwayPookieScene {
  pathwayId: DedicatedPathwayId;
  primaryCharacter: PookieCharacterId;
  secondaryCharacter?: PookieCharacterId;
  motion: 'bob' | 'float' | 'orbit' | 'bubble' | 'wave' | 'couple';
  caption: string;
}

export const PATHWAY_POOKIE_SCENES: Record<
  DedicatedPathwayId,
  PathwayPookieScene
> = {
  glycolysis: {
    pathwayId: 'glycolysis',
    primaryCharacter: 'molecule',
    secondaryCharacter: 'hamster',
    motion: 'couple',
    caption: 'Glucose splitting to pyruvate',
  },
  ppp: {
    pathwayId: 'ppp',
    primaryCharacter: 'scientist_tube',
    secondaryCharacter: 'star',
    motion: 'wave',
    caption: 'Generating cozy NADPH',
  },
  tca: {
    pathwayId: 'tca',
    primaryCharacter: 'bunny',
    secondaryCharacter: 'dna',
    motion: 'orbit',
    caption: 'Cruising around the Krebs ring',
  },
  fermentation: {
    pathwayId: 'fermentation',
    primaryCharacter: 'yeast',
    secondaryCharacter: 'bacteria',
    motion: 'bubble',
    caption: 'Bubbling cheerful ethanol',
  },
  terpene: {
    pathwayId: 'terpene',
    primaryCharacter: 'scientist_magnifying',
    secondaryCharacter: 'butterfly',
    motion: 'float',
    caption: 'Collecting fragrant terpenes',
  },
  amino: {
    pathwayId: 'amino',
    primaryCharacter: 'frog',
    secondaryCharacter: 'molecule',
    motion: 'couple',
    caption: 'Linking friendly amino chains',
  },
  fatty: {
    pathwayId: 'fatty',
    primaryCharacter: 'scientist_boy',
    secondaryCharacter: 'capybara',
    motion: 'bob',
    caption: 'Weaving long acyl chains',
  },
};

export interface PromenadePair {
  id: string;
  characters: [PookieCharacterId, PookieCharacterId];
  activityLabel: string;
  speedClass: 'pookie-walk-across' | 'pookie-run-loop';
}

export interface RestingCornerScene {
  id: string;
  character: PookieCharacterId;
  companion?: PookieCharacterId;
  label: string;
}

export interface SessionCastSelection {
  headerCompanion: PookieCharacterId;
  cornerBuddy: RestingCornerScene;
  walkingPair: PromenadePair;
  chasingPair: PromenadePair;
  stationaryScene: RestingCornerScene;
  loaderScientist: PookieCharacterId;
  loaderMolecule: PookieCharacterId;
}

const HEADER_COMPANIONS: PookieCharacterId[] = [
  'student_reading',
  'cloud',
  'kitten',
  'scientist_girl',
  'capybara',
];

const CORNER_BUDDIES: RestingCornerScene[] = [
  { id: 'pandas', character: 'panda', companion: 'butterfly', label: 'Studying notes' },
  { id: 'fox-sleep', character: 'fox', companion: 'star', label: 'Resting calmly' },
  { id: 'microscope', character: 'scientist_microscope', companion: 'ghost', label: 'Inspecting slides' },
  { id: 'watering', character: 'scientist_watering', companion: 'mushroom', label: 'Tending cultures' },
];

const WALKING_PAIRS: PromenadePair[] = [
  {
    id: 'hand-in-hand',
    characters: ['scientist_girl', 'bunny'],
    activityLabel: 'Dr. Pipette & Mochi Bunny strolling across the lab',
    speedClass: 'pookie-walk-across',
  },
  {
    id: 'coffee-stroll',
    characters: ['scientist_coffee', 'capybara'],
    activityLabel: 'Dr. Espresso & Zen Capybara walking calmly',
    speedClass: 'pookie-walk-across',
  },
  {
    id: 'research-buddies',
    characters: ['scientist_boy', 'teddy'],
    activityLabel: 'Researcher Leo & Honey Bear carrying notes together',
    speedClass: 'pookie-walk-across',
  },
];

const CHASING_PAIRS: PromenadePair[] = [
  {
    id: 'playful-chase',
    characters: ['puppy', 'duckling'],
    activityLabel: 'Biscuit Puppy & Pip Duckling trotting playfully',
    speedClass: 'pookie-run-loop',
  },
  {
    id: 'ferm-dash',
    characters: ['bacteria', 'yeast'],
    activityLabel: 'Rosie E. coli & Saccharo Puff exploring pathways',
    speedClass: 'pookie-run-loop',
  },
  {
    id: 'sprite-dash',
    characters: ['kitten', 'sprite'],
    activityLabel: 'Purrfect Kitten & Enzyme Sprite playing',
    speedClass: 'pookie-run-loop',
  },
];

const STATIONARY_SCENES: RestingCornerScene[] = [
  { id: 'books', character: 'student_reading', companion: 'frog', label: 'Reading metabolic papers' },
  { id: 'bench-nap', character: 'panda', companion: 'ghost', label: 'Cozy lab bench nap' },
  { id: 'gardener', character: 'scientist_watering', companion: 'mushroom', label: 'Watering bio-sprouts' },
  { id: 'optics', character: 'scientist_microscope', companion: 'dna', label: 'Checking sample slides' },
];

export function selectSessionCast(seed: number): SessionCastSelection {
  const idx = Math.abs(Math.floor(seed));
  return {
    headerCompanion: HEADER_COMPANIONS[idx % HEADER_COMPANIONS.length],
    cornerBuddy: CORNER_BUDDIES[idx % CORNER_BUDDIES.length],
    walkingPair: WALKING_PAIRS[idx % WALKING_PAIRS.length],
    chasingPair: CHASING_PAIRS[(idx + 1) % CHASING_PAIRS.length],
    stationaryScene: STATIONARY_SCENES[(idx + 2) % STATIONARY_SCENES.length],
    loaderScientist: idx % 2 === 0 ? 'scientist_tube' : 'scientist_microscope',
    loaderMolecule: idx % 2 === 0 ? 'molecule' : 'bacteria',
  };
}
