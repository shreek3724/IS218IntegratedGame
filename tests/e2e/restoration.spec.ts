import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { goldenValley } from "../../src/lib/content/golden-valley";

const heading = (page: Page, name: string) =>
  page.getByRole("heading", { name, exact: true });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string) =>
  page.getByRole("link", { name, exact: true });
const dialog = (page: Page) =>
  page.getByRole("dialog", { name: "How to Play!" });
const applySolvent = (page: Page) =>
  button(page, "Apply Solvent OR Double Click the Box");
const history = (page: Page) => page.locator("main li");

async function signIn(page: Page, name = "Ada", password = "art-demo") {
  await page.getByLabel("Sign-in name").fill(name);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await button(page, "Sign in").click();
}

async function finish(page: Page, recovery = false) {
  const names = ["Water", "Oil", "Acid"];
  const canvas = page.locator("canvas");
  const image = () =>
    canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  for (const [index, layer] of goldenValley.layers.entries()) {
    await expect(heading(page, layer.title)).toBeVisible();
    for (const name of names) await page.getByLabel(name + " %").fill("0");
    for (const [part, name] of names.entries())
      await page.getByLabel(name + " %").fill(String(layer.mixture[part]));
    if (recovery && index === 0) {
      const before = await image();
      await button(page, "Brush").click();
      await button(page, "Cell 0,0").press("Enter");
      await applySolvent(page).click();
      await expect(page.getByRole("status")).toHaveText(
        "Wrong tool for this layer.",
      );
      await expect(page.getByLabel("Painting integrity")).toHaveAttribute(
        "value",
        "90",
      );
      expect(await image()).toBe(before);
    }
    await button(page, ["Swab", "Brush", "Heat lamp"][index]).click();
    for (const cell of layer.cells) {
      const checkReveal = recovery && index === 0 && cell === "0,0";
      const before = checkReveal ? await image() : "";
      await button(page, "Cell " + cell).click();
      await applySolvent(page).click();
      if (checkReveal) await expect.poll(image).not.toBe(before);
    }
  }
  await expect(heading(page, "Results")).toBeVisible();
  await expect(
    page.getByText(`Final score: ${recovery ? 93 : 100}/100`),
  ).toBeVisible();
  if (recovery) {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      button(page, "Download PNG").click(),
    ]);
    expect(download.suggestedFilename()).toBe("golden-valley.png");
    expect(await readFile(await download.path())).toEqual(
      Buffer.from((await image()).split(",")[1], "base64"),
    );
  }
}

async function openHistory(page: Page, count: number) {
  await link(page, "Restoration History").click();
  await expect(heading(page, "Restoration History")).toBeVisible();
  await expect(history(page)).toHaveCount(count);
}

test("prerendered routes guard direct visits and reloads", async ({ page }) => {
  for (const route of ["./", "game/", "results/", "history/", "profile/"]) {
    expect((await page.goto(route))?.ok()).toBe(true);
    await expect(heading(page, "Demo sign-in")).toBeVisible();
    expect((await page.reload())?.ok()).toBe(true);
    await expect(heading(page, "Demo sign-in")).toBeVisible();
  }
});

test("tutorial close placement and live restoration indicators", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await signIn(page);
  const close = button(page, "Close instructions");
  const title = heading(page, "How to Play!");
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const closeBox = (await close.boundingBox())!;
    const titleBox = (await title.boundingBox())!;
    const dialogBox = (await dialog(page).boundingBox())!;
    expect(closeBox.x).toBeGreaterThan(titleBox.x + titleBox.width);
    expect(closeBox.y).toBe(titleBox.y);
    expect(
      dialogBox.x + dialogBox.width - closeBox.x - closeBox.width,
    ).toBeLessThan(32);
  }
  await close.click();
  const objective = page.getByText("Layer objective:");
  await expect(objective).toContainText("0 / 16 target cells cleared");
  await expect(objective).toHaveCSS(
    "font-size",
    await heading(page, "Current note").evaluate(
      (element) => getComputedStyle(element).fontSize,
    ),
  );
  await expect(objective).toHaveCSS("font-weight", "700");
  const integrity = page.getByRole("progressbar", {
    name: "Painting integrity",
  });
  const fill = page.locator(".integrity-fill");
  const apply = applySolvent(page);
  await expect(integrity).toHaveAttribute("value", "100");
  await expect(fill).toHaveCSS(
    "background-color",
    "color(srgb 0.141176 0.513726 0.294118)",
  );
  await page.getByLabel("Water %").fill("70");
  await page.getByLabel("Oil %").fill("30");
  await button(page, "Cell 0,0").click();
  await button(page, "Swab").click();
  await apply.click();
  await expect(objective).toContainText("1 / 16 target cells cleared");
  await button(page, "Cell 1,0").click();
  await button(page, "Brush").click();
  for (let remaining = 90; remaining >= 0; remaining -= 10) {
    await apply.click();
    await expect(integrity).toHaveAttribute("value", String(remaining));
    if (remaining === 50) {
      await expect(fill).toHaveCSS(
        "background-color",
        "color(srgb 0.894118 0.72549 0)",
      );
    }
  }
  await expect(fill).toHaveCSS("width", "0px");
  await expect(page.locator(".integrity-track")).toHaveCSS(
    "border-top-color",
    "color(srgb 0.756863 0.176471 0.196078)",
  );
  await expect(page.getByText("0%", { exact: true })).toBeVisible();
});

