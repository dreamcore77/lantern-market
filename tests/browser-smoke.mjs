// Optional: npm install --no-save playwright; npx playwright install chromium
// Then: node tests/browser-smoke.mjs. The server is started and stopped here.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const server = createServer(async (req, res) => {
  const route = decodeURIComponent(req.url.split("?")[0]),
    path = resolve(
      root,
      `.${route.endsWith("/") ? route + "index.html" : route}`,
    );
  if (!path.startsWith(root + sep)) {
    res.writeHead(403);
    res.end();
    return;
  }
  try {
    res.setHeader(
      "Content-Type",
      { ".js": "text/javascript", ".css": "text/css", ".html": "text/html" }[
        extname(path)
      ] || "application/octet-stream",
    );
    res.end(await readFile(path));
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROMIUM_EXECUTABLE
    ? { executablePath: process.env.CHROMIUM_EXECUTABLE }
    : {}),
  args: [
    "--disable-gpu-compositing",
    "--disable-accelerated-2d-canvas",
    "--enable-unsafe-swiftshader",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--no-sandbox",
    "--disable-dev-shm-usage",
  ],
});
const context = await browser.newContext({
    viewport: { width: 1440, height: 1050 },
  }),
  page = await context.newPage();
const errors = [],
  failed = [],
  passed = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
});
const url = `http://127.0.0.1:${server.address().port}/`,
  tick = () => page.waitForTimeout(100),
  state = (fn) => page.evaluate(fn);
const check = (name) => {
  passed.push(name);
  console.log(`PASS ${name}`);
};
const bind = () =>
  page.evaluate(async () => {
    const main = await import("/js/main.js");
    window.qaGame = main.game;
    window.qaSave = main.saves;
  });
