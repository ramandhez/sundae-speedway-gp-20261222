// Game configuration and constants for Sundae Speedway GP

export const GAME_TITLE = "Sundae Speedway GP";
export const BEST_KEY = "sundae_speedway_best_times";
export const TOTAL_LAPS = 3;
export const TOTAL_KARTS = 8;
export const STEP = 1 / 60;

export const CANVAS_WIDTH = 1024;
export const CANVAS_HEIGHT = 768;

export const KARTS_CONFIG = [
  { id: 0, name: "Sprinkle Sprinter", color: "#ff69b4", secondary: "#ffffff", skill: 0.95, isPlayer: true },
  { id: 1, name: "Choco Cruiser", color: "#8b4513", secondary: "#ffd700", skill: 0.9, isPlayer: false },
  { id: 2, name: "Vanilla Veloce", color: "#fff8dc", secondary: "#1e90ff", skill: 0.88, isPlayer: false },
  { id: 3, name: "Matcha Mach", color: "#2e8b57", secondary: "#adff2f", skill: 0.85, isPlayer: false },
  { id: 4, name: "Berry Bullet", color: "#dc143c", secondary: "#00ffff", skill: 0.83, isPlayer: false },
  { id: 5, name: "Caramel Comet", color: "#d2691e", secondary: "#ff8c00", skill: 0.80, isPlayer: false },
  { id: 6, name: "Minty Motor", color: "#48d1cc", secondary: "#00008b", skill: 0.78, isPlayer: false },
  { id: 7, name: "Truffle Turbo", color: "#4b0082", secondary: "#da70d6", skill: 0.75, isPlayer: false }
];

export const ITEM_TYPES = {
  NONE: 0,
  BOOST: 1,      // Comet Boost: speed burst
  SYRUP: 2,      // Slick Syrup: puddle dropped behind
  SHIELD: 3      // Bubble Shield: blocks one hit/spin
};