test("mobile tutorial, layout, keyboard selection, and solvent boundaries", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await signIn(page);
  await expect(dialog(page)).toBeVisible();
  await button(page, "Cell 0,0").evaluate((cell) => cell.focus());
  await expect(button(page, "Close instructions")).toBeFocused();
  await page.keyboard.press("Escape");
  await page.mouse.click(1, 1);
  await expect(dialog(page)).toBeVisible();
  await button(page, "Close instructions").press("Enter");
  const integrity = page.getByLabel("Painting integrity");
  const board = page.getByRole("group", { name: "Restoration board" });
  expect((await integrity.boundingBox())!.y).toBeLessThan(
    (await board.boundingBox())!.y,
  );
  const reminder = page.getByText(
    "Select a cell and a tool before applying solvent.",
  );
  expect((await reminder.boundingBox())!.y).toBeGreaterThan(
    (await heading(page, "Current note").boundingBox())!.y,
  );
  expect((await reminder.boundingBox())!.y).toBeLessThan(
    (await button(page, "Swab").boundingBox())!.y,
  );
  const apply = applySolvent(page);
  const boardBox = (await board.boundingBox())!;
  const applyBox = (await apply.boundingBox())!;
  expect(applyBox.y).toBeGreaterThan(boardBox.y + boardBox.height);
  expect(applyBox.y + applyBox.height).toBeLessThan(
    (await button(page, "Swab").boundingBox())!.y,
  );
  const liquid = page.getByTestId("mixture-liquid");
  await expect(liquid).toHaveAttribute("height", "0");
  for (const name of ["Swab", "Brush", "Heat lamp"])
    await expect(button(page, name).locator("svg")).toBeVisible();
  const oil = page.getByLabel("Oil %");
  const acid = page.getByLabel("Acid %");
  const acidSlider = page.getByRole("slider", { name: "Acid slider" });
  await expect(page.getByLabel("Mixture progress")).toHaveAttribute(
    "value",
    "0",
  );
  await page.getByLabel("Water %").fill("70");
  await expect(liquid).toHaveAttribute("fill", "rgb(131 181 204)");
  await expect(page.getByText("Add 30 percentage points.")).toBeVisible();
  await oil.fill("80");
  await expect(liquid).toHaveAttribute("height", "46");
  await expect(liquid).toHaveAttribute("fill", "rgb(139 182 180)");
  await expect(oil).toHaveValue("30");
  await expect(page.getByLabel("Water %")).toHaveValue("70");
  await expect(acid).toHaveValue("0");
  await expect(page.getByText("Maximum mixture total is 100%.")).toBeVisible();
  await expect(page.getByLabel("Mixture progress")).toHaveAttribute(
    "value",
    "100",
  );
  for (const slider of await page.getByRole("slider").all()) {
    await expect(slider).toHaveAttribute("min", "0");
    await expect(slider).toHaveAttribute("max", "100");
  }
  await acidSlider.press("ArrowRight");
  await expect(acidSlider).toHaveValue("0");
  await oil.fill("29.9");
  await expect(page.getByText("Add 1 percentage point.")).toBeVisible();
  await acidSlider.press("ArrowRight");
  await expect(acid).toHaveValue("1");
  await expect(apply).toBeDisabled();
  await button(page, "Cell 0,0").press("Enter");
  await expect(apply).toBeDisabled();
  await button(page, "Swab").click();
  await expect(reminder).toBeVisible();
  await expect(apply).toBeEnabled();
  await oil.fill("30");
  await acid.fill("");
  await oil.fill("30");
  await expect(page.getByText("Enter 0 for any blank solvent.")).toBeVisible();
  await expect(apply).toBeDisabled();
  await finish(page);
  await openHistory(page, 1);
  await expect(history(page).first().locator("canvas")).toBeVisible();
});

