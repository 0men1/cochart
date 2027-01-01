import { DrawingType, DrawingOptions } from "cochart-charts";
import { LocalStorage } from "@/lib/localStorage";

// Remembers the most recently applied style options per drawing type, so a new
// drawing inherits the last look the user chose instead of the class defaults.
// Persisted to localStorage and mirrored in an in-memory cache for cheap reads.

const STORAGE_KEY = "cochart-drawing-defaults";

export type DrawingDefaults = Partial<Record<DrawingType, Partial<DrawingOptions>>>;

let cache: DrawingDefaults | null = null;

function read(): DrawingDefaults {
  if (cache === null) {
    cache = LocalStorage.getItem<DrawingDefaults>(STORAGE_KEY) ?? {};
  }
  return cache;
}

// The last-used style options for a drawing type, or undefined if the user has
// never customised one. New drawings merge this over their class defaults.
export function getLastDrawingOptions(
  type: DrawingType,
): Partial<DrawingOptions> | undefined {
  return read()[type];
}

// Per-drawing state that must never carry over to the next new drawing of the
// same type — otherwise hiding/locking one shape would make future ones spawn
// invisible or unmovable.
const PER_DRAWING_KEYS: (keyof DrawingOptions)[] = ["visible", "locked"];

// Record the options a user just applied to a drawing as the new default for
// that type. Per-drawing state (visibility/lock) is stripped first.
export function rememberDrawingOptions(
  type: DrawingType,
  options: Partial<DrawingOptions>,
): void {
  const cleaned: Partial<DrawingOptions> = { ...options };
  for (const key of PER_DRAWING_KEYS) delete cleaned[key];

  const next: DrawingDefaults = { ...read(), [type]: cleaned };
  cache = next;
  LocalStorage.setItem(STORAGE_KEY, next);
}

// Test seam: drop the in-memory cache so the next read re-hydrates from storage.
export function __resetDrawingDefaultsCache(): void {
  cache = null;
}
