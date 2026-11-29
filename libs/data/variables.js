const padiCertifications = [
  { name: "Scuba Diver", maxDepth: 12 },
  { name: "Open Water Diver", maxDepth: 18 },
  { name: "Adventure Diver", maxDepth: 30 },
  { name: "Advanced Open Water Diver", maxDepth: 30 },
  { name: "Rescue Diver", maxDepth: 30 },
  { name: "Deep Diver (Specialty)", maxDepth: 40 },
  { name: "Enriched Air (Nitrox) Diver", maxDepth: 40 },
  { name: "Wreck Diver (Specialty)", maxDepth: 40 },
  { name: "Cavern Diver (Specialty)", maxDepth: 40 },
  { name: "Night Diver (Specialty)", maxDepth: 30 },
  { name: "Master Scuba Diver", maxDepth: 40 },
  { name: "Divemaster", maxDepth: 40 },
];

const diveCategories = [
  { name: "Reef", iconUrl: "/icons/reef.svg " }, // Barriera corallina / Scogliera
  { name: "Wreck", iconUrl: "/icons/wreck.svg" }, // Relitto
  { name: "Cavern / Cave", iconUrl: "/icons/cave.svg" }, // Grotta / Caverna
  { name: "Wall", iconUrl: "/icons/wall.svg" }, // Parete verticale
  { name: "Sandy Bottom", iconUrl: "/icons/sand.svg" }, // Fondale sabbioso
  { name: "Pinnacle", iconUrl: "/icons/pinnacle.svg" }, // Secca / Pinnacolo
  { name: "Drift", iconUrl: "/icons/drift.svg" }, // Immersione in corrente
  { name: "Muck", iconUrl: "/icons/muck.svg" }, // Fondale fangoso/detritico (macro-fotografia)
  { name: "Blue Hole", iconUrl: "/icons/blue hole.svg" }, // Dolina marina / Voragine
  { name: "Lagoon", iconUrl: "/icons/lagoon.svg" }, // Laguna / Acque basse
];

export { diveCategories, padiCertifications };
