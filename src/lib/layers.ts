/**
 * The four protocol layers and their colours. The walkthrough bricks, the
 * layer tables and the diagrams all take their colour from here, so a layer
 * looks the same wherever a student meets it.
 */
export type LayerKey = "app" | "transport" | "network" | "link";

/** Fills and outlines. Text on top of a fill uses `--l-on`. */
export const layerColour = (key: LayerKey) => `var(--l-${key})`;

/** The same hue at a shade that is readable as text on a page or panel. */
export const layerInk = (key: LayerKey) => `var(--l-${key}-ink)`;