test("desktop places Apply Solvent above Tools in the right column", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("./");
  await signIn(page);
  await button(page, "Close instructions").click();
  const board = (await page
    .getByRole("group", { name: "Restoration board" })
    .boundingBox())!;
  const tools = (await page
    .getByRole("group", { name: "Tools" })
    .boundingBox())!;
  const apply = (await applySolvent(page).boundingBox())!;
  expect(apply.x).toBeGreaterThan(board.x + board.width);
  expect(apply.y + apply.height).toBeLessThan(tools.y);
});

test("double-click treats one cell and skips finish and record a round", async ({
  page,
}) => {
  await page.goto("./");
  await signIn(page);
  await button(page, "Close instructions").click();
  const cell = button(page, "Cell 0,0");
  const integrity = page.getByLabel("Painting integrity");
  const skip = button(page, "Skip Layer");
  await cell.dblclick();
  await expect(integrity).toHaveAttribute("value", "100");
  await page.getByLabel("Water %").fill("70");
  await page.getByLabel("Oil %").fill("30");
  await button(page, "Swab").click();
  await cell.dblclick();
  await expect(page.getByText("Layer objective:")).toContainText("1 / 16");
  await expect(integrity).toHaveAttribute("value", "100");

  await expect(skip).toHaveAccessibleDescription("-20% Painting Integrity");
  await skip.click();
  await expect(heading(page, "Overpaint")).toBeVisible();
  await expect(page.getByText("Restoration progress:")).toContainText(
    "16 / 36",
  );
  await expect(integrity).toHaveAttribute("value", "80");
  await skip.click();
  await expect(heading(page, "Aged Varnish")).toBeVisible();
  await expect(integrity).toHaveAttribute("value", "60");
  await skip.click();
  await expect(heading(page, "Results")).toBeVisible();
  await expect(page.getByText("Final score: 64/100")).toBeVisible();
  await openHistory(page, 1);
  await expect(history(page).first().locator("dl > div").last()).toHaveText(
    /Layer skips\s*3/,
  );
});

