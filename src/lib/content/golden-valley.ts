import { tools, validMixture, type Cell, type Painting } from "../domain/game";

const allCells = Array.from(
  { length: 16 },
  (_, index): Cell => `${index % 4},${Math.floor(index / 4)}`,
);

export const goldenValley = {
  id: "golden-valley",
  title: "Golden Valley",
  size: 4,
  layers: [
    {
      kind: "dirt",
      title: "Surface Dirt",
      cells: allCells,
      tool: "swab",
      mixture: [70, 30, 0],
      overlay: "dark dusty film",
      penalty: 10,
      clues: [
        "The outer film is loose and dry. Begin with the gentlest treatment.",
        "Keep acid out of this first mixture.",
        "Use seven parts water to three parts oil.",
        "Treat the whole canvas with a soft swab.",
      ],
    },
    {
      kind: "overpaint",
      title: "Overpaint",
      cells: ["1,1", "2,1", "1,2", "2,2"],
      tool: "brush",
      mixture: [20, 70, 10],
      overlay: "muddy corrective paint",
      penalty: 10,
      clues: [
        "A later repair hides the heart of the landscape.",
        "The solution is oil-led, but a small acidic note is needed.",
        "Use two parts water, seven parts oil, and one part acid.",
        "Use the brush on the four centre cells.",
      ],
    },
    {
      kind: "varnish",
      title: "Aged Varnish",
      cells: allCells,
      tool: "heat_lamp",
      mixture: [10, 20, 70],
      overlay: "amber veil",
      penalty: 10,
      clues: [
        "The final amber veil covers the entire landscape.",
        "This treatment is acid-led, warmed carefully with a heat lamp.",
        "Use one part water, two parts oil, and seven parts acid.",
        "Treat every canvas cell.",
      ],
    },
  ],
} as const satisfies Painting;

export function validPainting(painting: Painting) {
  const { id, title, size, layers } = painting;
  return (
    !!id.trim() &&
    !!title.trim() &&
    Number.isInteger(size) &&
    size > 0 &&
    layers.length > 0 &&
    layers.every(
      (layer) =>
        !!layer.title.trim() &&
        !!layer.overlay.trim() &&
        layer.clues.length > 0 &&
        layer.clues.every((clue) => !!clue.trim()) &&
        tools.includes(layer.tool) &&
        Number.isInteger(layer.penalty) &&
        layer.penalty >= 0 &&
        validMixture(layer.mixture) &&
        layer.cells.length > 0 &&
        new Set(layer.cells).size === layer.cells.length &&
        layer.cells.every(
          (cell) =>
            /^(0|[1-9]\d*),(0|[1-9]\d*)$/.test(cell) &&
            cell.split(",").every((coordinate) => Number(coordinate) < size),
        ),
    )
  );
}
