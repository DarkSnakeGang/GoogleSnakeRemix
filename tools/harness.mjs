/**
 * Playwright harness: boot a locally cached googlesnakemods.com/v/current shell
 * with local RemixMod.js via ModLoader customUrl localStorage + route fulfillment.
 * Set SNAKE_USE_LIVE=1 to boot the live site instead.
 */
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DEFAULT_MOD_FILE = "RemixMod.js";

function resolveModPath(opts = {}) {
  return path.join(ROOT, opts.modFile || DEFAULT_MOD_FILE);
}

export const MODE = {
  CLASSIC: 0,
  PORTAL: 2,
  SHIELD: 15,
  BLENDER: 22,
};

export const COUNT = {
  ONE: 0,
  THREE: 1,
  FIVE: 2,
  TEN: 3,
  DICE: 4,
  BOMB: 5,
  TALLY: 6,
};

export const SIZE = {
  NORMAL: 0,
  SMALL: 1,
  LARGE: 2,
};

export function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function startModServer(modPath, urlName) {
  const server = http.createServer((req, res) => {
    if (req.url === `/${urlName}` || req.url === "/") {
      res.writeHead(200, {
        "Content-Type": "application/javascript; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      });
      res.end(fs.readFileSync(modPath));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        server,
        port,
        customUrl: `http://127.0.0.1:${port}/${urlName}`,
      });
    });
  });
}

const GAME_VERSION = "current";
const LIVE_BASE = `https://googlesnakemods.com/v/${GAME_VERSION}/`;

async function downloadTo(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch ${res.status} ${url}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = `${dest}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
  fs.renameSync(tmp, dest);
}

async function ensureLocalGameCache() {
  const cache = path.join(ROOT, ".cache");
  fs.mkdirSync(cache, { recursive: true });
  await downloadTo(LIVE_BASE, path.join(cache, `index-${GAME_VERSION}.html`));
  await downloadTo(
    new URL("snake-loader.js", LIVE_BASE).href,
    path.join(cache, "snake-loader.js")
  );
  await downloadTo(
    new URL("url-rules.js", LIVE_BASE).href,
    path.join(cache, "url-rules.js")
  );
  await downloadTo(
    new URL("snake.js", LIVE_BASE).href,
    path.join(cache, "snake-current.js")
  );
  await downloadTo(
    "https://googlesnakemods.com/snake-mod-loader-web.js",
    path.join(cache, "snake-mod-loader-web.js")
  );
  await downloadTo(
    "https://googlesnakemods.com/snake-web-initial.js",
    path.join(cache, "snake-web-initial.js")
  );
  return cache;
}

function startGameServer(cacheDir) {
  const files = {
    [`/v/${GAME_VERSION}`]: [`index-${GAME_VERSION}.html`, "text/html; charset=utf-8"],
    [`/v/${GAME_VERSION}/`]: [`index-${GAME_VERSION}.html`, "text/html; charset=utf-8"],
    [`/v/${GAME_VERSION}/snake-loader.js`]: ["snake-loader.js", "application/javascript; charset=utf-8"],
    [`/v/${GAME_VERSION}/url-rules.js`]: ["url-rules.js", "application/javascript; charset=utf-8"],
    [`/v/${GAME_VERSION}/snake.js`]: ["snake-current.js", "application/javascript; charset=utf-8"],
    "/snake-mod-loader-web.js": ["snake-mod-loader-web.js", "application/javascript; charset=utf-8"],
    "/snake-web-initial.js": ["snake-web-initial.js", "application/javascript; charset=utf-8"],
  };
  const server = http.createServer((req, res) => {
    const url = (req.url || "/").split("?")[0];
    const hit = files[url];
    if (!hit) {
      res.writeHead(404);
      res.end();
      return;
    }
    const body = fs.readFileSync(path.join(cacheDir, hit[0]));
    res.writeHead(200, {
      "Content-Type": hit[1],
      "Cache-Control": "no-store",
    });
    res.end(body);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${port}/v/${GAME_VERSION}/`,
      });
    });
  });
}