test("completed runs, replay, restart, and player profiles remain isolated", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.getByText("Demo password:")).toContainText("art-demo");
  await signIn(page, "Ada", "wrong");
  await expect(page.getByRole("alert")).toBeVisible();
  await signIn(page);
  await button(page, "Close instructions").click();
  await openHistory(page, 0);
  await expect(page.getByText("No completed restorations yet.")).toBeVisible();
  await button(page, "Play a Round").click();
  await button(page, "Close instructions").click();
  await finish(page);
  await openHistory(page, 1);
  const entry = history(page).first();
  const title = entry.getByRole("heading", { name: "Golden Valley" });
  await expect(title).toBeVisible();
  await expect(entry).toContainText("100/100");
  const thumbnail = entry.locator("canvas");
  const image = (canvas: HTMLCanvasElement) => canvas.toDataURL();
  await expect(thumbnail).toBeVisible();
  const originalViewport = page.viewportSize()!;
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: originalViewport.height });
    const previewBox = (await thumbnail.boundingBox())!;
    const titleBox = (await title.boundingBox())!;
    expect(previewBox.x + previewBox.width).toBeLessThan(titleBox.x);
    expect(previewBox.width).toBeLessThan(100);
    expect(
      await page.locator("body").evaluate((body) => body.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize(originalViewport);
  const restoredPreview = await thumbnail.evaluate(image);
  await expect(history(page).locator("time")).toHaveAttribute("datetime", /T/);
  await link(page, "Results").click();
  expect(await page.locator("canvas").evaluate(image)).toBe(restoredPreview);
  await openHistory(page, 1);
  await link(page, "Results").click();
  await button(page, "Play again").click();
  await expect(dialog(page)).toBeVisible();
  await button(page, "Close instructions").click();
  await expect(
    page.getByText("Restoration progress: 0 / 36 treatments"),
  ).toBeVisible();
  await finish(page, true);
  await openHistory(page, 2);
  await expect(history(page).first()).toContainText("93/100");
  await link(page, "Results").click();
  await button(page, "Play again").click();
  await button(page, "Close instructions").click();
  await button(page, "Restart Painting").click();
  await openHistory(page, 2);
  await link(page, "Edit Profile").click();
  await page.getByLabel("Display name").fill(" ");
  await button(page, "Save display name").click();
  await expect(page.getByText("Enter a display name.")).toBeVisible();
  await page.getByLabel("Display name").fill("Conservator");
  await button(page, "Save display name").click();
  await expect(page.getByText("Signed in as Conservator")).toBeVisible();
  async function change(
    current: string,
    next: string,
    confirmation: string,
    success: boolean,
  ) {
    await page.getByLabel("Current password").fill(current);
    await page.getByLabel("New password", { exact: true }).fill(next);
    await page.getByLabel("Confirm new password").fill(confirmation);
    await button(page, "Change Demo Password").click();
    await expect(
      page.getByText(
        success
          ? "Demo password changed."
          : "Check the current password and enter matching, non-blank new passwords.",
      ),
    ).toBeVisible();
  }
  await change("wrong", "sample", "sample", false);
  await change("art-demo", "sample", "different", false);
  await change("art-demo", "sample", "sample", true);
  await change("art-demo", "next", "next", false);
  await change("sample", "next", "next", true);
  await button(page, "Sign out").click();
  await signIn(page, "Bea");
  await button(page, "Close instructions").click();
  await expect(
    page.getByText("Restoration progress: 0 / 36 treatments"),
  ).toBeVisible();
  await openHistory(page, 0);
  await button(page, "Play a Round").click();
  await button(page, "Close instructions").click();
  await finish(page);
  await button(page, "Sign out").click();
  for (const [name, count] of [
    ["Ada", 2],
    ["Bea", 1],
  ] as const) {
    await signIn(page, name);
    await button(page, "Close instructions").click();
    await expect(
      page.getByText(`Signed in as ${name === "Ada" ? "Conservator" : name}`),
    ).toBeVisible();
    await expect(
      page.getByText("Restoration progress: 0 / 36 treatments"),
    ).toBeVisible();
    await openHistory(page, count);
    if (name === "Ada") await button(page, "Sign out").click();
  }
  await page.reload();
  await expect(heading(page, "Demo sign-in")).toBeVisible();
  for (const [name, count] of [
    ["Ada", 2],
    ["Bea", 1],
  ] as const) {
    await signIn(page, name);
    await button(page, "Close instructions").click();
    await openHistory(page, count);
    await button(page, "Sign out").click();
  }
});