async function approach(id) {
  await page.evaluate(async (id) => {
    const { canStand } = await import("/js/systems/CollisionSystem.js"),
      { findInteraction } = await import("/js/systems/InteractionSystem.js"),
      g = qaGame;
    const t = [
      ...g.world.lanterns,
      ...g.world.items,
      ...g.world.interactables,
      g.world.depot,
      ...g.world.customers,
    ].find((t) => t.id === id);
    if (!t) throw Error(`Missing ${id}`);
    for (let r = 28; r < t.interactionRadius; r += 8)
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 10) {
        const p = { x: t.x + Math.cos(a) * r, y: t.y + Math.sin(a) * r };
        if (
          canStand(g.player, p.x, p.y, g.world) &&
          findInteraction(p, g.world)?.id === id
        ) {
          Object.assign(g.player, p);
          return;
        }
      }
    throw Error(`No approach for ${id}`);
  }, id);
  await tick();
}
async function act(id) {
  await approach(id);
  await page.keyboard.press("e");
  await tick();
}
async function enterLevel(index) {
  if (await page.locator("#adventureDialog").isVisible())
    await page.locator('[data-action="resume"]').first().click();
  await page.locator("#journeyButton").click();
  await page
    .locator(`[data-action="select-level"][data-level="${index}"]`)
    .click();
  await page.locator('[data-action="start-level"]').click();
  await page.locator('[data-action="play"]').click();
  await page.waitForFunction(() => !qaGame.paused);
  if ([2, 4].includes(index))
    for (const lamp of ["hearth", "river", "garden"]) await act(lamp);
}
async function capture(name) {
  if (process.env.SCREENSHOT_DIRECTORY)
    await page.screenshot({
      path: join(process.env.SCREENSHOT_DIRECTORY, `${name}.png`),
      fullPage: true,
    });
}
try {
  await page.goto(url);
  await bind();
  assert.match(await page.title(), /Small Lights Adventure/);
  assert.ok(await page.locator("#adventureDialog").isVisible());
  check("welcome screen and module loading");
  await capture("adventure-welcome");
  await page.locator('[data-action="intro"]').click();
  await page.locator('[data-action="play"]').click();
  await page.waitForFunction(() => !qaGame.paused);
  check("story introduction enters playable first level");
  assert.equal(await page.locator("#inventoryHotbar .hotbar-slot").count(), 9);
  assert.ok(
    await state(
      () =>
        !document
          .querySelector(".sidebar")
          .textContent.includes(qaGame.level.hint),
    ),
  );
  await page.locator("#helpButton").click();
  assert.equal(
    await page.locator("#dialogTitle").textContent(),
    "The Gathering",
  );
  assert.equal(await page.locator(".help-objectives li").count(), 3);
  const helpTime = await state(() => qaGame.time);
  const helpX = await state(() => qaGame.player.x);
  await page.keyboard.down("d");
  await page.waitForTimeout(150);
  await page.keyboard.up("d");
  assert.equal(await state(() => qaGame.time), helpTime);
  assert.equal(await state(() => qaGame.player.x), helpX);
  await capture("hotbar-level-guide");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !qaGame.paused);
  assert.equal(await state(() => document.activeElement.id), "gameCanvas");
  check(
    "level instructions open on demand, pause play and return keyboard focus",
  );
  assert.ok(await state(() => qaGame.shadows.length === 2));
  await page.locator("#fullscreenButton").click();
  await page.waitForFunction(
    () => document.fullscreenElement?.id === "gameViewport",
  );
  assert.equal(
    await page.locator("#fullscreenButton").getAttribute("aria-pressed"),
    "true",
  );
  assert.ok(
    await state(() => {
      const canvas = document
        .querySelector("#gameCanvas")
        .getBoundingClientRect();
      const bar = document
        .querySelector(".hotbar-dock")
        .getBoundingClientRect();
      return (
        canvas.top >= 0 &&
        canvas.bottom <= innerHeight + 1 &&
        canvas.right <= innerWidth + 1 &&
        bar.bottom <= canvas.bottom
      );
    }),
  );
  await capture("shadows-fullscreen");
  await page.locator("#helpButton").click();
  assert.ok(await page.locator(".shadow-guide").isVisible());
  assert.equal(await state(() => qaGame.paused), true);
  await page.locator('[data-action="resume"]').click();
  await page.locator("#fullscreenButton").click();
  await page.waitForFunction(() => !document.fullscreenElement);
  assert.equal(
    await page.locator("#fullscreenButton").getAttribute("aria-pressed"),
    "false",
  );
  assert.equal(await state(() => qaGame.paused), false);
  check(
    "native fullscreen fits the canvas, keeps help usable and returns to play",
  );
  assert.ok(
    await state(
      () => !!document.querySelector("#gameCanvas").getContext("webgl2"),
    ),
  );
  const initialYaw = await state(() => qaGame.view.yaw);
  await page.keyboard.down("l");
  await page.waitForFunction((a) => qaGame.view.yaw > a + 0.2, initialYaw);
  await page.keyboard.up("l");
  await page.keyboard.press("v");
  assert.ok(await state(() => qaGame.view.first));
  await page.keyboard.press("v");
  assert.equal(await state(() => qaGame.view.first), false);
  await state(() => {
    qaGame.view.yaw = 0;
  });
  check("WebGL 2, keyboard camera rotation and first/third person switching");
  const x = await state(() => qaGame.player.x);
  await page.keyboard.down("Shift");
  await page.keyboard.down("d");
  await page.waitForFunction((x) => qaGame.player.x > x + 32, x);
  await page.keyboard.up("d");
  await page.keyboard.up("Shift");
  assert.ok(await state(() => qaGame.stamina < 100));
  assert.ok((await state(() => qaGame.player.x)) > x + 30);
  const stop = await state(() => qaGame.player.x);
  await tick();
  assert.equal(await state(() => qaGame.player.x), stop);
  check("keyboard movement, sprint and release");
  await state(() => {
    qaGame.player.x = 290;
    qaGame.player.y = 500;
  });
  await page.keyboard.down("ArrowRight");
  await page.waitForFunction(() => qaGame.player.x >= 301);
  await page.keyboard.up("ArrowRight");
  assert.ok(await state(() => qaGame.player.x <= 305));
  check("keyboard movement respects collision");
  await state(() => {
    qaGame.player.x = 560;
    qaGame.player.y = 422;
  });
  await page.keyboard.down("e");
  await approach("hearth");
  assert.equal(await state(() => qaGame.litCount), 0);
  await page.keyboard.up("e");
  await page.keyboard.press("e");
  assert.equal(await state(() => qaGame.litCount), 1);
  assert.equal(await state(() => qaGame.shadows.length), 2);
  assert.match(await page.locator("#shadowCount").textContent(), /Shadows 2/);
  check(
    "fresh E press required for interactions; one lamp shelters the Keeper while shadows remain",
  );
  await act("pickup-0");
  assert.equal(await page.locator("#bag-emberleaf").textContent(), "1");
  await page.keyboard.press("v");
  const savedView = await state(() => ({ ...qaGame.view }));
  const savedX = await state(() => qaGame.player.x);
  await page.reload();
  await bind();
  await page.locator('[data-action="resume"]').click();
  await page.waitForFunction(() => !qaGame.paused);
  assert.equal(await state(() => qaGame.litCount), 1);
  assert.equal(await state(() => qaGame.inventory.counts.emberleaf), 1);
  assert.equal(await state(() => qaGame.player.x), savedX);
  assert.deepEqual(await state(() => qaGame.view), savedView);
  check("refresh restores camera, position, lantern and inventory");
  await act("river");
  assert.equal(await state(() => qaGame.shadows.length), 2);
  await act("garden");
  assert.equal(await state(() => qaGame.shadows.length), 0);
  check("only lighting the last lamp removes all shadows");
  assert.equal(await page.locator("#bag-emberleaf").textContent(), "1");
  await act("pickup-3");
  assert.equal(await page.locator("#bag-emberleaf").textContent(), "2");
  await act("pickup-1");
  await act("pickup-2");
  assert.equal(await page.locator("#capacityText").textContent(), "4 / 9");
  await page.locator('[data-item="emberleaf"]').focus();
  assert.ok(
    await page.locator('[data-item="emberleaf"] .hotbar-tooltip').isVisible(),
  );
  assert.match(
    await page.locator('[data-item="emberleaf"]').getAttribute("aria-label"),
    /Emberleaf: 2/,
  );
  await capture("hotbar-gathering");
  await act("depot");
  assert.equal(await page.locator("#bag-emberleaf").textContent(), "0");
  assert.equal(await page.locator("#stored-emberleaf").textContent(), "2");
  assert.ok(
    await page
      .locator('[data-item="emberleaf"]')
      .evaluate((el) => el.classList.contains("empty")),
  );
  assert.equal(await page.locator("#capacityText").textContent(), "0 / 9");
  check(
    "hotbar shows stacked pickups, restores saves, and transfers deposited items to storage",
  );
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => qaGame.paused);
  await page.locator("#helpButton").click();
  await page.keyboard.press("Escape");
  assert.equal(await state(() => qaGame.paused), true);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !qaGame.paused);
  check("pause and help preserve the previous pause state");
  await page.locator("#journeyButton").click();
  assert.ok(await page.locator('[data-level="1"]').isDisabled());
  await capture("adventure-journey");
  await page.locator('[data-action="resume"]').click();
  check("future levels are locked");
  await state(() => {
    qaGame.world.lanterns.forEach((l) => (l.isLit = l.id !== "garden"));
    qaGame.storage = { emberleaf: 3, moonberry: 3, glowshard: 3 };
    qaGame.discovered = new Set(["emberleaf", "moonberry", "glowshard"]);
  });
  await act("garden");
  assert.ok(await page.locator(".result-stars").isVisible());
  assert.equal(await state(() => qaGame.profile.unlocked), 1);
  assert.ok((await state(() => qaGame.profile.coins)) >= 25);
  assert.equal(
    Number(await page.locator("#hotbar-coins-count").textContent()),
    await state(() => qaGame.profile.coins),
  );
  check("completion awards stars and coins and unlocks next level");
  await page.locator('[data-action="next"]').click();
  await page.locator('[data-action="play"]').click();
  assert.equal(await state(() => qaGame.levelIndex), 1);
  await act("fly-0");
  assert.equal(await state(() => qaGame.fireflyCount), 1);
  assert.equal(await page.locator("#hotbar-firefly-count").textContent(), "1");
  const memoryId = await state(
    () => qaGame.world.interactables.find((t) => t.kind === "memory").id,
  );
  await act(memoryId);
  assert.equal(await page.locator("#hotbar-memory-count").textContent(), "1");
  await capture("adventure-garden");
  check("next level changes the map and fireflies can be caught");
  await state(() => {
    qaGame.profile.unlocked = 7;
    qaSave.save(qaGame);
  });
  await enterLevel(2);
  await state(() => {
    qaGame.inventory.add("emberleaf", 2);
    qaGame.inventory.add("moonberry", 1);
  });
  await page.locator("#fullscreenButton").click();
  await page.waitForFunction(
    () => document.fullscreenElement?.id === "gameViewport",
  );
  await act("worktable");
  assert.ok(await page.locator(".recipe-grid").isVisible());
  await page.locator('[data-action="craft-one"][data-id="tea"]').click();
  assert.equal(await state(() => qaGame.products.tea), 1);
  assert.equal(await page.locator("#product-tea").textContent(), "1");
  assert.equal(await state(() => qaGame.inventory.total), 0);
  assert.ok(
    await page.locator('[data-action="craft-one"][data-id="tea"]').isDisabled(),
  );
  check(
    "crafting menu consumes correct resources and disables invalid recipes",
  );
  await capture("adventure-crafting");
  await page.locator('[data-action="unpack"][data-id="tea"]').click();
  assert.equal(await state(() => qaGame.products.tea), 0);
  assert.equal(await page.locator("#product-tea").textContent(), "0");
  assert.equal(await state(() => qaGame.storage.emberleaf), 2);
  await page.locator('[data-action="craft-one"][data-id="tea"]').click();
  assert.equal(await state(() => qaGame.products.tea), 1);
  assert.equal(await page.locator("#product-tea").textContent(), "1");
  check("unpacking returns ingredients and stored supplies can be crafted");
  await page.locator('[data-action="resume"]').click();
  await page.locator("#fullscreenButton").click();
  await page.waitForFunction(() => !document.fullscreenElement);
  check("crafting and unpacking work inside native fullscreen");
  await page.locator("#helpButton").click();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !qaGame.paused);
  await state(() => {
    qaGame.products.tea = 2;
    qaGame.products.jam = 1;
    qaGame.crafted = 3;
  });
  await act("nori");
  assert.equal(await state(() => qaGame.delivered), true);
  assert.ok(await page.locator(".result-stars").isVisible());
  check("Nori's delivery completes the story objective");
  await page.locator('[data-action="next"]').click();
  await page.locator('[data-action="play"]').click();
  await act("rune-star");
  assert.equal(await state(() => qaGame.runeStep), 0);
  assert.match(await page.locator("#statusMessage").textContent(), /LEAF/);
  await act("rune-leaf");
  await act("rune-moon");
  await act("rune-star");
  assert.equal(await state(() => qaGame.runeStep), 3);
  await act("river");
  assert.equal(
    await state(
      () => qaGame.world.lanterns.find((l) => l.id === "river").isLit,
    ),
    true,
  );
  check("wrong rune order is recoverable; correct sequence unlocks lantern");
  await enterLevel(4);
  await state(() => {
    for (let i = 0; i < 180; i++) qaGame.update(0.05, {});
    qaGame.products = { tea: 2, jam: 2, charm: 2 };
  });
  await tick();
  const visitor = await state(
    () => qaGame.world.customers.find((c) => c.state === "waiting").id,
  );
  const order = await state(
    () =>
      qaGame.world.customers.find(
        (c) =>
          c.id === qaGame.world.customers.find((c) => c.state === "waiting").id,
      ).order,
  );
  await act(visitor);
  assert.equal(await page.locator(`#product-${order}`).textContent(), "1");
  assert.equal(await state(() => qaGame.served), 1);
  assert.equal(await page.locator("#servedCount").textContent(), "1 / 6");
  await capture("adventure-market");
  check("visitors show orders and E serves exactly one");
  await page.reload();
  await bind();
  await page.locator('[data-action="resume"]').click();
  await page.waitForFunction(() => !qaGame.paused);
  assert.equal(await state(() => qaGame.served), 1);
  assert.equal(await state(() => qaGame.levelIndex), 4);
  check("market progress and visitors survive reload");
  await page.locator("#upgradeButton").click();
  await state(() => {
    qaGame.profile.coins = 100;
  });
  await page.locator('[data-action="resume"]').click();
  await page.locator("#upgradeButton").click();
  await page.locator('[data-action="buy"][data-id="satchel"]').click();
  assert.equal(await state(() => qaGame.inventory.capacity), 15);
  assert.equal(await state(() => qaGame.profile.coins), 75);
  assert.ok(
    await page.locator('[data-action="buy"][data-id="satchel"]').isDisabled(),
  );
  check("permanent upgrades cost coins once");
  await page.locator('[data-action="resume"]').click();
  await enterLevel(5);
  await state(() => {
    qaGame.world.lanterns.forEach((l) => (l.isLit = l.id !== "garden"));
    qaGame.world.interactables
      .filter((t) => t.kind === "firefly")
      .forEach((t) => (t.done = true));
    qaGame.served = 4;
    qaGame.products.charm = 1;
  });
  await act("garden");
  assert.equal(await state(() => qaGame.products.charm), 0);
  assert.equal(await state(() => qaGame.completed), false);
  await act("heartlight");
  assert.equal(await state(() => qaGame.result.final), false);
  assert.match(
    await page.locator("#dialogTitle").textContent(),
    /A little brighter/,
  );
  await capture("adventure-finale");
  check("festival uses crafted charms and ends at the Heartlight");
  const coins = await state(() => qaGame.profile.coins);
  await page.locator('[data-action="resume"]').click();
  await page.locator("#continueButton").click();
  assert.equal(await state(() => qaGame.profile.coins), coins);
  await page.locator('[data-action="resume"]').click();
  await page.locator("#journeyButton").click();
  await capture("adventure-unlocked");
  check("viewing completion again does not duplicate rewards");
  await page.locator('[data-action="resume"]').click();
  await page.locator("#restartButton").click();
  await page.locator('[data-action="resume"]').click();
  assert.equal(await state(() => qaGame.completed), true);
  await page.locator("#restartButton").click();
  await page.locator('[data-action="start-level"]').click();
  await page.locator('[data-action="play"]').click();
  assert.equal(await state(() => qaGame.completed), false);
  assert.equal(await state(() => qaGame.inventory.capacity), 15);
  check("replay confirmation keeps permanent progress");
  await page.locator("#soundButton").click();
  assert.equal(
    await page.locator("#soundButton").getAttribute("aria-pressed"),
    "true",
  );
  await page.locator("#soundButton").click();
  await page.keyboard.press("i");
  assert.equal(await state(() => document.activeElement.id), "inventoryHotbar");
  await page.keyboard.press("F3");
  assert.ok(await state(() => qaGame.debug));
  await page.keyboard.press("F3");
  check("sound, inventory focus and diagnostic controls");
  await state(() => {
    qaGame.shadows = [];
  });
  for (const width of [1440, 1024, 768, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await tick();
    assert.ok(
      await state(() => document.documentElement.scrollWidth <= innerWidth),
    );
    assert.ok(
      await state(() => {
        const cells = [...document.querySelectorAll(".hotbar-slot")].map((el) =>
          el.getBoundingClientRect(),
        );
        const canvas = document
          .querySelector("#gameCanvas")
          .getBoundingClientRect();
        const bar = document
          .querySelector(".hotbar-dock")
          .getBoundingClientRect();
        const iconsFit = [...document.querySelectorAll(".hotbar-icon")].every(
          (el) => {
            const icon = el.getBoundingClientRect(),
              slot = el.parentElement.getBoundingClientRect();
            return (
              icon.width <= 14.1 &&
              icon.height <= 14.1 &&
              icon.left > slot.left &&
              icon.right < slot.right &&
              icon.top > slot.top &&
              icon.bottom < slot.bottom &&
              Math.abs(icon.left + icon.right - (slot.left + slot.right)) < 1 &&
              Math.abs(icon.top + icon.bottom - (slot.top + slot.bottom)) < 1
            );
          },
        );
        const prompt = document.querySelector("#interactionPrompt");
        const promptFits =
          prompt.hidden || prompt.getBoundingClientRect().bottom < bar.top;
        const aspectMatches =
          Math.abs(
            canvas.width / canvas.height - gameCanvas.width / gameCanvas.height,
          ) < 0.02;
        return (
          aspectMatches &&
          bar.width <= 252.1 &&
          iconsFit &&
          promptFits &&
          bar.top > canvas.top &&
          bar.bottom <= canvas.bottom &&
          Math.abs(canvas.bottom - bar.bottom - 6) < 1 &&
          Math.abs(bar.left + bar.right - (canvas.left + canvas.right)) < 1 &&
          cells.every(
            (r) =>
              Math.abs(r.width - r.height) < 1 &&
              r.left >= canvas.left &&
              r.right <= canvas.right &&
              r.top >= canvas.top &&
              r.bottom <= canvas.bottom,
          )
        );
      }),
    );
    await capture(`hotbar-game-${width}`);
    await page.locator("#helpButton").click();
    assert.ok(await page.locator("#dialogTitle").isVisible());
    assert.ok(
      await state(
        () =>
          document.querySelector("#adventureDialog").scrollWidth <=
          document.querySelector("#adventureDialog").clientWidth,
      ),
    );
    await capture(`hotbar-guide-${width}`);
    await page.locator('[data-action="resume"]').click();
    await page.locator("#journeyButton").click();
    assert.ok(await page.locator("#dialogTitle").isVisible());
    await capture(`adventure-layout-${width}`);
    await page.locator('[data-action="resume"]').click();
  }
  check(
    "small icons stay centered in square slots inside the canvas at four viewport widths",
  );
  for (let index = 0; index < 8; index++) {
    await page.evaluate((index) => {
      qaGame.startLevel(index);
      qaGame.paused = false;
    }, index);
    await tick();
    await page.locator("#helpButton").click();
    assert.equal(
      await page.locator("#dialogTitle").textContent(),
      await state(() => qaGame.level.title),
    );
    assert.equal(
      await page.locator(".story-hint").textContent(),
      await state(() => qaGame.level.hint),
    );
    assert.equal(
      await page.locator(".help-objectives li").count(),
      await state(() => qaGame.goals.length),
    );
    await page.locator('[data-action="resume"]').click();
    await page.waitForFunction(() => !qaGame.paused);
    assert.equal(await page.locator("#hotbar-memory-count").textContent(), "0");
    assert.equal(
      await page.locator("#hotbar-firefly-count").textContent(),
      "0",
    );
  }
  check(
    "each of the eight levels has its own guide and fresh collectible slots",
  );
  await page.setViewportSize({ width: 1440, height: 1050 });
  await enterLevel(6);
  await capture("night-orchard");
  const permanent = await state(() => ({
    coins: qaGame.profile.coins,
    stars: qaGame.profile.stars.slice(),
  }));
  await state(() => {
    qaGame.inventory.add("emberleaf", 2);
    Object.assign(qaGame.shadows[0], {
      x: qaGame.player.x,
      y: qaGame.player.y,
    });
  });
  await page.waitForFunction(() => qaGame.dead);
  assert.equal(await page.locator("#dialogTitle").textContent(), "Game Over");
  await capture("night-gameover");
  const deathTime = await state(() => qaGame.time);
  await page.keyboard.press("Escape");
  await page.keyboard.press("e");
  assert.equal(await state(() => qaGame.time), deathTime);
  assert.ok(await page.locator("#adventureDialog").isVisible());
  await page.reload();
  await bind();
  assert.equal(await page.locator("#dialogTitle").textContent(), "Game Over");
  await page.locator('[data-action="start-level"]').click();
  await page.locator('[data-action="play"]').click();
  await page.waitForFunction(() => !qaGame.paused);
  assert.equal(await state(() => qaGame.dead), false);
  assert.equal(await state(() => qaGame.levelIndex), 6);
  assert.equal(await state(() => qaGame.inventory.total), 0);
  assert.deepEqual(
    await state(() => ({
      coins: qaGame.profile.coins,
      stars: qaGame.profile.stars,
    })),
    permanent,
  );
  check(
    "death opens Game Over, survives reload, blocks resume and restarts only the current level",
  );
  await act("hearth");
  assert.equal(await state(() => qaGame.shadows.length), 3);
  await act("river");
  await act("garden");
  assert.equal(await state(() => qaGame.shadows.length), 0);
  await capture("night-orchard-lit");
  check("the orchard's three real lamp interactions clear its monsters");
  await enterLevel(7);
  await act("garden");
  await act("hearth");
  await act("river");
  assert.equal(await state(() => qaGame.litCount), 2);
  await state(() => {
    qaGame.products.charm = 3;
  });
  for (const id of ["signal-0", "signal-1", "signal-2"]) await act(id);
  assert.equal(await state(() => qaGame.products.charm), 0);
  assert.equal(await state(() => qaGame.signalCount), 3);
  await act("river");
  assert.equal(await state(() => qaGame.shadows.length), 0);
  assert.equal(await state(() => qaGame.completed), false);
  await capture("night-watchtower");
  await act("dawn-beacon");
  assert.equal(await state(() => qaGame.result.final), true);
  assert.match(await page.locator("#dialogTitle").textContent(), /new day/);
  await capture("night-ending");
  check(
    "watchtower signals consume charms, unlock the final lamp, and enable the new ending",
  );
  const fallback = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  await fallback.addInitScript(() =>
    Object.defineProperty(document, "fullscreenEnabled", { value: false }),
  );
  const fallbackPage = await fallback.newPage();
  fallbackPage.on("pageerror", (e) => errors.push(e.message));
  await fallbackPage.goto(url);
  await fallbackPage.locator('[data-action="intro"]').click();
  await fallbackPage.locator('[data-action="play"]').click();
  await fallbackPage.locator("#fullscreenButton").click();
  assert.ok(
    await fallbackPage
      .locator("#gameViewport")
      .evaluate((el) => el.classList.contains("expanded-game")),
  );
  await fallbackPage.keyboard.press("Escape");
  assert.equal(
    await fallbackPage
      .locator("#fullscreenButton")
      .getAttribute("aria-pressed"),
    "false",
  );
  assert.ok(
    await fallbackPage.evaluate(
      () => !document.body.classList.contains("game-expanded"),
    ),
  );
  await fallback.close();
  check(
    "unsupported fullscreen falls back to expanded view and Escape restores the page",
  );
  const blocked = await browser.newContext();
  await blocked.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    });
  });
  const blockedPage = await blocked.newPage();
  blockedPage.on("pageerror", (e) => errors.push(e.message));
  await blockedPage.goto(url);
  await blockedPage.locator('[data-action="intro"]').click();
  await blockedPage.locator('[data-action="play"]').click();
  assert.equal(
    await blockedPage.locator("#saveStatus").textContent(),
    "Saving unavailable",
  );
  await blocked.close();
  check("blocked storage leaves gameplay usable");
  const corrupt = await browser.newContext();
  await corrupt.addInitScript(() => {
    localStorage.setItem("lantern-market-adventure-v1", "{bad");
  });
  const corruptPage = await corrupt.newPage();
  corruptPage.on("pageerror", (e) => errors.push(e.message));
  await corruptPage.goto(url);
  assert.ok(await corruptPage.locator('[data-action="intro"]').isVisible());
  await corrupt.close();
  check("corrupt save falls back to a fresh adventure");
  assert.deepEqual(errors, []);
  assert.deepEqual(failed, []);
  check("no browser exceptions or failed resources");
  console.log(JSON.stringify({ passed: passed.length, errors, failed }));
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}
