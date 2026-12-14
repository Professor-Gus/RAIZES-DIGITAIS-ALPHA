export type SpeciesId = 'ipe' | 'araucaria' | 'bromelia' | 'samambaia';

export type TimeOfDay = 'amanhecer' | 'dia' | 'entardecer' | 'noite';

export type BiomePresetId = 'atlantico' | 'cerrado' | 'noturno';

export interface PlantInstance {
  id: string;
  species: SpeciesId;
  /** Horizontal position normalized 0.05..0.95 */
  xRatio: number;
  /** Depth/ground placement normalized 0 (far hill) to 1 (foreground) */
  depth: number;
  scale: number;
  seed: number;
  /** Growth progress 0..1 */
  growth: number;
}

export interface EnvironmentState {
  timeOfDay: TimeOfDay;
  /** Wind speed in km/h (0 - 40) */
  windSpeed: number;
  /** Rain intensity in % (0 - 100) */
  rainIntensity: number;
  /** Solar luminosity in % (10 - 100) */
  sunlight: number;
}

export interface SpeciesInfo {
  id: SpeciesId;
  name: string;
  scientificName: string;
  biome: string;
  heightNote: string;
  description: string;
  accentHex: string;
  imagePath: string;
}

export const SPECIES_CATALOG: SpeciesInfo[] = [
  {
    id: 'ipe',
    name: 'Ipê-amarelo',
    scientificName: 'Handroanthus chrysotrichus',
    biome: 'Cerrado e Mata Atlântica',
    heightNote: 'Árvore de dossel · 6 a 14 m',
    description:
      'Floresce em cachos dourados vibrantes quando o ar fica mais seco, atraindo polinizadores e cobrindo o solo de pétalas.',
    accentHex: '#D99B16',
    imagePath: '/src/assets/images/botanical_ipe_amarelo_1796825495510.jpg',
  },
  {
    id: 'araucaria',
    name: 'Araucária',
    scientificName: 'Araucaria angustifolia',
    biome: 'Mata de Araucárias',
    heightNote: 'Conífera nativa · 20 a 35 m',
    description:
      'Árvore milenar de copa em formato de taça que filtra a neblina das serras e abriga aves como a gralha-azul.',
    accentHex: '#2F6849',
    imagePath: '/src/assets/images/botanical_araucaria_1796825497465.jpg',
  },
  {
    id: 'bromelia',
    name: 'Bromélia-coral',
    scientificName: 'Aechmea fasciata',
    biome: 'Sub-bosque Tropical',
    heightNote: 'Herbácea epífita · 0,4 a 0,8 m',
    description:
      'Suas folhas formam um cálice natural que retém água da chuva, criando micro-habitats essenciais para a fauna.',
    accentHex: '#D15443',
    imagePath: '/src/assets/images/botanical_bromelia_1796825495511.jpg',
  },
  {
    id: 'samambaia',
    name: 'Samambaia-nativa',
    scientificName: 'Dicksonia sellowiana',
    biome: 'Floresta Úmida',
    heightNote: 'Pteridófita · 0,6 a 1,8 m',
    description:
      'Desenrola seus báculos jovens sob a sombra úmida das árvores maiores, protegendo o solo contra erosão.',
    accentHex: '#3B8258',
    imagePath: '/src/assets/images/botanical_samambaia_1796825496445.jpg',
  },
];

export interface BiomePreset {
  id: BiomePresetId;
  name: string;
  subtitle: string;
  environment: EnvironmentState;
  plants: PlantInstance[];
}

export const BIOME_PRESETS: BiomePreset[] = [
  {
    id: 'atlantico',
    name: 'Mata Atlântica',
    subtitle: 'Manhã úmida · Neblina leve e bromélias',
    environment: {
      timeOfDay: 'amanhecer',
      windSpeed: 12,
      rainIntensity: 20,
      sunlight: 78,
    },
    plants: [
      { id: 'p-1', species: 'araucaria', xRatio: 0.16, depth: 0.32, scale: 1.05, seed: 14, growth: 1 },
      { id: 'p-2', species: 'ipe', xRatio: 0.38, depth: 0.48, scale: 0.96, seed: 29, growth: 1 },
      { id: 'p-3', species: 'samambaia', xRatio: 0.27, depth: 0.78, scale: 1.0, seed: 42, growth: 1 },
      { id: 'p-4', species: 'bromelia', xRatio: 0.56, depth: 0.84, scale: 1.08, seed: 63, growth: 1 },
      { id: 'p-5', species: 'araucaria', xRatio: 0.76, depth: 0.36, scale: 1.12, seed: 81, growth: 1 },
      { id: 'p-6', species: 'samambaia', xRatio: 0.85, depth: 0.75, scale: 0.92, seed: 95, growth: 1 },
    ],
  },
  {
    id: 'cerrado',
    name: 'Cerrado Dourado',
    subtitle: 'Meio-dia claro · Ipês em floração plena',
    environment: {
      timeOfDay: 'dia',
      windSpeed: 16,
      rainIntensity: 0,
      sunlight: 95,
    },
    plants: [
      { id: 'c-1', species: 'ipe', xRatio: 0.22, depth: 0.42, scale: 1.12, seed: 11, growth: 1 },
      { id: 'c-2', species: 'ipe', xRatio: 0.52, depth: 0.35, scale: 0.94, seed: 37, growth: 1 },
      { id: 'c-3', species: 'bromelia', xRatio: 0.34, depth: 0.82, scale: 1.0, seed: 55, growth: 1 },
      { id: 'c-4', species: 'ipe', xRatio: 0.79, depth: 0.54, scale: 1.06, seed: 74, growth: 1 },
      { id: 'c-5', species: 'samambaia', xRatio: 0.65, depth: 0.86, scale: 0.88, seed: 88, growth: 1 },
    ],
  },
  {
    id: 'noturno',
    name: 'Serra Noturna',
    subtitle: 'Noite estrelada · Vagalumes e chuva serena',
    environment: {
      timeOfDay: 'noite',
      windSpeed: 8,
      rainIntensity: 35,
      sunlight: 40,
    },
    plants: [
      { id: 'n-1', species: 'araucaria', xRatio: 0.18, depth: 0.38, scale: 1.15, seed: 21, growth: 1 },
      { id: 'n-2', species: 'araucaria', xRatio: 0.62, depth: 0.30, scale: 1.02, seed: 47, growth: 1 },
      { id: 'n-3', species: 'samambaia', xRatio: 0.39, depth: 0.76, scale: 1.05, seed: 64, growth: 1 },
      { id: 'n-4', species: 'bromelia', xRatio: 0.74, depth: 0.82, scale: 1.1, seed: 79, growth: 1 },
      { id: 'n-5', species: 'ipe', xRatio: 0.86, depth: 0.52, scale: 0.9, seed: 91, growth: 1 },
    ],
  },
];

export const TIME_OF_DAY_OPTIONS: {
  id: TimeOfDay;
  label: string;
  hourHint: string;
}[] = [
  { id: 'amanhecer', label: 'Amanhecer', hourHint: '06:15' },
  { id: 'dia', label: 'Dia', hourHint: '12:30' },
  { id: 'entardecer', label: 'Entardecer', hourHint: '17:50' },
  { id: 'noite', label: 'Noite', hourHint: '22:10' },
];