test("Play a Round is available across screens and Results tracks the latest completed round", async ({
  page,
}) => {
  await page.goto("./");
  await page.evaluate(() =>
    localStorage.setItem(
      'art-conservator:history:v1:"Ada":legacy',
      JSON.stringify({
        runId: "legacy",
        title: "Golden Valley",
        score: 90,
        skips: 0,
        completedAt: 100,
      }),
    ),
  );
  await signIn(page);
  await button(page, "Close instructions").click();
  const play = button(page, "Play a Round");
  const results = link(page, "Results");
  const resume = link(page, "Resume Round");
  const nav = page.getByRole("navigation", { name: "Player" });
  const progress = page.getByText("Restoration progress:", { exact: false });
  await expect(play).toBeVisible();
  await expect(
    nav.getByRole("link", { name: "Game", exact: true }),
  ).toHaveCount(0);
  await expect(resume).toHaveCount(0);
  await results.click();
  await expect(resume).toHaveCount(0);
  await expect(nav.locator("button + a").first()).toHaveText("Results");
  await expect(page.getByText("Final score: 90/100")).toBeVisible();
  await expect(
    page.getByText("Painting integrity:", { exact: false }),
  ).toHaveCount(0);
  await play.click();
  await button(page, "Close instructions").click();
  await expect(progress).toContainText("0 / 36");
  await button(page, "Skip Layer").click();
  await expect(heading(page, "Overpaint")).toBeVisible();

  await results.click();
  await expect(page.getByText("Final score: 90/100")).toBeVisible();
  await page.goBack();
  await button(page, "Close instructions").click();
  await expect(heading(page, "Overpaint")).toBeVisible();
  page.once("dialog", (dialog) => dialog.dismiss());
  await play.click();
  await expect(heading(page, "Overpaint")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await play.click();
  await expect(progress).toContainText("0 / 36");

  await openHistory(page, 1);
  await expect(resume).toHaveCount(0);
  await play.click();
  await button(page, "Close instructions").click();
  await expect(progress).toContainText("0 / 36");
  await link(page, "Edit Profile").click();
  await expect(resume).toHaveCount(0);
  await play.click();
  await button(page, "Close instructions").click();
  await expect(progress).toContainText("0 / 36");
  for (let layer = 0; layer < goldenValley.layers.length; layer++)
    await button(page, "Skip Layer").click();
  await expect(page.getByText("Final score: 64/100")).toBeVisible();
  await expect(resume).toHaveCount(0);
  await expect(
    page.getByText("Painting integrity: 40% · Clue accuracy: 100%"),
  ).toBeVisible();
  await openHistory(page, 2);
  await expect(history(page).first()).toContainText("64/100");
  await page.reload();
  await signIn(page);
  await button(page, "Close instructions").click();
  await results.click();
  await expect(page.getByText("Final score: 64/100")).toBeVisible();
  await expect(
    page.getByText("Painting integrity: 40% · Clue accuracy: 100%"),
  ).toBeVisible();
});

test("completed history survives closing and reopening the game", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await signIn(page);
  await button(page, "Close instructions").click();
  for (let layer = 0; layer < goldenValley.layers.length; layer++)
    await button(page, "Skip Layer").click();
  await openHistory(page, 1);
  await expect(heading(page, "Golden Valley")).toBeVisible();
  await expect(history(page).first()).toContainText("64/100");
  await page.evaluate(() =>
    localStorage.setItem('art-conservator:history:v1:"Ada":broken', "{"),
  );
  await page.close();

  const reopened = await context.newPage();
  await reopened.goto("./");
  await signIn(reopened, "Bea");
  await button(reopened, "Close instructions").click();
  await openHistory(reopened, 0);
  await button(reopened, "Sign out").click();
  await signIn(reopened);
  await button(reopened, "Close instructions").click();
  await openHistory(reopened, 1);
  await expect(history(reopened).first().locator("dl > div").last()).toHaveText(
    /Layer skips\s*3/,
  );
  await button(reopened, "Play a Round").click();
  await button(reopened, "Close instructions").click();
  await finish(reopened);
  await openHistory(reopened, 2);
  await expect(history(reopened).first()).toContainText("100/100");
  await expect(history(reopened).last()).toContainText("64/100");
});

test("activity extends expiry; returning to an inactive tab expires without losing history", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("./");
  await signIn(page);
  await button(page, "Close instructions").click();
  await finish(page);
  const minute = 60_000;
  const initial = await page.evaluate(() => Date.now());
  await page.clock.setSystemTime(initial + 14 * minute);
  await page.keyboard.press("Tab");
  await page.clock.setSystemTime(initial + 16 * minute);
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await expect(heading(page, "Results")).toBeVisible();
  await page.clock.setSystemTime(initial + 30 * minute);
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await expect(page.getByRole("status")).toHaveText(
    "Your session expired. Please sign in again.",
  );
  await signIn(page);
  await button(page, "Close instructions").click();
  await expect(
    page.getByText("Restoration progress: 0 / 36 treatments"),
  ).toBeVisible();
  await openHistory(page, 1);
});

test("player screens are accessible when browser storage is blocked @axe", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Browser storage blocked");
      },
    });
  });
  const errors: string[] = [];
  const requests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (["fetch", "xhr"].includes(request.resourceType()))
      requests.push(request.url());
  });
  const scan = async () =>
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.goto("./");
  await scan();
  await signIn(page);
  await expect(dialog(page)).toBeVisible();
  await scan();
  await button(page, "Close instructions").click();
  await scan();
  await finish(page);
  await scan();
  await openHistory(page, 1);
  await scan();
  await link(page, "Edit Profile").click();
  await expect(heading(page, "Profile")).toBeVisible();
  await scan();
  expect(errors).toEqual([]);
  expect(requests).toEqual([]);
});
