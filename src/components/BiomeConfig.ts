export type BiomeId = "manguezal" | "amazonia" | "taiga" | "caatinga" | "pantanal";

export interface BiomeDefinition {
  id: BiomeId;
  name: string;
  subtitle: string;
  description: string;
  elements: string[];
  accentHex: string;
  secondaryHex: string;
  badgeText: string;
  gradientClass: string;
  borderClass: string;
}

export const BIOME_DEFINITIONS: BiomeDefinition[] = [
  {
    id: "manguezal",
    name: "Manguezal",
    subtitle: "Raízes aéreas, água e biodiversidade",
    description:
      "Ecossistema costeiro de transição entre rios e oceanos, berçário natural protegido por raízes entrelaçadas.",
    elements: ["Raízes aéreas", "Maré & estuário", "Berçário marinho"],
    accentHex: "#39E75F",
    secondaryHex: "#00D9FF",
    badgeText: "Ecossistema Costeiro",
    gradientClass: "from-[#064E32]/85 via-[#022B1D]/95 to-[#00D9FF]/15",
    borderClass: "border-[#39E75F]/65",
  },
  {
    id: "amazonia",
    name: "Amazônia",
    subtitle: "Floresta tropical, rios e biodiversidade",
    description:
      "Maior floresta tropical do planeta, conectando dossel exuberante, rios voadores e biodiversidade única.",
    elements: ["Floresta tropical", "Rios e igarapés", "Biodiversidade"],
    accentHex: "#A3FF12",
    secondaryHex: "#39E75F",
    badgeText: "Dossel Tropical",
    gradientClass: "from-[#064E32]/90 via-[#022B1D]/95 to-[#A3FF12]/15",
    borderClass: "border-[#A3FF12]/65",
  },
  {
    id: "taiga",
    name: "Taiga",
    subtitle: "Florestas de coníferas e clima frio",
    description:
      "Floresta boreal formada por pinheiros e abetos resilientes ao inverno rigoroso e grandes ciclos de carbono.",
    elements: ["Coníferas", "Clima frio", "Armazenamento de carbono"],
    accentHex: "#00D9FF",
    secondaryHex: "#39E75F",
    badgeText: "Floresta Boreal",
    gradientClass: "from-[#022B1D]/95 via-[#064E32]/80 to-[#00D9FF]/25",
    borderClass: "border-[#00D9FF]/70",
  },
  {
    id: "caatinga",
    name: "Caatinga",
    subtitle: "Vegetação adaptada à seca",
    description:
      "Bioma exclusivamente brasileiro de caules resistentes, cactáceas e estratégias inteligentes de economia hídrica.",
    elements: ["Adaptação à seca", "Solo semiárido", "Flora resistente"],
    accentHex: "#A3FF12",
    secondaryHex: "#00D9FF",
    badgeText: "Semiárido Vivo",
    gradientClass: "from-[#064E32]/85 via-[#022B1D]/95 to-[#A3FF12]/20",
    borderClass: "border-[#A3FF12]/60",
  },
  {
    id: "pantanal",
    name: "Pantanal",
    subtitle: "Áreas alagadas e animais",
    description:
      "Maior planície alagável do mundo, guiada pelo pulso das águas entre tuiuiús, onças e rica vida aquática.",
    elements: ["Áreas alagadas", "Fauna silvestre", "Pulso das águas"],
    accentHex: "#00D9FF",
    secondaryHex: "#A3FF12",
    badgeText: "Planície Alagável",
    gradientClass: "from-[#022B1D]/95 via-[#064E32]/85 to-[#00D9FF]/20",
    borderClass: "border-[#00D9FF]/65",
  },
];

export type TriggerTopicIcon =
  | "fauna"
  | "flora"
  | "water"
  | "tech"
  | "preserve"
  | "default";

export function detectTriggerTopicIcon(phrase: string): TriggerTopicIcon {
  const lower = (phrase || "").toLowerCase();
  if (lower.includes("tecnolog") || lower.includes("digital") || lower.includes("drone") || lower.includes("sensor")) {
    return "tech";
  }
  if (lower.includes("anim") || lower.includes("fauna") || lower.includes("bicho") || lower.includes("onça") || lower.includes("ave")) {
    return "fauna";
  }
  if (lower.includes("preserv") || lower.includes("proteg") || lower.includes("cuidar") || lower.includes("conservar")) {
    return "preserve";
  }
  if (lower.includes("água") || lower.includes("agua") || lower.includes("rio") || lower.includes("pantanal") || lower.includes("mar")) {
    return "water";
  }
  if (lower.includes("flora") || lower.includes("planta") || lower.includes("árvore") || lower.includes("arvore") || lower.includes("mangue")) {
    return "flora";
  }
  return "default";
}
