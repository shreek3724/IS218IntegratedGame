export const tools = ["swab", "brush", "heat_lamp"] as const;
export const skipLayerPenalty = 20;
export type Tool = (typeof tools)[number];
export type Cell = `${number},${number}`;
export type Mixture = readonly [number | null, number | null, number | null];
export type Layer = Readonly<{
  kind: "dirt" | "overpaint" | "varnish";
  title: string;
  cells: readonly Cell[];
  tool: Tool;
  mixture: Mixture;
  clues: readonly string[];
  overlay: string;
  penalty: number;
}>;
export type Painting = Readonly<{
  id: string;
  title: string;
  size: number;
  layers: readonly [Layer, ...Layer[]];
}>;

export function validMixture(mixture: Mixture) {
  return (
    mixture.length === 3 &&
    mixture.every(
      (part) =>
        part !== null && Number.isInteger(part) && part >= 0 && part <= 100,
    ) &&
    mixture.reduce<number>((sum, part) => sum + (part ?? 0), 0) === 100
  );
}

export class GameSession {
  #index = 0;
  #cleared = new Map<number, Set<Cell>>();
  #integrity = 100;
  #attempts = 0;
  #correct = 0;
  #skips = 0;
  #mixture: Mixture = [0, 0, 0];
  cell: Cell | null = null;
  tool: Tool | null = null;

  constructor(
    readonly painting: Painting,
    readonly runId: string,
  ) {}

  get layer() {
    return this.painting.layers[this.#index] as Layer | undefined;
  }
  get layerIndex() {
    return this.#index;
  }
  get integrity() {
    return this.#integrity;
  }
  get attempts() {
    return this.#attempts;
  }
  get correctMoves() {
    return this.#correct;
  }
  get skips() {
    return this.#skips;
  }
  get mixture(): Mixture {
    return [...this.#mixture];
  }
  get complete() {
    return !this.layer;
  }
  get score() {
    return Math.round(
      this.integrity * 0.6 +
        (this.#attempts ? this.#correct / this.#attempts : 0) * 40,
    );
  }

  isCleared(layerIndex: number, cell: Cell) {
    return this.#cleared.get(layerIndex)?.has(cell) ?? false;
  }

  setSolvent(index: 0 | 1 | 2, value: number | null) {
    const remaining = this.#mixture.reduce<number>(
      (left, part, current) => (current === index ? left : left - (part ?? 0)),
      100,
    );
    const next = [...this.#mixture] as [
      number | null,
      number | null,
      number | null,
    ];
    next[index] =
      value === null || !Number.isFinite(value)
        ? null
        : Math.max(0, Math.min(remaining, Math.trunc(value)));
    this.#mixture = next;
  }

  apply() {
    const { layer, cell, tool } = this;
    if (!layer || !cell || !tool) return "unavailable";
    const failure = !layer.cells.includes(cell)
      ? "wrong-cell"
      : this.isCleared(this.#index, cell)
        ? "repeated"
        : tool !== layer.tool
          ? "wrong-tool"
          : !validMixture(this.#mixture) ||
              !layer.mixture.every(
                (part, index) => part === this.#mixture[index],
              )
            ? "wrong-mixture"
            : null;
    if (failure) {
      this.#attempts++;
      this.#integrity = Math.max(0, this.#integrity - layer.penalty);
      return failure;
    }
    return this.#clearCells(layer, [cell]);
  }

  skipLayer() {
    const layer = this.layer;
    if (!layer) return "unavailable";
    this.#skips++;
    this.#integrity = Math.max(0, this.#integrity - skipLayerPenalty);
    return this.#clearCells(layer, layer.cells);
  }

  #clearCells(layer: Layer, cells: readonly Cell[]) {
    const cleared = this.#cleared.get(this.#index) ?? new Set<Cell>();
    const previousCount = cleared.size;
    for (const cell of cells) cleared.add(cell);
    this.#cleared.set(this.#index, cleared);
    const newlyCleared = cleared.size - previousCount;
    this.#attempts += newlyCleared;
    this.#correct += newlyCleared;
    if (cleared.size !== layer.cells.length) return "cleared";
    this.#index++;
    return this.complete ? "complete" : "layer-complete";
  }
}
