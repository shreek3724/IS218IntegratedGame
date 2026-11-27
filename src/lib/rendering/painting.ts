import type { Cell, Painting } from "../domain/game";

export function drawPainting(
  canvas: HTMLCanvasElement,
  painting: Painting,
  cleared: (layer: number, cell: Cell) => boolean,
) {
  const brush = canvas.getContext("2d");
  if (!brush) return;
  brush.setTransform(canvas.width / 480, 0, 0, canvas.height / 560, 0, 0);
  function fill(color: string, path: string) {
    if (!brush) return;
    brush.fillStyle = color;
    brush.fill(new Path2D(path));
  }
  function oval(
    color: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
    if (!brush) return;
    brush.fillStyle = color;
    brush.beginPath();
    brush.ellipse(x, y, width, height, 0, 0, Math.PI * 2);
    brush.fill();
  }

  const sky = brush.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, "#f4dfcc");
  sky.addColorStop(1, "#fcf2d7");
  brush.fillStyle = sky;
  brush.fillRect(0, 0, 480, 560);
  oval("#efbc68", 340, 104, 37, 37);
  fill("#fff5e9", "M28 118 Q62 98 92 110 Q125 103 151 117 Q89 132 28 118");
  fill("#fff5e9", "M258 63 Q296 40 344 64 Q295 70 258 63");
  fill(
    "#a5a3b8",
    "M0 248 Q66 212 104 171 Q150 145 195 216 Q219 243 256 222 Q324 160 368 215 Q418 247 480 211 V560 H0Z",
  );
  fill("#a6b9b7", "M0 280 Q76 244 119 235 T224 258 T335 239 T480 260 V560 H0Z");
  fill("#acb68a", "M0 303 Q100 250 192 296 T343 289 Q415 265 480 276 V560 H0Z");
  fill("#768e75", "M0 367 Q89 298 183 338 T330 322 Q419 290 480 321 V560 H0Z");
  fill("#c0bf90", "M0 393 Q79 382 155 413 T320 387 Q405 343 480 365 V520 H0Z");
  fill("#8c9d71", "M0 465 Q98 434 182 478 T357 455 Q431 411 480 441 V560 H0Z");
  fill(
    "#b8d6d6",
    "M280 302 C341 337 172 358 189 410 C207 463 323 459 329 560 H135 C171 492 219 471 166 432 C106 383 318 340 280 302Z",
  );
  fill(
    "#dfede4",
    "M281 309 C324 338 159 368 183 409 C174 377 328 340 281 309Z",
  );
  fill("#647e66", "M0 514 Q78 475 168 522 T340 523 Q420 485 480 514 V560 H0Z");
  fill("#f3e6be", "M255 284 H285 V309 H255Z");
  fill("#a86754", "M248 286 L268 268 L292 286Z");
  fill("#686c57", "M266 294 H273 V309 H266Z");
  for (const [x, y, height] of [
    [74, 389, 92],
    [103, 400, 123],
    [134, 419, 76],
    [406, 373, 44],
    [438, 389, 53],
  ]) {
    fill("#6b674b", `M${x - 2} ${y - height} h4 v${height} h-4Z`);
    if (x < 150)
      fill(
        "#426756",
        `M${x} ${y - height} Q${x + 29} ${y - 13} ${x} ${y - 18} Q${x - 25} ${y - 10} ${x} ${y - height}Z`,
      );
    else oval("#57795d", x, y - height + 10, 21, 20);
  }
  for (let index = 0; index < 42; index++) {
    oval("#e8dba6", (index * 37) % 480, 533 + ((index * 13) % 23), 1.7, 2.4);
  }

  const width = 480 / painting.size,
    height = 560 / painting.size;
  for (const [index, layer] of [...painting.layers.entries()].reverse()) {
    for (const cell of layer.cells) {
      if (cleared(index, cell)) continue;
      const [column, row] = cell.split(",").map(Number);
      const x = column * width,
        y = row * height;
      brush.save();
      brush.beginPath();
      brush.rect(x, y, width, height);
      brush.clip();
      if (layer.kind === "varnish") {
        brush.fillStyle = "#bc79275c";
        brush.fillRect(x, y, width, height);
      } else if (layer.kind === "overpaint") {
        oval(
          "#76634aba",
          x + width * 0.55,
          y + height * 0.48,
          width * 0.48,
          height * 0.43,
        );
        oval(
          "#8a745ca0",
          x + width * 0.28,
          y + height * 0.68,
          width * 0.35,
          height * 0.23,
        );
      } else {
        brush.fillStyle = "#493d3973";
        brush.fillRect(x, y, width, height);
        for (let speck = 0; speck < 65; speck++) {
          oval(
            "#3b2d2557",
            x + (((speck * 37 + column * 19) % 103) * width) / 103,
            y + (((speck * 59 + row * 17) % 107) * height) / 107,
            1.1 + (speck % 3) * 0.35,
            1.2,
          );
        }
      }
      brush.restore();
    }
  }
}