export function ultraHarnessOpts(extra = {}) {
  return {
    modFile: "RemixUltraMod.js",
    customModName: "RemixUltraMod",
    indicator: "Remix Ultra v14",
    ...extra,
  };
}

/**
 * @param {{ seed?: number, headless?: boolean, modFile?: string, customModName?: string, indicator?: string }} opts
 */
export async function launchHarness(opts = {}) {
  const seed = opts.seed ?? 42;
  const headless = opts.headless !== false;
  const modFile = opts.modFile || DEFAULT_MOD_FILE;
  const modPath = resolveModPath(opts);
  const customModName = opts.customModName || "RemixMod";
  const indicator = opts.indicator || "Remix Mod v14";

  if (!fs.existsSync(modPath)) {
    throw new Error(`${modFile} missing — run: python RemixBuilder.py`);
  }

  const { server, customUrl } = await startModServer(modPath, modFile);
  let gameServer = null;
  let baseUrl =
    process.env.SNAKE_USE_LIVE === "1"
      ? process.env.SNAKE_BASE_URL || LIVE_BASE
      : null;
  if (!baseUrl) {
    const cacheDir = await ensureLocalGameCache();
    const local = await startGameServer(cacheDir);
    gameServer = local.server;
    baseUrl = local.baseUrl;
  }
  const browser = await chromium.launch({
    headless,
    args: ["--disable-dev-shm-usage"],
  });
  const context = await browser.newContext();
  // v14 site loader: with any mod selected it sync-XHRs a google.com/xjs script
  // that isn't in v14's urlMap and CORS blocks it, so snake.js never loads.
  // Until the site is fixed, answer those requests with CORS headers here.
  await context.route(
    (url) => url.href.includes("www.google.com/xjs/"),
    async (route) => {
      // The page can close mid-request when a test ends; ignore that.
      try {
        const resp = await route.fetch();
        await route.fulfill({
          response: resp,
          headers: { ...resp.headers(), "access-control-allow-origin": "*" },
        });
      } catch (_e) {
        await route.abort().catch(() => {});
      }
    }
  );
  const page = await context.newPage();

  // Attached before navigation so mod-time patch failures are not missed.
  const consoleLog = [];
  page.on("console", (msg) => {
    const entry = { type: msg.type(), text: msg.text() };
    consoleLog.push(entry);
    if (opts.onConsole) opts.onConsole(entry);
  });
  page.on("pageerror", (err) => {
    const entry = { type: "pageerror", text: err.message };
    consoleLog.push(entry);
    if (opts.onConsole) opts.onConsole(entry);
  });

  await page.route(customUrl, async (route) => {
    const body = fs.readFileSync(modPath);
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body,
    });
  });

  await page.addInitScript(
    ({ url, seedVal, debug, name }) => {
      if (debug) window.RemixDebug = true;
      localStorage.setItem("snakeForceDevMode", "true");
      localStorage.setItem("snakeChosenMod", "customUrl");
      localStorage.setItem(
        "snakeAdvancedSettings",
        JSON.stringify({
          customModName: name,
          customUrl: url,
        })
      );
      window.__harnessReseed = function (seedVal) {
        let s = seedVal >>> 0;
        Math.random = function () {
          s |= 0;
          s = (s + 0x6d2b79f5) | 0;
          let t = Math.imul(s ^ (s >>> 15), 1 | s);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      };
      window.__harnessReseed(seedVal);
    },
    {
      url: customUrl,
      seedVal: seed,
      debug: !!opts.debug,
      name: customModName,
    }
  );

  let lastGotoErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.goto(baseUrl, {
        waitUntil: "domcontentloaded",
        timeout: 180000,
      });
      lastGotoErr = null;
      break;
    } catch (err) {
      lastGotoErr = err;
    }
  }
  if (lastGotoErr) throw lastGotoErr;

  await page.waitForFunction(
    ({ text, api }) =>
      !!document.body?.innerText?.includes(text) ||
      window.CHESS_MODE != null ||
      window[api],
    { text: indicator, api: customModName },
    { timeout: 120000 }
  );
  // PauseMod clears pauseGame during boot. Freeze ticks as soon as the mod is
  // up so a live frame cannot race the harness start path.
  await page.evaluate(() => {
    window.pauseGame = true;
  });

  const api = {
    page,
    browser,
    server,
    seed,
    customUrl,
    consoleLog,

    modErrors() {
      return consoleLog.filter(
        (e) =>
          e.type === "pageerror" ||
          (e.type === "error" &&
            (/^(CandyMod|ChessMod|BurgerMod|CatMod|MexicoMod|BombFruitMod|TempWallsMod|FearMod|SlotMachineMod|RemixMod|RemixUltraMod):/.test(
              e.text
            ) ||
              /failed to (find|patch|expose)/i.test(e.text) ||
              /Level Editor alterSnakeCode failed/i.test(e.text)))
      );
    },

    async start({ mode, count = COUNT.ONE, speed = 0, size = SIZE.NORMAL }) {
      const bootGame = async () => {
        const clickPlay = () =>
          page.evaluate(() => {
            const plays = [
              ...document.querySelectorAll("div[role=button],button"),
            ].filter((el) => (el.innerText || "").trim() === "Play");
            const visible = plays.find((el) => {
              const r = el.getBoundingClientRect();
              return (
                r.width > 0 &&
                r.height > 0 &&
                el.id !== "ultra-settings-tab-play"
              );
            });
            (visible || plays[plays.length - 1] || plays[0])?.click();
          });

        // __remixGame is exposed while the title menu is still open. Arrow keys
        // then move the menu, not the snake. Play is started only once the menu
        // hides; Enter/Space/R do that, ArrowRight does not.
        const playStarted = () =>
          page.evaluate(() => {
            if (!window.__remixGame) return false;
            const menu = document.querySelector(".wjOYOd");
            if (!menu) return true;
            const style = getComputedStyle(menu);
            return style.visibility === "hidden" || style.display === "none";
          });

        for (let attempt = 0; attempt < 4; attempt++) {
          if (await playStarted()) return;
          await clickPlay();
          await page.waitForTimeout(400);
          if (!(await playStarted())) await page.keyboard.press("Enter");
          try {
            await page.waitForFunction(
              () => {
                if (!window.__remixGame) return false;
                const menu = document.querySelector(".wjOYOd");
                if (!menu) return true;
                const style = getComputedStyle(menu);
                return style.visibility === "hidden" || style.display === "none";
              },
              null,
              { timeout: 45000 }
            );
            return;
          } catch (err) {
            if (attempt === 3) throw err;
            try {
              await page.reload({
                waitUntil: "domcontentloaded",
                timeout: 180000,
              });
            } catch (_reloadErr) {
              let recovered = false;
              for (let g = 0; g < 3 && !recovered; g++) {
                try {
                  await page.goto(baseUrl, {
                    waitUntil: "domcontentloaded",
                    timeout: 180000,
                  });
                  recovered = true;
                } catch (_gotoErr) {}
              }
              if (!recovered) throw err;
            }
            await page.waitForFunction(
              ({ text, api }) =>
                !!document.body?.innerText?.includes(text) ||
                window.CHESS_MODE != null ||
                window[api],
              { text: indicator, api: customModName },
              { timeout: 180000 }
            );
            // Reload re-runs PauseMod boot, which clears pauseGame.
            await page.evaluate(() => {
              window.pauseGame = true;
            });
          }
        }
      };

      await bootGame();

      const started = await page.evaluate(
        ({ mode, count, speed, size, seed }) => {
          // Boot timing can consume Math.random before the test starts. Reset
          // the seeded stream so the same seed always plants the same board.
          if (typeof window.__harnessReseed === "function") {
            window.__harnessReseed(seed);
          }
          let modeId = mode;
          if (mode === "chess") modeId = window.CHESS_MODE;
          if (mode === "candy") modeId = window.CANDY_MODE;
          if (mode === "burger") modeId = window.BURGER_MODE;
          if (mode === "cat") modeId = window.CAT_MODE;
          if (mode === "mexico") modeId = window.MEXICO_MODE;
          if (mode === "bomb" || mode === "bomb_fruit") modeId = window.BOMB_FRUIT_MODE;
          if (mode === "temp_walls" || mode === "temp-walls") modeId = window.TEMP_WALLS_MODE;
          if (mode === "slot" || mode === "slot_machine") modeId = window.SLOT_MACHINE_MODE;
          if (mode === "fear") modeId = window.FEAR_MODE;
          if (mode === "portal") modeId = 2;
          if (mode === "shield") modeId = 15;
          if (mode === "classic") modeId = 0;

          const g = window.__remixGame;
          window.CurrentModeNum = modeId;
          // Game v14 settings: menu mode/count/speed/size = wb/Ca/Ra/Ua,
          // gameplay mode/count/speed/size = yb/ka/Lb/Aa.
          g.settings.wb = modeId;
          g.settings.Ca = count;
          g.settings.Ra = speed;
          g.settings.Ua = size;
          g.settings.yb = modeId;
          g.settings.ka = count;
          g.settings.Lb = speed;
          g.settings.Aa = size;

          // v14: apple manager is g.oa, snake is g.Yc.
          g.oa.reset();
          // Ensure a playable heading — reset can leave direction NONE until
          // the first key, which breaks eat-placement tests.
          if (g.Yc && (g.Yc.direction == null || g.Yc.direction === "NONE")) {
            g.Yc.direction = "RIGHT";
          }
          // Native play-start also runs l4E/uaF when mode 10 is active. Burger
          // gates it; calling the live binding here keeps Burger harness
          // starts honest to that path (and must not run for other modes).
          // Fear uses the same poison-pair path (ghosts), so invoke it too.
          if (
            (window.isBurgerActive && window.isBurgerActive()) ||
            (window.isFearActive && window.isFearActive())
          ) {
            const pair =
              typeof window.__uaF === "function"
                ? window.__uaF
                : window.__l4E;
            if (typeof pair === "function") pair(g.oa);
          }
          // The reset above re-arms Burger's "sanitize on first tick". Whether a
          // live game tick runs before the test edits timers is a race, so do
          // that first-tick sanitize here.
          if (
            window.isBurgerActive &&
            window.isBurgerActive() &&
            typeof window.burger_sanitize_start === "function"
          ) {
            window.burger_sanitize_start(g.oa, g);
            window.__burgerStartOk = true;
          }
          // Freeze the live animation loop so timer/layout assertions are
          // deterministic. Explicit g.tick() still advances the game.
          window.pauseGame = true;
          window.appleArray = g.oa.ka;

          return {
            modeId,
            chessMode: window.CHESS_MODE,
            candyMode: window.CANDY_MODE,
            burgerMode: window.BURGER_MODE,
            apples: g.oa.ka.length,
            pieces: g.oa.ka.filter((a) => a.isPiece).length,
            poisons: g.oa.ka.filter((a) => a.Bea || a.nla).length,
          };
        },
        { mode, count, speed, size, seed }
      );
      // Fear classifies the opening plant on the first grid build. Returning
      // before that lets a later poison pair() rewrite which fruit are ghosts.
      if (mode === "fear") {
        await page.waitForFunction(() => window.__fearLayoutReady === true, null, {
          timeout: 15000,
        });
        await page.evaluate(() => {
          window.pauseGame = true;
        });
      }
      return started;
    },

    async waitForGame(timeout = 30000) {
      await page.waitForFunction(() => !!window.__remixGame, null, {
        timeout,
      });
    },

    async dir(direction) {
      const key = {
        UP: "ArrowUp",
        DOWN: "ArrowDown",
        LEFT: "ArrowLeft",
        RIGHT: "ArrowRight",
      }[direction];
      if (!key) throw new Error("bad dir " + direction);
      await page.keyboard.press(key);
    },

    async tick(n = 1) {
      return page.evaluate((n) => {
        const g = window.__remixGame;
        if (!g || typeof g.tick !== "function") {
          throw new Error("__remixGame.tick missing");
        }
        for (let i = 0; i < n; i++) g.tick();
        return n;
      }, n);
    },

    async state() {
      return page.evaluate(() => {
        const g = window.__remixGame;
        const list = g?.oa?.ka || window.appleArray || [];
        const apples = list.map((a, i) => ({
          i,
          x: a.pos?.x,
          y: a.pos?.y,
          type: a.type,
          isPiece: !!a.isPiece,
          Oka: !!(a.Bea || a.nla),
          nla: !!(a.Bea || a.nla),
          burgerTimer: a.burgerTimer,
          burgerTimerMax: a.burgerTimerMax,
          ChessColor: a.ChessColor,
          ChessPiece: a.ChessPiece,
          sequenceNumber: a.sequenceNumber,
          shields: a.h7 ? [...a.h7] : null,
        }));
        const head = g?.Yc?.ka?.[0] || window.head_pos?.[0];
        const snake = (g?.Yc?.ka || []).map((s) => ({ x: s.x, y: s.y }));
        const boardObj = g?.oa?.oa?.oa || g?.ka?.oa;
        return {
          apples,
          snake,
          head: head ? { x: head.x, y: head.y } : null,
          head_state: window.head_state,
          head_color: window.head_color,
          score: g?.Bi,
          length: g?.Yc?.ka?.length,
          ja: g?.Yc?.Ca,
          nj: !!g?.uj,
          mode: window.CurrentModeNum,
          chessMode: window.CHESS_MODE,
          candyMode: window.CANDY_MODE,
          burgerMode: window.BURGER_MODE,
          burgerFruitsEaten: window.burger_fruits_eaten,
          board: boardObj
            ? { width: boardObj.width, height: boardObj.height }
            : null,
          settings: g?.settings
            ? {
                ub: g.settings.yb,
                ka: g.settings.ka,
                Aa: g.settings.Aa,
                isMobile: g.settings.isMobile,
              }
            : null,
        };
      });
    },

    async ascii() {
      const s = await api.state();
      return renderAscii(s);
    },

    async close() {
      await browser.close();
      server.closeAllConnections?.();
      await new Promise((r) => server.close(r));
      if (gameServer) {
        gameServer.closeAllConnections?.();
        await new Promise((r) => gameServer.close(r));
      }
    },
  };

  return api;
}

export function renderAscii(state) {
  if (!state.board) return "(no board)";
  const { width, height } = state.board;
  const grid = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ".")
  );
  for (const a of state.apples || []) {
    if (a.x == null || a.y == null) continue;
    if (a.y >= 0 && a.y < height && a.x >= 0 && a.x < width) {
      const ch = a.isPiece
        ? a.ChessColor === "w"
          ? "W"
          : a.ChessColor === "b"
            ? "B"
            : "P"
        : "F";
      grid[a.y][a.x] = ch;
    }
  }
  if (state.head) {
    const { x, y } = state.head;
    if (y >= 0 && y < height && x >= 0 && x < width) grid[y][x] = "@";
  }
  const header = `mode=${state.mode} head_state=${state.head_state} score=${state.score} apples=${state.apples?.length}`;
  return header + "\n" + grid.map((row) => row.join("")).join("\n");
}
