window.FearMod = {};

////////////////////////////////////////////////////////////////////
// RUNCODEBEFORE
////////////////////////////////////////////////////////////////////

window.FearMod.runCodeBefore = function () {
  console.log("Adding Fear Mode (v1)");

  // RemixBuilder replaces these tokens with embedded data URIs.
  window.FEAR_ICON = "__FEAR_MODE_ICON__";
  window.FEAR_GHOST_NORMAL = "__FEAR_GHOST_NORMAL__";
  window.FEAR_GHOST_PIXEL = "__FEAR_GHOST_PIXEL__";
  window.FEAR_GHOST_REAL = "__FEAR_GHOST_REAL__";
  window.FEAR_ARROW_PURPLE = "#6038A0";

  window.uiImage =
    window.uiImage ||
    function (src) {
      const img = new Image();
      img.src = src;
      img.classList.add("DqMRee");
      img.classList.add("SsAred");
      return img;
    };

  window.fearEnsureTrophy = function fearEnsureTrophy() {
    if (window.FEAR_MODE != null) return;
    const root = document.querySelector("#trophy");
    if (!root || !window.FEAR_ICON) return;
    root.appendChild(window.uiImage(window.FEAR_ICON));
    window.FEAR_MODE = root.children.length - 1;
  };
  window.fearEnsureTrophy();

  const trophy = document.querySelector('img[src$="trophy_00.png"]');
  if (trophy) {
    const jsname = trophy.getAttribute("jsname");
    window.trophy_src =
      window.trophy_src ||
      `document.querySelector('img[jsname="${jsname}"]').src `;
  }

  window.fear_blending = false;
  window.toggle_fear_blender = function toggle_fear_blender() {
    window.fear_blending = !window.fear_blending;
    window.correct_fear_selection();
  };
  window.correct_fear_selection = function correct_fear_selection() {
    const el = document.getElementById("remix-fear-blend");
    if (!el) return;
    if (window.fear_blending) {
      el.className = "vuOknd lH9Ipd blender_icon blender_icon_on";
      el.innerHTML =
        '<img class="DEvgAc FMN3L blender_icon_img blender_icon_img_selected" src="' +
        window.FEAR_ICON +
        '" alt="">';
    } else {
      el.className = "vuOknd blender_icon";
      el.innerHTML =
        '<img class="DEvgAc blender_icon_img" src="' +
        window.FEAR_ICON +
        '" alt="">';
    }
  };
  window.add_fear_blender_toggle = function add_fear_blender_toggle() {
    if (document.getElementById("remix-fear-blend")) return;
    if (!window.populateRemixBlenderSlot) return;
    window.populateRemixBlenderSlot({
      id: "remix-fear-blend",
      slotIndex: 7,
      icon: window.FEAR_ICON,
      ariaLabel: "Toggle Fear in Blender",
      onToggle: window.toggle_fear_blender,
    });
    window.correct_fear_selection();
  };
  window.add_fear_blender_toggle();

  window.fearInjectFruitType = function fearInjectFruitType() {
    if (!window.new_fruit || window._fearFruitInjected) return;
    let insertAt =
      typeof window.CUSTOM_FRUIT_NEW_FRUIT_INDEX === "number"
        ? window.CUSTOM_FRUIT_NEW_FRUIT_INDEX + 1
        : Math.max(0, window.new_fruit.length - 18);
    insertAt = Math.max(0, Math.min(insertAt, window.new_fruit.length));
    window.new_fruit.splice(insertAt, 0, {
      Normal: window.FEAR_GHOST_NORMAL,
      Pixel: window.FEAR_GHOST_PIXEL,
      Real: window.FEAR_GHOST_REAL,
      Poison_values: "b,'#6038A0','#6038A0',20",
      __fearGhostFruit: true,
    });
    window.FEAR_GHOST_NEW_FRUIT_INDEX = insertAt;
    const base =
      typeof last_fruit_num !== "undefined"
        ? last_fruit_num
        : document.querySelector("#apple").children.length - 1;
    window.FEAR_GHOST_TYPE = base + 1 + insertAt;

    // Fear is inserted immediately before Chess's hidden fruit entries.
    if (window._chessFruitsInjected) {
      [
        "bbishop",
        "bking",
        "bknight",
        "bpawn",
        "bqueen",
        "brook",
        "wbishop",
        "wking",
        "wknight",
        "wpawn",
        "wqueen",
        "wrook",
      ].forEach(function (key) {
        if (typeof window[key] === "number") window[key] += 1;
      });
    }
    window._fearFruitInjected = true;
  };
  window.fearInjectFruitType();
};

////////////////////////////////////////////////////////////////////
// RUNTIME
////////////////////////////////////////////////////////////////////

window.fear_mode_selected = function fear_mode_selected() {
  if (window.FEAR_MODE == null) return false;
  if (
    window.CurrentModeNum === window.FEAR_MODE ||
    window.CurrentModeNum === "fear"
  ) {
    return true;
  }
  if (
    (window.CurrentModeNum === 22 ||
      window.CurrentModeNum === "blender") &&
    window.fear_blending
  ) {
    return true;
  }
  const g = window.__remixGame;
  const mode =
    g && g.settings
      ? g.settings.yb != null
        ? g.settings.yb
        : g.settings.wb
      : null;
  return (
    mode === window.FEAR_MODE ||
    mode === "fear" ||
    ((mode === 22 || mode === "blender") && window.fear_blending)
  );
};

window.fear_has_slot_ghost = function fear_has_slot_ghost(game) {
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (!list) return false;
  for (let i = 0; i < list.length; i++) {
    if (list[i] && list[i].__slotFearGhost) return true;
  }
  return false;
};

window.isFearActive = function isFearActive() {
  return !!(
    window.fear_mode_selected() ||
    window.fear_has_slot_ghost() ||
    (window.fearTurnsRemaining | 0) > 0 ||
    (window.isSlotMachineActive &&
      window.isSlotMachineActive() &&
      window.FEAR_MODE != null &&
      (window.__slotActive | 0) === (window.FEAR_MODE | 0))
  );
};

window.fear_uses_ghost_pairs = function fear_uses_ghost_pairs(game) {
  return !!(
    window.fear_mode_selected() ||
    window.fear_has_slot_ghost(game)
  );
};

window.updateFearTrophySRC = function updateFearTrophySRC() {
  if (window.trophy_src && window.FEAR_ICON) {
    eval(window.trophy_src + "=window.FEAR_ICON");
  }
};

window.fear_reset_state = function fear_reset_state() {
  window.__fearGrid = new Map();
  window.__fearGridSignature = "";
  window.__fearOwnerSeq = 0;
  window.__fearPairSeq = 0;
  window.__fearLastHeadKey = null;
  window.__fearLastProcessedKey = null;
  window.__fearLayoutReady = false;
  window.__fearTenSide = null;
  window.__fearSeenFruits = new WeakSet();
  window.fearTurnsRemaining = 0;
  window.__fearRefreshedMove = false;
  window.__fearGhostTopUpThisEat = false;
  window.__fearAllowGhostRelocate = false;
  window.__fearWaveGhostFill = false;
  window.__fearBombWaveGhostDone = false;
  window.__fearTallyGhostFillScheduled = false;
};
window.fear_reset_state();

window.fear_key = function fear_key(x, y) {
  return (x | 0) + "," + (y | 0);
};

window.fear_head = function fear_head(game) {
  const snake = game && game.Yc;
  return snake && snake.ka && snake.ka[0];
};

window.fear_box = function fear_box(game) {
  const g = game || window.__remixGame;
  const box =
    g &&
    ((g.ka && g.ka.oa) ||
      (g.oa && g.oa.oa && g.oa.oa.oa) ||
      (g.Yc && g.Yc.oa));
  return box
    ? { width: box.width | 0, height: box.height | 0 }
    : null;
};

window.fear_wraps = function fear_wraps(game) {
  const g = game || window.__remixGame;
  try {
    if (typeof M7 === "function" && g && g.settings) {
      return !!(M7(g.settings, 4) || M7(g.settings, 21));
    }
  } catch (_e) {}
  return !!(
    window.slot_borderless_wrap && window.slot_borderless_wrap()
  );
};

window.fear_step = function fear_step(pos, dir, game) {
  if (!pos) return null;
  const box = window.fear_box(game);
  if (!box || box.width <= 0 || box.height <= 0) return null;
  let x = Math.round(+pos.x);
  let y = Math.round(+pos.y);
  if (dir === "LEFT") x--;
  else if (dir === "RIGHT") x++;
  else if (dir === "UP") y--;
  else if (dir === "DOWN") y++;
  if (window.fear_wraps(game)) {
    x = (x + box.width) % box.width;
    y = (y + box.height) % box.height;
  }
  if (x < 0 || y < 0 || x >= box.width || y >= box.height) return null;
  return { x: x, y: y };
};

window.fear_wall_keys = function fear_wall_keys(game) {
  const keys = new Set();
  const walls = game && game.Tw && game.Tw.wa;
  if (!walls || typeof walls.values !== "function") return keys;
  try {
    for (const wall of walls.values()) {
      if (wall && wall.pos) {
        keys.add(window.fear_key(wall.pos.x, wall.pos.y));
      }
    }
  } catch (_e) {}
  return keys;
};

window.fear_is_ghost = function fear_is_ghost(fruit) {
  if (!fruit) return false;
  return !!(
    fruit.__fearGhost ||
    fruit.__slotFearGhost ||
    (fruit.Bea && window.fear_mode_selected())
  );
};

// Oka is Poison's rendering flag. Capture native Poison pairing into a
// dedicated Fear marker, then clear Oka so every animation path uses the
// hidden ghost fruit atlas instead of briefly drawing a poison skull.
window.fear_capture_ghost_type = function fear_capture_ghost_type(fruit) {
  if (!fruit) return false;
  if (
    fruit.__slotFearGhost ||
    fruit.__fearGhost ||
    (fruit.Bea && window.fear_mode_selected())
  ) {
    fruit.__fearGhost = true;
    fruit.Bea = false;
    return true;
  }
  return false;
};

window.fear_sync_fruit_type = function fear_sync_fruit_type(fruit) {
  if (!fruit) return;
  window.fear_capture_ghost_type(fruit);
  if (typeof window.FEAR_GHOST_TYPE !== "number") return;
  if (window.fear_is_ghost(fruit)) {
    if (
      fruit.type !== window.FEAR_GHOST_TYPE &&
      fruit.__fearOriginalType == null
    ) {
      fruit.__fearOriginalType = fruit.type;
    }
    fruit.type = window.FEAR_GHOST_TYPE;
  } else if (
    fruit.type === window.FEAR_GHOST_TYPE &&
    fruit.__fearOriginalType != null
  ) {
    fruit.type = fruit.__fearOriginalType;
    delete fruit.__fearOriginalType;
  }
};

window.fear_sync_fruit_types = function fear_sync_fruit_types(game) {
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (!list) return;
  for (let i = 0; i < list.length; i++) {
    window.fear_sync_fruit_type(list[i]);
  }
};

window.fear_owner_id = function fear_owner_id(fruit) {
  if (!fruit.__fearOwnerId) {
    fruit.__fearOwnerId = "fear-" + ++window.__fearOwnerSeq;
  }
  return fruit.__fearOwnerId;
};

window.fear_is_moving_mode = function fear_is_moving_mode(game) {
  const g = game || window.__remixGame;
  try {
    if (typeof M7 === "function" && g && g.settings) {
      if (M7(g.settings, 6) || M7(g.settings, 18)) return true;
    }
  } catch (_e) {}
  return !!(
    window.isSlotMachineActive &&
    window.isSlotMachineActive() &&
    ((window.__slotActive | 0) === 6 || (window.__slotActive | 0) === 18)
  );
};

window.fear_is_corner = function fear_is_corner(x, y, game) {
  const box = window.fear_box(game);
  if (!box) return false;
  return (
    (x === 0 || x === box.width - 1) &&
    (y === 0 || y === box.height - 1)
  );
};

window.fear_fruit_near_corner = function fear_fruit_near_corner(x, y, game) {
  const box = window.fear_box(game);
  if (!box) return false;
  const corners = [
    [0, 0],
    [box.width - 1, 0],
    [0, box.height - 1],
    [box.width - 1, box.height - 1],
  ];
  for (let i = 0; i < corners.length; i++) {
    if (Math.abs(x - corners[i][0]) + Math.abs(y - corners[i][1]) === 1) {
      return true;
    }
  }
  return false;
};

window.fear_regroup_ten = function fear_regroup_ten(game) {
  if (window.__fearTenSide != null) return;
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (!window.fear_mode_selected() || !list || !g.settings) return;
  // Keep every count layout, including 10a, in its native Poison-pair
  // positions. Fear only swaps the paired bad fruit to the ghost atlas.
  window.__fearTenSide = "native";
};

window.fear_initialize_layout = function fear_initialize_layout(game) {
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (!window.fear_mode_selected() || !list || window.__fearLayoutReady) return;
  window.fear_regroup_ten(g);
  if (!list.some(function (fruit) {
    return fruit && window.fear_is_ghost(fruit);
  })) {
    const ka = g.settings ? g.settings.ka | 0 : -1;
    const waveCount =
      ka === 6 ||
      ka === 4 ||
      ka === 5 ||
      (typeof window.remixIsDiceLike === "function" &&
        window.remixIsDiceLike(ka));
    if (waveCount) {
      // Tally/Dice/Bomb open with indexed fruit only. Ghosts are filled once
      // via fear_wave_ghost_fill — do not half-convert the plant in place.
      window.__fearWaveGhostFill = true;
      if (ka === 6) {
        // Native tally reset plants two fruits per index. Keep one edible and
        // turn the twin into that index's ghost so the opening total stays
        // equal to the native plant.
        const seenSeq = {};
        let pairedTwins = 0;
        for (let i = 0; i < list.length; i++) {
          const fruit = list[i];
          if (!fruit || window.fear_is_ghost(fruit)) continue;
          const seq = fruit.sequenceNumber | 0;
          if (seq <= 0) continue;
          if (seenSeq[seq]) {
            fruit.__fearGhost = true;
            fruit.Bea = false;
            pairedTwins++;
          } else {
            seenSeq[seq] = true;
          }
        }
        if (pairedTwins > 0) window.__fearWaveGhostFill = false;
      }
    } else {
      // Stable ModeRegistry ids can make native l4E see "fear" rather than 10.
      // If native made no poison at all, repair the paired layout in place.
      for (let i = 0; i + 1 < list.length; i += 2) {
        const a = list[i];
        const b = list[i + 1];
        if (!a || !b) continue;
        const firstGhost = Math.random() < 0.5;
        a.__fearGhost = firstGhost;
        b.__fearGhost = !firstGhost;
        a.Bea = false;
        b.Bea = false;
      }
    }
  }
  for (let i = 0; i < list.length; i++) {
    if (list[i]) {
      window.fear_capture_ghost_type(list[i]);
      window.__fearSeenFruits.add(list[i]);
    }
  }
  if (window.__fearWaveGhostFill && g.oa) {
    try {
      window.fear_wave_ghost_fill(g.oa);
    } catch (_e) {
      window.__fearWaveGhostFill = false;
    }
  }
};

window.fear_pair_new_fruits = function fear_pair_new_fruits(game) {
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (!window.fear_mode_selected() || !list) return;
  const freshObjects = [];
  for (let i = 0; i < list.length; i++) {
    const fruit = list[i];
    if (!fruit || window.__fearSeenFruits.has(fruit)) continue;
    freshObjects.push(fruit);
    window.__fearSeenFruits.add(fruit);
  }
  for (let i = 0; i + 1 < freshObjects.length; i += 2) {
    const a = freshObjects[i];
    const b = freshObjects[i + 1];
    if (!!a.Bea !== !!b.Bea) {
      // Native poison pair: Oka marks the bad twin.
      a.__fearGhost = !!a.Bea;
      b.__fearGhost = !!b.Bea;
    } else if (a.Bea && b.Bea) {
      const firstGhost = Math.random() < 0.5;
      a.__fearGhost = firstGhost;
      b.__fearGhost = !firstGhost;
    } else {
      // Both fresh (Tally/Dice/Bomb wave plants): keep as fruit. Ghosts are
      // added by wave fill / top-up — do not half-convert the plant or leftover
      // previous-wave ghosts will outnumber fruit.
      a.__fearGhost = false;
      b.__fearGhost = false;
    }
    if (window.fear_is_ghost(a)) a.Bea = false;
    if (window.fear_is_ghost(b)) b.Bea = false;
    window.fear_sync_fruit_type(a);
    window.fear_sync_fruit_type(b);
  }
};

window.fear_position_occupied = function fear_position_occupied(
  game,
  x,
  y,
  except
) {
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (list) {
    for (let i = 0; i < list.length; i++) {
      const fruit = list[i];
      if (!fruit || fruit === except || !fruit.pos) continue;
      if (
        Math.round(+fruit.pos.x) === x &&
        Math.round(+fruit.pos.y) === y
      ) {
        return true;
      }
    }
  }
  const snake = g && g.Yc && g.Yc.ka;
  if (snake) {
    for (let i = 0; i < snake.length; i++) {
      if (
        snake[i] &&
        Math.round(+snake[i].x) === x &&
        Math.round(+snake[i].y) === y
      ) {
        return true;
      }
    }
  }
  return window.fear_wall_keys(g).has(window.fear_key(x, y));
};

window.fear_position_allowed = function fear_position_allowed(
  game,
  x,
  y,
  fruit
) {
  const box = window.fear_box(game);
  if (!box || x < 0 || y < 0 || x >= box.width || y >= box.height) return false;
  if (window.fear_fruit_near_corner(x, y, game)) return false;
  if (
    window.__fearGrid &&
    window.__fearGrid.has(window.fear_key(x, y))
  ) {
    return false;
  }
  return !window.fear_position_occupied(game, x, y, fruit);
};

window.fear_spawn_candidate_allowed = function fear_spawn_candidate_allowed(
  pos,
  game
) {
  if (!pos || pos.x == null || pos.y == null) return false;
  const g = game || window.__remixGame;
  const x = Math.round(+pos.x);
  const y = Math.round(+pos.y);
  if (window.fear_fruit_near_corner(x, y, g)) return false;
  return !(
    window.__fearGrid &&
    window.__fearGrid.has(window.fear_key(x, y))
  );
};

// Filter the native free-position picker before an apple is created. Native
// collision/radius/entity rules remain authoritative; Fear adds only its
// arrow-seat and corner-seat exclusions. The finite unique-result budget
// returns null through the normal native spawn-failure path instead of moving
// a fruit after placement or retrying forever.
window.fear_spawn_pick = function fear_spawn_pick(nativePicker) {
  const args = Array.prototype.slice.call(arguments, 1);
  if (typeof nativePicker !== "function") return null;
  if (!window.isFearActive || !window.isFearActive()) {
    return nativePicker.apply(null, args);
  }
  // Native reset owns fixed/bulk opening coordinates. Their arrow/fruit
  // collisions are handled by ring omission; filtering starts after the
  // opening has been classified and the first Fear grid has been built.
  if (window.fear_mode_selected() && !window.__fearLayoutReady) {
    return nativePicker.apply(null, args);
  }
  const g = window.__remixGame;
  const box = window.fear_box(g);
  const total = box ? Math.max(1, box.width * box.height) : 256;
  const budget = Math.min(total, 32);
  const seen = new Set();
  for (let attempt = 0; attempt < budget; attempt++) {
    const pos = nativePicker.apply(null, args);
    if (!pos) return null;
    const key = window.fear_key(pos.x, pos.y);
    if (seen.has(key)) continue;
    seen.add(key);
    if (window.fear_spawn_candidate_allowed(pos, g)) return pos;
    if (seen.size >= total) break;
  }
  return null;
};

window.fear_add_owner = function fear_add_owner(grid, x, y, owner) {
  const key = window.fear_key(x, y);
  let cell = grid.get(key);
  if (!cell) {
    cell = { x: x, y: y, direction: "NONE", owners: [] };
    grid.set(key, cell);
  }
  for (let i = 0; i < cell.owners.length; i++) {
    if (cell.owners[i].id === owner.id) return;
  }
  cell.owners.push(owner);
};

window.fear_direction_delta = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

window.fear_inward_direction = function fear_inward_direction(cell, fruit) {
  const dx = Math.round(+fruit.pos.x) - cell.x;
  const dy = Math.round(+fruit.pos.y) - cell.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "RIGHT" : "LEFT";
  return dy > 0 ? "DOWN" : "UP";
};

window.fear_preferred_direction = function fear_preferred_direction(
  head,
  facing,
  fruit
) {
  if (facing === "UP" || facing === "DOWN") {
    if (+head.x < +fruit.pos.x) return "LEFT";
    if (+head.x > +fruit.pos.x) return "RIGHT";
    return Math.random() < 0.5 ? "LEFT" : "RIGHT";
  }
  if (+head.y < +fruit.pos.y) return "UP";
  if (+head.y > +fruit.pos.y) return "DOWN";
  return Math.random() < 0.5 ? "UP" : "DOWN";
};

window.fear_opposite = function fear_opposite(dir) {
  return dir === "UP"
    ? "DOWN"
    : dir === "DOWN"
      ? "UP"
      : dir === "LEFT"
        ? "RIGHT"
        : "LEFT";
};

window.fear_direction_safe = function fear_direction_safe(
  game,
  cell,
  dir
) {
  const next = window.fear_step(cell, dir, game);
  if (!next) return false;
  const key = window.fear_key(next.x, next.y);
  if (window.fear_wall_keys(game).has(key)) return false;
  const body = game && game.Yc && game.Yc.ka;
  if (body) {
    for (let i = 1; i < body.length; i++) {
      if (
        body[i] &&
        Math.round(+body[i].x) === next.x &&
        Math.round(+body[i].y) === next.y
      ) {
        return false;
      }
    }
  }
  return true;
};

window.fear_choose_direction = function fear_choose_direction(
  game,
  cell,
  owner
) {
  const snake = game && game.Yc;
  const head = window.fear_head(game);
  const facing = (snake && snake.direction) || window.head_dir || "RIGHT";
  if (!owner || !owner.fruit || !owner.fruit.pos || !head) return facing;
  const inward = window.fear_inward_direction(cell, owner.fruit);
  const preferred = window.fear_preferred_direction(
    head,
    facing,
    owner.fruit
  );
  const opposite = window.fear_opposite(facing);
  const valid = function (dir) {
    return (
      dir !== inward &&
      dir !== opposite &&
      window.fear_direction_safe(game, cell, dir)
    );
  };
  let chosen;
  if (valid(preferred)) {
    chosen = preferred;
  } else if (valid(facing)) {
    chosen = facing;
  } else {
    const alternatives = ["UP", "DOWN", "LEFT", "RIGHT"].filter(function (
      dir
    ) {
      return dir !== preferred && dir !== facing && valid(dir);
    });
    chosen = alternatives.length
      ? alternatives[(Math.random() * alternatives.length) | 0]
      : facing;
  }

  const box = window.fear_box(game);
  if (box && !window.fear_wraps(game)) {
    const intoBorder =
      (cell.x === 0 && chosen === "LEFT") ||
      (cell.x === box.width - 1 && chosen === "RIGHT") ||
      (cell.y === 0 && chosen === "UP") ||
      (cell.y === box.height - 1 && chosen === "DOWN");
    if (intoBorder) chosen = facing;
  }
  return chosen;
};

window.fear_rebuild_grid = function fear_rebuild_grid(game) {
  const g = game || window.__remixGame;
  const mgr = g && g.oa;
  const list = mgr && mgr.ka;
  if (!list) {
    window.__fearGrid = new Map();
    window.__fearGridSignature = "";
    return window.__fearGrid;
  }
  window.fear_initialize_layout(g);
  window.fear_regroup_ten(g);
  window.fear_sync_fruit_types(g);
  const grid = new Map();
  const walls = window.fear_wall_keys(g);
  const occupied = new Set();
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (f && f.pos) {
      occupied.add(
        window.fear_key(Math.round(+f.pos.x), Math.round(+f.pos.y))
      );
    }
  }
  const moving = window.fear_is_moving_mode(g);
  const dirs = ["UP", "DOWN", "LEFT", "RIGHT"];
  for (let i = 0; i < list.length; i++) {
    const fruit = list[i];
    if (!fruit || !fruit.pos) continue;
    const ghost = window.fear_is_ghost(fruit);
    const temporary = !ghost && (window.fearTurnsRemaining | 0) > 0;
    if (!ghost && !temporary) continue;
    if (ghost && moving) continue;
    const owner = {
      id: window.fear_owner_id(fruit),
      fruit: fruit,
      kind: ghost ? "ghost" : "temporary",
    };
    for (let d = 0; d < dirs.length; d++) {
      const p = window.fear_step(fruit.pos, dirs[d], g);
      if (!p) continue;
      const key = window.fear_key(p.x, p.y);
      if (
        window.fear_is_corner(p.x, p.y, g) ||
        walls.has(key) ||
        occupied.has(key)
      ) {
        continue;
      }
      window.fear_add_owner(grid, p.x, p.y, owner);
    }
  }
  const head = window.fear_head(g);
  for (const cell of grid.values()) {
    cell.direction =
      cell.owners.length > 1
        ? (g.Yc && g.Yc.direction) || window.head_dir || "RIGHT"
        : window.fear_choose_direction(g, cell, cell.owners[0]);
    cell.__fearArrow = true;
  }
  window.__fearGrid = grid;
  window.__fearGridSignature = window.fear_layout_signature(g);
  window.__fearLayoutReady = true;
  return grid;
};

window.fear_layout_signature = function fear_layout_signature(game) {
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (!list) return "";
  const parts = [];
  for (let i = 0; i < list.length; i++) {
    const fruit = list[i];
    if (!fruit || !fruit.pos) continue;
    parts.push(
      window.fear_owner_id(fruit) +
        ":" +
        Math.round(+fruit.pos.x) +
        "," +
        Math.round(+fruit.pos.y) +
        ":" +
        (window.fear_is_ghost(fruit) ? "g" : "f")
    );
  }
  parts.sort();
  return parts.join("|") + "#t" + ((window.fearTurnsRemaining | 0) > 0 ? 1 : 0);
};

window.fear_apply_direction = function fear_apply_direction(game, dir) {
  const snake = game && game.Yc;
  if (!snake || !dir || dir === "NONE") return;
  const x = Math.round(+window.fear_head(game).x);
  const y = Math.round(+window.fear_head(game).y);
  const rows = [];
  rows[y] = [];
  rows[y][x] = { direction: dir, Rm: true };
  const manager = {
    ka: rows,
    settings: { yb: -1, wb: -1, La: false },
    oa: game && game.Yc && game.Yc.oa,
  };
  if (typeof window.__fearNativeArrowStep === "function") {
    const result = window.__fearNativeArrowStep(
      game,
      manager,
      snake,
      { x: x, y: y }
    );
    window.head_dir = snake.direction;
    return result;
  } else if (dir === window.fear_opposite(snake.direction)) {
    // Unit-test/unsupported-build fallback mirrors Arrow mode's reverse-arrow
    // collision. Live games always use the exposed native adapter.
    if (game && typeof game.Ka === "function") game.Ka();
    return "CRASH";
  } else if (typeof window.__fearNativeTurn === "function") {
    window.__fearNativeTurn(snake, dir);
  } else {
    // Unit-test/unsupported-build fallback only. Live games use S6E.
    snake.direction = dir;
    snake.Ob = true;
    snake.Lb = "NONE";
    snake.Ia = "NONE";
    if (snake.yb) snake.Zb = snake.direction;
    snake.yb = false;
  }
  window.head_dir = snake.direction;
  return dir;
};

window.fear_native_arrow_feedback = function fear_native_arrow_feedback(
  game,
  cell,
  dir
) {
  if (
    !cell ||
    typeof window.__fearNativeArrowConsume !== "function" ||
    dir === "NONE"
  ) {
    return;
  }
  const x = Math.round(+cell.x);
  const y = Math.round(+cell.y);
  const rows = [];
  rows[y] = [];
  rows[y][x] = { direction: dir, Rm: true };
  // h7 clears this disposable tile and plays the same directional sound as a
  // real Arrow-mode collision. The persistent Fear grid is left untouched.
  window.__fearNativeArrowConsume(
    {
      ka: rows,
      settings: { yb: -1, wb: -1, La: false },
      oa: game && game.Yc && game.Yc.oa,
    },
    { x: x, y: y },
    true
  );
};

window.fear_resolve_cell_direction = function fear_resolve_cell_direction(
  game,
  cell
) {
  if (!cell || !cell.owners || !cell.owners.length) return "NONE";
  const facing =
    (game && game.Yc && game.Yc.direction) ||
    window.head_dir ||
    cell.direction;
  if (cell.owners.length > 1) {
    return facing;
  }
  // Fear arrows may be rebuilt before the snake turns elsewhere. Never leave
  // a now-reversed arrow visible: forward is both safe and visually truthful.
  if (cell.direction === window.fear_opposite(facing)) return facing;
  return cell.direction;
};

window.fear_remove_ghosts = function fear_remove_ghosts(game, owners) {
  const list = game && game.oa && game.oa.ka;
  if (!list) return 0;
  const remove = new Set();
  for (let i = 0; i < owners.length; i++) {
    if (owners[i] && owners[i].kind === "ghost") {
      remove.add(owners[i].fruit);
    }
  }
  let n = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    if (remove.has(list[i])) {
      list.splice(i, 1);
      n++;
    }
  }
  return n;
};

window.fear_win_if_empty = function fear_win_if_empty(game, mgr) {
  const g = game || window.__remixGame;
  const manager = mgr || (g && g.oa);
  if (!g || g.uj || !manager || !manager.ka || manager.ka.length) return false;
  if (
    window.isSlotMachineActive &&
    window.isSlotMachineActive() &&
    typeof window.slot_win_if_empty === "function"
  ) {
    return !!window.slot_win_if_empty(g, manager);
  }
  if (typeof window.bombFruit_trigger_win === "function") {
    window.bombFruit_trigger_win(g);
    return true;
  }
  g.Za = true;
  g.uj = true;
  return true;
};

window.fear_activate = function fear_activate(game, multiplier) {
  const roll =
    typeof window.burger_timer_roll === "function"
      ? window.burger_timer_roll(game)
      : 25;
  const scale = multiplier == null ? 1 : Math.max(1, +multiplier || 1);
  const baseDuration = Math.max(1, Math.floor(roll / 2));
  window.fearTurnsRemaining = Math.max(1, Math.floor(baseDuration * scale));
  window.__fearRefreshedMove = true;
};

window.fear_expire = function fear_expire() {
  window.fearTurnsRemaining = 0;
  if (window.__fearGrid) {
    for (const [key, cell] of window.__fearGrid.entries()) {
      cell.owners = cell.owners.filter(function (owner) {
        return owner.kind === "ghost";
      });
      if (!cell.owners.length) window.__fearGrid.delete(key);
    }
  }
};

window.fear_process_arrow = function fear_process_arrow(game, cell) {
  if (!cell || !cell.owners || !cell.owners.length) return false;
  const owners = cell.owners.slice();
  const ghosts = owners.filter(function (owner) {
    return owner.kind === "ghost";
  });
  const dir = window.fear_resolve_cell_direction(game, cell);
  const arrowResult = window.fear_apply_direction(game, dir);
  if (arrowResult === "CRASH") return true;
  if (typeof window.__fearNativeArrowStep !== "function") {
    window.fear_native_arrow_feedback(game, cell, dir);
  }
  if (ghosts.length) {
    window.fear_remove_ghosts(game, ghosts);
    window.fear_activate(game);
  } else {
    window.fear_expire();
  }
  window.fear_rebuild_grid(game);
  window.fear_win_if_empty(game, game && game.oa);
  return true;
};

window.fear_find_fruit = function fear_find_fruit(game, pos) {
  const list = game && game.oa && game.oa.ka;
  if (!list || !pos) return null;
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (
      f &&
      f.pos &&
      Math.round(+f.pos.x) === Math.round(+pos.x) &&
      Math.round(+f.pos.y) === Math.round(+pos.y)
    ) {
      return f;
    }
  }
  return null;
};

window.fear_reconcile_pairs = function fear_reconcile_pairs(game, trimExcess) {
  const list = game && game.oa && game.oa.ka;
  if (!list) return;
  const groups = new Map();
  for (let i = 0; i < list.length; i++) {
    const fruit = list[i];
    if (!fruit || fruit.__fearPairId == null) continue;
    const id = fruit.__fearPairId;
    if (!groups.has(id)) groups.set(id, { ghosts: [], fresh: [] });
    groups.get(id)[window.fear_is_ghost(fruit) ? "ghosts" : "fresh"].push(fruit);
  }
  const paired = new Set();
  for (const group of groups.values()) {
    if (group.ghosts.length === 1 && group.fresh.length === 1) {
      paired.add(group.ghosts[0]);
      paired.add(group.fresh[0]);
    } else {
      group.ghosts.concat(group.fresh).forEach(function (fruit) {
        delete fruit.__fearPairId;
      });
    }
  }
  const ghosts = [];
  const fresh = [];
  for (let i = 0; i < list.length; i++) {
    const fruit = list[i];
    if (!fruit || paired.has(fruit)) continue;
    (window.fear_is_ghost(fruit) ? ghosts : fresh).push(fruit);
  }
  const count = Math.min(ghosts.length, fresh.length);
  for (let i = 0; i < count; i++) {
    const id = "fear-pair-" + ++window.__fearPairSeq;
    ghosts[i].__fearPairId = id;
    fresh[i].__fearPairId = id;
  }
  if (trimExcess && ghosts.length > fresh.length) {
    const excess = new Set(ghosts.slice(count));
    for (let i = list.length - 1; i >= 0; i--) {
      if (excess.has(list[i])) list.splice(i, 1);
    }
  }
};

window.fear_remove_fresh_pair = function fear_remove_fresh_pair(game, fruit) {
  const list = game && game.oa && game.oa.ka;
  if (!list || !fruit || window.fear_is_ghost(fruit)) return 0;
  window.fear_reconcile_pairs(game, true);
  // Already missing ghosts vs fruit: never despawn another ghost on this eat.
  // (Remove+spawn elsewhere looks like a move and keeps the deficit.)
  const counts = window.fear_board_counts(game);
  if (counts.ghosts < counts.fresh) return 0;
  const index = list.indexOf(fruit);
  if (index < 0) return 0;
  if (fruit.__fearPairId != null) {
    for (let i = 0; i < list.length; i++) {
      const twin = list[i];
      if (
        twin !== fruit &&
        twin &&
        twin.__fearPairId === fruit.__fearPairId &&
        window.fear_is_ghost(twin)
      ) {
        list.splice(i, 1);
        delete fruit.__fearPairId;
        return 1;
      }
    }
  }
  const preferred = index % 2 === 0 ? index + 1 : index - 1;
  const candidates = [preferred, index - 1, index + 1];
  for (let i = 0; i < candidates.length; i++) {
    const twinIndex = candidates[i];
    if (twinIndex < 0 || twinIndex >= list.length) continue;
    const twin = list[twinIndex];
    if (!twin || twin === fruit || !window.fear_is_ghost(twin)) continue;
    list.splice(twinIndex, 1);
    delete fruit.__fearPairId;
    return 1;
  }
  return 0;
};

window.fear_before_native_fruit_eat =
  function fear_before_native_fruit_eat(game, fruit, nativeIndex) {
    if (!game || !fruit) return nativeIndex;
    window.__fearGhostTopUpThisEat = false;
    if (window.fear_is_ghost(fruit)) {
      window.fear_direct_contact(game, fruit);
      // The native branch has already retained this object in `d`. Mark that
      // stale reference as poison so it cannot score, grow, or trigger refill.
      fruit.Bea = true;
      return Math.max(0, nativeIndex | 0);
    }
    window.fear_remove_fresh_pair(game, fruit);
    const updated = game.oa && game.oa.ka
      ? game.oa.ka.indexOf(fruit)
      : -1;
    return updated >= 0 ? updated : nativeIndex;
  };

window.fear_board_counts = function fear_board_counts(game) {
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (!list) return { ghosts: 0, fresh: 0, list: null };
  window.fear_sync_fruit_types(g);
  let ghosts = 0;
  for (let i = 0; i < list.length; i++) {
    if (window.fear_is_ghost(list[i])) ghosts++;
  }
  return { ghosts: ghosts, fresh: list.length - ghosts, list: list };
};

window.fear_mark_new_as_ghosts = function fear_mark_new_as_ghosts(
  list,
  before,
  maxMark
) {
  if (!list) return 0;
  let marked = 0;
  const limit =
    typeof maxMark === "number" && maxMark >= 0 ? maxMark : list.length - before;
  for (let i = before; i < list.length && marked < limit; i++) {
    const fruit = list[i];
    if (!fruit) continue;
    fruit.__fearGhost = true;
    fruit.Bea = false;
    if (fruit.slotMode != null) delete fruit.slotMode;
    window.__fearSeenFruits.add(fruit);
    window.fear_sync_fruit_type(fruit);
    marked++;
  }
  // Poison e4E may plant two apples; drop extras so ghosts cannot overshoot fruit.
  if (list.length - before > marked) {
    list.splice(before + marked, list.length - (before + marked));
  }
  return marked;
};

window.fear_fill_ghosts_to_match_fruit =
  function fear_fill_ghosts_to_match_fruit(mgr, nativeTopUp) {
    const g = window.__remixGame;
    const list = mgr && mgr.ka;
    const spawn =
      typeof nativeTopUp === "function"
        ? nativeTopUp
        : typeof window.__fearE4E === "function"
          ? window.__fearE4E
          : null;
    if (!g || !list || typeof spawn !== "function") return 0;
    window.__fearE4E = spawn;
    let added = 0;
    for (let guard = 0; guard < 64; guard++) {
      const counts = window.fear_board_counts(g);
      // No apples on the board → never invent ghosts.
      if (counts.fresh <= 0) break;
      if (counts.ghosts >= counts.fresh) break;
      const need = counts.fresh - counts.ghosts;
      const before = list.length;
      let ok = false;
      try {
        ok = spawn(mgr);
      } catch (_e) {
        // Native picker / radius failure — stop rather than retry forever.
        break;
      }
      // e4E returns false when d4E finds no valid seat (radius, full board, etc).
      if (ok === false || list.length <= before) break;
      window.fear_mark_new_as_ghosts(list, before, need);
      window.fear_pair_new_fruits(g);
      added++;
    }
    window.fear_sync_fruit_types(g);
    window.fear_reconcile_pairs(g, true);
    // Hard cap after reconcile in case pairing left extras.
    const finalCounts = window.fear_board_counts(g);
    if (finalCounts.ghosts > finalCounts.fresh) {
      window.fear_reconcile_pairs(g, true);
    }
    return added;
  };

/** Spawn exactly one ghost when ghosts < fruit. Does not relocate others. */
window.fear_spawn_one_ghost = function fear_spawn_one_ghost(mgr, nativeTopUp) {
  const g = window.__remixGame;
  const list = mgr && mgr.ka;
  const spawn =
    typeof nativeTopUp === "function"
      ? nativeTopUp
      : typeof window.__fearE4E === "function"
        ? window.__fearE4E
        : null;
  if (!g || !list || typeof spawn !== "function") return 0;
  window.__fearE4E = spawn;
  const counts = window.fear_board_counts(g);
  if (counts.fresh <= 0 || counts.ghosts >= counts.fresh) return 0;
  const before = list.length;
  let ok = false;
  try {
    ok = spawn(mgr);
  } catch (_e) {
    return 0;
  }
  if (ok === false || list.length <= before) return 0;
  window.fear_mark_new_as_ghosts(list, before, 1);
  window.fear_pair_new_fruits(g);
  window.fear_sync_fruit_types(g);
  window.fear_reconcile_pairs(g, true);
  return 1;
};

/**
 * Fear clones Poison, so native t7E plants a twin for every fruit and then
 * pairs the whole apple list. Leftover ghosts make that pairing cross the new
 * twins, which leaves duplicate indices and a short ghost wave. Drop the
 * previous wave's ghosts before the native plant so the twins pair cleanly;
 * Fear then captures one ghost per index.
 */
window.fear_prepare_wave_refill = function fear_prepare_wave_refill(game) {
  const g = game || window.__remixGame;
  if (!g || !window.isFearActive || !window.isFearActive()) return 0;
  const mgr = g.oa && g.oa.ka ? g.oa : g.wa;
  if (!mgr || !mgr.ka) return 0;
  return window.fear_remove_all_ghosts(mgr);
};

window.fear_remove_all_ghosts = function fear_remove_all_ghosts(mgr) {
  const list = (mgr && mgr.ka) || null;
  if (!list) return 0;
  let n = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i] && window.fear_is_ghost(list[i])) {
      list.splice(i, 1);
      n++;
    }
  }
  return n;
};

/**
 * Dice last-empty / Bomb first-empty / Tally empty wave: fill ghosts after the
 * fruit plant. Clears the wave flag and consumes the per-eat top-up latch.
 *
 * Tally: ghosts are indexed 1..maxFruitIndex (not "one per fruit object").
 * Spawn failures are fine — stop early. Never invent ghosts when no fresh fruit
 * remain (caller should win first).
 */
window.fear_wave_ghost_fill = function fear_wave_ghost_fill(mgr, nativeTopUp) {
  window.__fearWaveGhostFill = false;
  window.__fearGhostTopUpThisEat = true;
  const g = window.__remixGame;
  if (g && g.settings && (g.settings.ka | 0) === 5) {
    window.__fearBombWaveGhostDone = true;
  }
  if (g && g.settings && (g.settings.ka | 0) === 6) {
    return window.fear_tally_wave_ghosts(mgr, nativeTopUp);
  }
  // Dice / Bomb: drop previous-wave ghosts, then match edible fruit count.
  window.fear_remove_all_ghosts(mgr);
  const added = window.fear_fill_ghosts_to_match_fruit(mgr, nativeTopUp);
  window.fear_stamp_ghost_tally_from_pairs();
  let counts = window.fear_board_counts(g);
  if (counts.ghosts > counts.fresh) {
    window.fear_reconcile_pairs(g, true);
    counts = window.fear_board_counts(g);
  }
  while (counts.ghosts > counts.fresh) {
    const list = mgr && mgr.ka;
    if (!list) break;
    let removed = false;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i] && window.fear_is_ghost(list[i])) {
        list.splice(i, 1);
        removed = true;
        break;
      }
    }
    if (!removed) break;
    counts = window.fear_board_counts(g);
  }
  return added;
};

/** Max sequenceNumber among edible (non-ghost) fruit; 0 if none. */
window.fear_tally_max_fruit_index = function fear_tally_max_fruit_index(game) {
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (!list) return 0;
  let max = 0;
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (!f || window.fear_is_ghost(f)) continue;
    const s = f.sequenceNumber | 0;
    if (s > max) max = s;
  }
  return max;
};

/**
 * After t7E planted tally fruit: clear old ghosts, then try to spawn one ghost
 * per index from 1..maxFruitIndex (spawn radius failures stop early — OK).
 */
window.fear_tally_wave_ghosts = function fear_tally_wave_ghosts(
  mgr,
  nativeTopUp
) {
  const g = window.__remixGame;
  const list = mgr && mgr.ka;
  if (!g || !list) return 0;
  const counts = window.fear_board_counts(g);
  // No edible fruit → do not spawn ghosts (win path handles empty fruit).
  if (counts.fresh <= 0) return 0;
  window.fear_remove_all_ghosts(mgr);
  // Ghosts are indexed 1..max sequenceNumber among edible fruit.
  // Never attempt more ghosts than edible fruit on the board (a lone high
  // index mid-t7E plant must not request ghosts 1..5 for one apple).
  let maxIdx = window.fear_tally_max_fruit_index(g);
  if (maxIdx <= 0) maxIdx = counts.fresh;
  if (maxIdx > counts.fresh) maxIdx = counts.fresh;
  const spawn =
    typeof nativeTopUp === "function"
      ? nativeTopUp
      : typeof window.__fearE4E === "function"
        ? window.__fearE4E
        : null;
  if (typeof spawn !== "function") return 0;
  window.__fearE4E = spawn;
  let added = 0;
  for (let idx = 1; idx <= maxIdx; idx++) {
    const before = list.length;
    let ok = false;
    try {
      ok = spawn(mgr);
    } catch (_e) {
      break;
    }
    if (ok === false || list.length <= before) break;
    // Mark at most one new apple as this index's ghost; drop e4E extras.
    window.fear_mark_new_as_ghosts(list, before, 1);
    const ghost = list[list.length - 1];
    if (ghost && window.fear_is_ghost(ghost)) {
      ghost.sequenceNumber = idx;
      window.__fearSeenFruits.add(ghost);
    }
    added++;
  }
  window.fear_pair_new_fruits(g);
  window.fear_sync_fruit_types(g);
  window.fear_reconcile_pairs(g, true);
  // Absolute cap: ghosts cannot exceed edible fruit or max index.
  let finalCounts = window.fear_board_counts(g);
  const cap = Math.min(
    finalCounts.fresh,
    window.fear_tally_max_fruit_index(g) || finalCounts.fresh
  );
  while (finalCounts.ghosts > cap) {
    let removed = false;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i] && window.fear_is_ghost(list[i])) {
        list.splice(i, 1);
        removed = true;
        break;
      }
    }
    if (!removed) break;
    finalCounts = window.fear_board_counts(g);
  }
  return added;
};

/** True when this eat should full-match ghosts (not the single-ghost rule). */
window.fear_should_wave_ghost_fill = function fear_should_wave_ghost_fill(
  game
) {
  // Slot Fear badge = single hazard unit, never a fruit-matched ghost wave.
  if (
    window.isSlotMachineActive &&
    window.isSlotMachineActive() &&
    !(window.fear_mode_selected && window.fear_mode_selected())
  ) {
    return false;
  }
  // Explicit empty→plant flag (t7E / Slot dice|tally|bomb wave).
  if (window.__fearWaveGhostFill) return true;
  const g = game || window.__remixGame;
  if (!g || !g.settings) return false;
  const counts = window.fear_board_counts(g);
  const gap = (counts.fresh | 0) - (counts.ghosts | 0);
  // Mid-board / single-fruit eats leave gap 0 or 1; wave plants leave a larger gap.
  if (gap <= 1) return false;
  const ka = g.settings.ka | 0;
  // Tally: ONLY on the t7E wave flag — never on gap alone (that stacked ghosts
  // when the last indexed fruit was eaten while leftovers remained).
  if (ka === 6) return false;
  if (typeof window.slot_is_dice_count === "function") {
    try {
      if (window.slot_is_dice_count(g)) return true;
    } catch (_e) {}
  }
  if (typeof window.remixIsDiceLike === "function") {
    try {
      if (window.remixIsDiceLike(ka)) return true;
    } catch (_e2) {}
  }
  if (ka === 4) return true;
  // Bomb: only the first empty → 24 plant (once). Mid-Bomb after kc stays single-ghost.
  if (ka === 5 && !window.__fearBombWaveGhostDone) return true;
  return false;
};

/** Edible fruit left — mirrors patched r7E poison/Fear branch (skips ghosts). */
window.fear_edible_fruit_count = function fear_edible_fruit_count(game) {
  const g = game || window.__remixGame;
  const list = g && g.oa && g.oa.ka;
  if (!list) return 0;
  let c = 0;
  for (let i = 0; i < list.length; i++) {
    const d = list[i];
    if (!d) continue;
    if (d.Xg === false) continue;
    if (d.Bea || (window.fear_is_ghost && window.fear_is_ghost(d))) continue;
    c++;
  }
  return c;
};

/** Copy tally sequenceNumber from paired fresh fruit onto each ghost. */
window.fear_stamp_ghost_tally_from_pairs =
  function fear_stamp_ghost_tally_from_pairs(game) {
    const g = game || window.__remixGame;
    const list = g && g.oa && g.oa.ka;
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      const ghost = list[i];
      if (!ghost || !window.fear_is_ghost(ghost)) continue;
      if (ghost.__fearPairId == null) continue;
      for (let j = 0; j < list.length; j++) {
        const twin = list[j];
        if (
          !twin ||
          twin === ghost ||
          window.fear_is_ghost(twin) ||
          twin.__fearPairId !== ghost.__fearPairId
        ) {
          continue;
        }
        if (twin.sequenceNumber != null) {
          ghost.sequenceNumber = twin.sequenceNumber;
        }
        break;
      }
    }
  };

window.fear_find_free_pos = function fear_find_free_pos(mgr, except) {
  const g = window.__remixGame;
  const free =
    typeof window.__fearFreePos === "function"
      ? window.__fearFreePos
      : typeof window.__chessFreePos === "function"
        ? window.__chessFreePos
        : typeof window.__bombFruitFreePos === "function"
          ? window.__bombFruitFreePos
          : null;
  const board =
    (mgr && mgr.oa) ||
    (g && g.Yc) ||
    (g && g.oa && g.oa.oa) ||
    null;
  if (typeof free === "function" && board) {
    for (let attempt = 0; attempt < 24; attempt++) {
      let pos = null;
      try {
        pos = free(board, null, 4);
      } catch (_e) {
        break;
      }
      if (!pos) break;
      const x = Math.round(+pos.x);
      const y = Math.round(+pos.y);
      if (
        except &&
        except.pos &&
        Math.round(+except.pos.x) === x &&
        Math.round(+except.pos.y) === y
      ) {
        continue;
      }
      if (window.fear_position_allowed(g, x, y, except)) {
        return { x: x, y: y };
      }
    }
  }
  const box = window.fear_box(g);
  if (!box) return null;
  const startX = (Math.random() * box.width) | 0;
  const startY = (Math.random() * box.height) | 0;
  for (let i = 0; i < box.width * box.height; i++) {
    const x = (startX + i) % box.width;
    const y = (startY + ((startX + i) / box.width) | 0) % box.height;
    if (
      except &&
      except.pos &&
      Math.round(+except.pos.x) === x &&
      Math.round(+except.pos.y) === y
    ) {
      continue;
    }
    if (window.fear_position_allowed(g, x, y, except)) {
      return { x: x, y: y };
    }
  }
  return null;
};

window.fear_relocate_one_ghost = function fear_relocate_one_ghost(game, mgr) {
  const g = game || window.__remixGame;
  const list = (mgr && mgr.ka) || (g && g.oa && g.oa.ka);
  if (!list || !list.length) return false;
  const ghosts = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i] && window.fear_is_ghost(list[i])) ghosts.push(list[i]);
  }
  if (!ghosts.length) return false;
  const ghost = ghosts[(Math.random() * ghosts.length) | 0];
  const next = window.fear_find_free_pos(mgr || (g && g.oa), ghost);
  if (!next || !ghost.pos) return false;
  if (
    Math.round(+ghost.pos.x) === next.x &&
    Math.round(+ghost.pos.y) === next.y
  ) {
    return false;
  }
  ghost.pos.x = next.x;
  ghost.pos.y = next.y;
  return true;
};

window.fear_native_ghost_top_up =
  function fear_native_ghost_top_up(mgr, nativeTopUp) {
    const g = window.__remixGame;
    const list = mgr && mgr.ka;
    const spawn =
      typeof nativeTopUp === "function"
        ? nativeTopUp
        : typeof window.__fearE4E === "function"
          ? window.__fearE4E
          : null;
    if (!g || !list) return false;
    if (typeof spawn === "function") window.__fearE4E = spawn;
    // Wave plants use full match via fear_wave_ghost_fill / after_respawn.
    if (window.fear_should_wave_ghost_fill(g)) {
      const ka = g.settings ? g.settings.ka | 0 : -1;
      // Tally: t7E sets the wave flag before fruit finish planting. Poison
      // top-up must not fill mid-plant (that stacked ghosts every e4E tick).
      // fear_after_respawn owns the 1..maxIndex ghost wave once t7E returns.
      if (ka === 6) return false;
      return window.fear_wave_ghost_fill(mgr, spawn) > 0;
    }
    // One top-up attempt per apple eat (e4E / g4E / after_respawn).
    if (window.__fearGhostTopUpThisEat) return false;
    const counts = window.fear_board_counts(g);
    // Hard cap: never keep more ghosts than edible fruit.
    if (counts.ghosts > counts.fresh) {
      window.__fearGhostTopUpThisEat = true;
      window.fear_reconcile_pairs(g, true);
      return false;
    }
    if (counts.fresh <= 0) {
      window.__fearGhostTopUpThisEat = true;
      return false;
    }
    // Prefer spawn whenever a ghost is missing.
    if (counts.ghosts < counts.fresh) {
      window.__fearGhostTopUpThisEat = true;
      // At most one new ghost; do not relocate other ghosts on this path.
      return window.fear_spawn_one_ghost(mgr, spawn) > 0;
    }
    // ghosts === fresh: only relocate after fruit respawn. The poison e4E
    // hook can run mid-eat while fruit is still down (temporary match), and
    // relocating+latching there skips the needed spawn once fruit returns.
    if (!window.__fearAllowGhostRelocate) return false;
    window.__fearGhostTopUpThisEat = true;
    const moved = window.fear_relocate_one_ghost(g, mgr);
    window.fear_sync_fruit_types(g);
    window.fear_reconcile_pairs(g, true);
    return moved;
  };

window.fear_direct_contact = function fear_direct_contact(game, fruit) {
  if (!fruit) return false;
  const head = window.fear_head(game);
  const snake = game && game.Yc;
  const facing = (snake && snake.direction) || window.head_dir || "RIGHT";
  const virtual = {
    x: Math.round(+head.x),
    y: Math.round(+head.y),
  };
  const owner = {
    id: window.fear_owner_id(fruit),
    fruit: fruit,
    kind: window.fear_is_ghost(fruit) ? "ghost" : "temporary",
  };
  const dir = window.fear_choose_direction(game, virtual, owner) || facing;
  window.fear_apply_direction(game, dir);
  if (owner.kind === "ghost") {
    window.fear_remove_ghosts(game, [owner]);
    // Reaching the ghost itself is harder than taking one of its arrows.
    window.fear_activate(game, 2);
  } else {
    window.fear_expire();
  }
  window.fear_win_if_empty(game, game && game.oa);
  return true;
};

window.fear_tick_logic = function fear_tick_logic(game) {
  const g = game || window.__remixGame;
  if (!g || !g.oa || !g.Yc || g.uj) return;
  window.__remixGame = g;
  window.__fearRefreshedMove = false;
  const head = window.fear_head(g);
  if (!head) return;
  const headKey = window.fear_key(head.x, head.y);
  const moved =
    window.__fearLastHeadKey != null &&
    window.__fearLastHeadKey !== headKey;

  // Resolve the grid that was actually visible when this tile was entered
  // before rebuilding around any fruit that spawned/moved onto that cell.
  // This preserves the locked "Fear arrow wins over fruit" miracle rule.
  let processed = false;
  const landedCell = window.__fearGrid && window.__fearGrid.get(headKey);
  if (landedCell && window.__fearLastProcessedKey !== headKey) {
    window.fear_process_arrow(g, landedCell);
    window.__fearLastProcessedKey = headKey;
    processed = true;
  }

  window.fear_regroup_ten(g);
  window.fear_rebuild_grid(g);
  const cell = window.__fearGrid.get(headKey);
  if (!processed && cell && window.__fearLastProcessedKey !== headKey) {
    window.fear_process_arrow(g, cell);
    window.__fearLastProcessedKey = headKey;
  } else if (!processed && !cell) {
    window.__fearLastProcessedKey = null;
  }

  if (
    moved &&
    (window.fearTurnsRemaining | 0) > 0 &&
    !window.__fearRefreshedMove
  ) {
    window.fearTurnsRemaining = Math.max(
      0,
      (window.fearTurnsRemaining | 0) - 1
    );
    if ((window.fearTurnsRemaining | 0) === 0) window.fear_expire();
  }

  // Prevent the missing-arrow fallback from ever entering a ghost. During
  // Fear, direct entry into ordinary fruit behaves like its temporary arrow.
  const facing = (g.Yc && g.Yc.direction) || window.head_dir || "RIGHT";
  const next = window.fear_step(head, facing, g);
  const target = window.fear_find_fruit(g, next);
  if (
    target &&
    (window.fear_is_ghost(target) ||
      ((window.fearTurnsRemaining | 0) > 0 && !target.Bea))
  ) {
    window.fear_direct_contact(g, target);
  }

  window.__fearLastHeadKey = headKey;
  window.fear_rebuild_grid(g);
};

window.fear_draw_arrows = function fear_draw_arrows(board) {
  const game = board.ub || window.__remixGame;
  if (!game || game.uj) return;
  // Fruit may move or be spawned after the pre-move Fear tick. Reconcile once
  // when its rounded tile layout changes, before any arrow pixels are drawn.
  if (window.fear_layout_signature(game) !== window.__fearGridSignature) {
    window.fear_rebuild_grid(game);
  }
  if (!window.__fearGrid || !window.__fearGrid.size || !board) return;
  const ctx = board.ka;
  const tile = game.ka && game.ka.ka;
  if (!ctx || !tile) return;

  // Native q4E/r4E Arrow-mode geometry.
  const pixel = (function () {
    try {
      // v14: v13's $6(settings) pixel check became settings.RM().
      return board.settings && typeof board.settings.RM === "function"
        ? !!board.settings.RM()
        : false;
    } catch (_e) {
      return false;
    }
  })();
  const halfTile = tile / 2;
  const halfHeight = halfTile * 0.6;
  const halfWidth = Math.sqrt((3 * Math.pow(halfHeight, 2)) / 4);

  ctx.save();
  ctx.fillStyle = window.FEAR_ARROW_PURPLE || "#6038A0";
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = tile / 8;
  ctx.lineCap = "butt";
  ctx.setLineDash([]);
  for (const cell of window.__fearGrid.values()) {
    const direction = window.fear_resolve_cell_direction(game, cell);
    if (!cell || direction === "NONE") continue;
    // Never paint an arrow under any current fruit, including a late external
    // spawn that did not use d4E.
    if (
      window.fear_position_occupied(
        game,
        cell.x,
        cell.y,
        null
      ) &&
      window.fear_find_fruit(game, cell)
    ) {
      continue;
    }
    const cx = cell.x * tile + tile / 2;
    const cy = cell.y * tile + tile / 2;
    ctx.save();
    ctx.translate(cx, cy);
    if (direction === "UP") ctx.rotate(-Math.PI / 2);
    else if (direction === "DOWN") ctx.rotate(Math.PI / 2);
    else if (direction === "LEFT") ctx.rotate(Math.PI);
    ctx.fillStyle = window.FEAR_ARROW_PURPLE || "#6038A0";
    ctx.strokeStyle = ctx.fillStyle;
    if (pixel) {
      const step = halfHeight / 2;
      const origin = (step * 3) / 2;
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(origin - step / 2 - i * step, -step / 2 - i * step, step, step);
        if (i > 0) {
          ctx.fillRect(
            origin - step / 2 - i * step,
            -step / 2 + i * step,
            step,
            step
          );
        }
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(-halfWidth, -halfHeight);
      ctx.lineTo(halfWidth, 0);
      ctx.lineTo(-halfWidth, halfHeight);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
};

window.fear_after_respawn = function fear_after_respawn(mgr) {
  const g = window.__remixGame;
  if (!g || !mgr || !window.isFearActive()) return;
  window.fear_pair_new_fruits(g);
  if (window.fear_uses_ghost_pairs && window.fear_uses_ghost_pairs(g)) {
    // Slot Machine Fear badge plants one __slotFearGhost hazard (like Poison).
    // Never wave-match / top-up ghosts to fruit count under Bomb/Dice/Tally.
    if (
      window.isSlotMachineActive &&
      window.isSlotMachineActive() &&
      !(window.fear_mode_selected && window.fear_mode_selected())
    ) {
      window.__fearWaveGhostFill = false;
      window.fear_rebuild_grid(g);
      window.fear_win_if_empty(g, mgr);
      return;
    }
    if (window.fear_should_wave_ghost_fill(g)) {
      const ka = g.settings ? g.settings.ka | 0 : -1;
      // Tally t7E pushes fruit via repeated f4E; each f4E calls after_respawn
      // before the next index exists. Filling ghosts on the first plant left
      // 1 fruit + stacked unindexed ghosts. Defer until t7E's stack clears.
      if (ka === 6) {
        if (!window.__fearTallyGhostFillScheduled) {
          window.__fearTallyGhostFillScheduled = true;
          const run = function fear_tally_deferred_ghost_fill() {
            window.__fearTallyGhostFillScheduled = false;
            if (!window.isFearActive || !window.isFearActive()) return;
            const game = window.__remixGame;
            const appleMgr = game && game.oa;
            if (!appleMgr) return;
            window.__fearWaveGhostFill = true;
            const counts = window.fear_board_counts(game);
            if (counts.fresh <= 0) {
              window.__fearWaveGhostFill = false;
              window.fear_remove_all_ghosts(appleMgr);
              window.fear_win_if_empty(game, appleMgr);
              return;
            }
            window.fear_wave_ghost_fill(appleMgr);
            window.fear_rebuild_grid(game);
            window.fear_win_if_empty(game, appleMgr);
          };
          if (typeof Promise !== "undefined" && Promise.resolve) {
            Promise.resolve().then(run);
          } else {
            setTimeout(run, 0);
          }
        }
        // Keep the wave flag so mid-plant poison top-up stays suppressed.
        return;
      }
      window.fear_wave_ghost_fill(mgr);
    } else {
      const counts = window.fear_board_counts(g);
      // Mid-eat poison e4E may have seen a temporary match and done nothing.
      // If fruit respawn left us short a ghost, allow one spawn now.
      if (counts.ghosts < counts.fresh) {
        window.__fearGhostTopUpThisEat = false;
      }
      window.__fearAllowGhostRelocate = true;
      try {
        window.fear_native_ghost_top_up(mgr);
      } finally {
        window.__fearAllowGhostRelocate = false;
      }
    }
  } else {
    window.fear_sync_fruit_types(g);
    window.fear_reconcile_pairs(g, true);
  }
  window.fear_rebuild_grid(g);
  window.fear_win_if_empty(g, mgr);
};

////////////////////////////////////////////////////////////////////
// ALTER SNAKE CODE
////////////////////////////////////////////////////////////////////

window.FearMod.alterSnakeCode = function (code) {
  console.log("Coding Fear Mode into the game (v1)");

  function fearReplace(label, re, replacement) {
    if (!code.match(re)) {
      console.error("FearMod: failed to find " + label);
      return false;
    }
    try {
      code = code.assertReplace(re, replacement);
      return true;
    } catch (e) {
      console.error("FearMod: replace failed for " + label, e);
      return false;
    }
  }

  // Expose Arrow Mode's complete collision sequence. This uses the native
  // direction lookup, reverse-arrow crash, turn transition, and tile consume.
  fearReplace(
    "native Arrow collision exposure",
    /PrF=function\(a,b\)\{a\.direction=b;a\.Ob=!0;a\.Lb="NONE";a\.Ia="NONE";a\.yb&&\(a\.Zb=a\.direction\);a\.yb=!1\}/,
    'PrF=(window.__fearNativeArrowConsume=T7,window.__fearNativeTurn=function(a,b){a.direction=b;a.Ob=!0;a.Lb="NONE";a.Ia="NONE";a.yb&&(a.Zb=a.direction);a.yb=!1},window.__fearNativeArrowStep=function(a,b,c,d){var e=loF(b,d);if(e==="NONE")return e;if(e===K7(c.direction)){a&&typeof a.Ka==="function"&&a.Ka();return"CRASH"}PrF(c,e);T7(b,d,!0);return e},window.__fearNativeTurn)'
  );

  // Keep handles so post-respawn can top-up / relocate ghosts.
  fearReplace(
    "expose native e4E",
    /,uoF=function\(a\)\{/,
    ",uoF=window.__fearE4E=function(a){"
  );
  // v14 inlined v13's d4E(board,b,c){return board.Ga(b,c,void 0)} at every
  // call site as board.Ba(b,c,void 0); there is no function left to patch,
  // so expose an equivalent adapter directly.
  window.__fearFreePos = function (a, b, c) {
    return a.Ba(b, c, void 0);
  };
  fearReplace(
    "expose native r7E",
    /,nsF=function\(/,
    ",nsF=window.__fearR7E=window.r7E=function("
  ) ||
    fearReplace(
      "expose native r7E (spaced)",
      /,\s*nsF\s*=\s*function\s*\(/,
      ",nsF=window.__fearR7E=window.r7E=function("
    );
  fearReplace(
    "expose native t7E",
    /,psF=function\(([^)]*)\)\{/,
    ",psF=window.__fearT7E=window.t7E=function($1){if(window.isFearActive&&window.isFearActive()){window.__fearWaveGhostFill=!0;try{window.fear_prepare_wave_refill&&window.fear_prepare_wave_refill($1);}catch(_fw){}}"
  ) ||
    fearReplace(
      "expose native t7E (spaced)",
      /,\s*psF\s*=\s*function\s*\(([^)]*)\)\s*\{/,
      ",psF=window.__fearT7E=window.t7E=function($1){if(window.isFearActive&&window.isFearActive()){window.__fearWaveGhostFill=!0;try{window.fear_prepare_wave_refill&&window.fear_prepare_wave_refill($1);}catch(_fw){}}"
    );

  // Treat full Fear / Fear blender as native Poison for pair counts and refill.
  fearReplace(
    "e7 poison clone",
    /if\(!r&&b===1&&\(\(window\.isTempWallsActive&&window\.isTempWallsActive\(\)\)\|\|\(window\.tempWalls_has_any&&window\.tempWalls_has_any\(window\.__remixGame\)\)\)\)return!0;return r\}/,
    "if(!r&&b===1&&((window.isTempWallsActive&&window.isTempWallsActive())||(window.tempWalls_has_any&&window.tempWalls_has_any(window.__remixGame))))return!0;if(!r&&b===10&&window.FEAR_MODE!=null){if(a.yb===window.FEAR_MODE||a.yb==='fear'||a.wb==='fear')return!0;if((a.yb===22||a.yb==='blender')&&a.NSa&&a.NSa.has(window.FEAR_MODE))return!0;if(a.La&&a.jd&&(a.jd.has(window.FEAR_MODE)||a.jd.has('fear')))return!0;}return r}"
  );

  // Draw ghost art for Fear Oka only; normal Poison/custom poison stays intact.
  const poisonDraw =
    /([a-zA-Z0-9_$])=([a-zA-Z0-9_$])\.Bea\?WnF\(this\.([a-zA-Z0-9_$]{1,8})\[([a-zA-Z0-9_$])\],\2\.([a-zA-Z0-9_$]{1,8})\)\.ka\.canvas:this\.\3\[\4\]\.lJ\(\2\.\5\)/;
  if (poisonDraw.test(code)) {
    code = code.assertReplace(
      poisonDraw,
      "$1=(window.fear_sync_fruit_type&&window.fear_sync_fruit_type($2),window.fear_is_ghost&&window.fear_is_ghost($2)?this.$3[$4].lJ($2.$5):($2.Bea?WnF(this.$3[$4],$2.$5).ka.canvas:this.$3[$4].lJ($2.$5)))"
    );
  } else {
    console.error("FearMod: failed to find poison draw");
  }

  fearReplace(
    "draw Fear arrows after temp walls",
    /this\.Ka\.render\(a\);try\{window\.tempWalls_drawPulse&&window\.tempWalls_drawPulse\(this\.Ka,"ka"\);\}catch\(_tw\)\{\}this\.hb\.render\(a\)/,
    'this.Ka.render(a);try{window.tempWalls_drawPulse&&window.tempWalls_drawPulse(this.Ka,"ka");}catch(_tw){}try{window.fear_draw_arrows&&window.fear_draw_arrows(this.Ka);}catch(_fr){}this.hb.render(a)'
  );

  // Run at Arrow mode's native post-movement point, before the queued yb input
  // is applied. S6E then clears yb/Ga exactly like a real forced arrow turn.
  fearReplace(
    "Fear tick at native Arrow timing",
    /if\(M7\(this\.settings,16\)\)\{var pc=this\.Yc;let sc=pc\.ka\[0\];if\(!M7\(pc\.settings,11\)\|\|koF\(pc\.Qb,sc\)\)\{var Lb=loF\(pc\.Qb,sc\);Lb!=="NONE"&&\(Lb!==K7\(pc\.direction\)&&PrF\(pc,Lb\),T7\(pc\.Qb,sc,!0\)\)\}\}/,
    '$&if(window.isFearActive&&window.isFearActive()){try{window.fear_tick_logic(this);}catch(_fr){console.error("FearMod: tick failed",_fr);}}'
  );

  fearReplace(
    "Fear paired fruit before native eat",
    /if\(e\|\|f\)\{g=d\.Bea;/,
    "if(e||f){if(window.fear_uses_ghost_pairs&&window.fear_uses_ghost_pairs(a))k=window.fear_before_native_fruit_eat(a,d,k);g=d.Bea;"
  );

  // Ghost mode removes the paired ghost just before this eat loop. Do not let
  // Poison's Oka-based helper remove a second, unrelated fruit afterward.
  fearReplace(
    "skip native poison pair removal for Fear",
    /M7\(a\.settings,10\)&&zoF\(a\.oa,([a-zA-Z0-9_$]{1,6}),([a-zA-Z0-9_$]{1,6}),a\.Cc\.bind\(a\)\)&&\1--/,
    "M7(a.settings,10)&&!(window.fear_uses_ghost_pairs&&window.fear_uses_ghost_pairs(a))&&zoF(a.oa,$1,$2,a.Cc.bind(a))&&$1--"
  );

  fearReplace(
    "conditional Fear poison twin spawn",
    /M7\(a\.settings,10\)&&!f((?:&&!\((?:[^()]|\([^()]*\))*\))?)&&uoF\(a\)/,
    "M7(a.settings,10)&&!f$1&&((window.fear_uses_ghost_pairs&&window.fear_uses_ghost_pairs(window.__remixGame))?window.fear_native_ghost_top_up(a,uoF):uoF(a))"
  );

  fearReplace(
    "conditional Fear poison top-up",
    /b<a\.ka\.length\/2((?:&&!\((?:[^()]|\([^()]*\))*\))?)&&uoF\(a\)/,
    "b<a.ka.length/2$1&&((window.fear_uses_ghost_pairs&&window.fear_uses_ghost_pairs(window.__remixGame))?window.fear_native_ghost_top_up(a,uoF):uoF(a))"
  );

  // Tally empty-count (r7E) only skips Oka. Fear clears Oka on ghosts for atlas
  // draw, which made ghosts block the next tally wave like Bomb's length check.
  const r7EGhostSkip =
    /if\s*\(\s*M7\s*\(\s*b\.settings\s*,\s*10\s*\)\s*\|\|\s*M7\s*\(\s*b\.settings\s*,\s*11\s*\)\s*\)\s*for\s*\(\s*(?:var|let|const)\s+d\s+of\s+b\.ka\s*\)\s*!d\.Bea\s*&&\s*d\.Xg\s*&&\s*c\+\+/;
  const r7EGhostRepl =
    "if(M7(b.settings,10)||M7(b.settings,11))for(var d of b.ka)!(d.Bea||window.fear_is_ghost&&window.fear_is_ghost(d))&&d.Xg&&c++";
  if (
    !fearReplace("r7E ignore Fear ghosts like poison", r7EGhostSkip, r7EGhostRepl)
  ) {
    // Compact fallback (no whitespace flexibility).
    fearReplace(
      "r7E ignore Fear ghosts like poison (compact)",
      /if\(M7\(b\.settings,10\)\|\|M7\(b\.settings,11\)\)for\(var d of b\.ka\)!d\.Bea&&d\.Xg&&c\+\+/,
      r7EGhostRepl
    );
  }

  fearReplace(
    "reset after temp walls",
    /if\(window\.isTempWallsActive&&window\.isTempWallsActive\(\)\|\|window\.TEMP_WALLS_MODE!=null\)\{try\{window\.tempWalls_reset_state\(this\);\}catch\(_tw\)\{\}\}/,
    "if(window.isTempWallsActive&&window.isTempWallsActive()||window.TEMP_WALLS_MODE!=null){try{window.tempWalls_reset_state(this);}catch(_tw){}}if(window.FEAR_MODE!=null){try{window.fear_reset_state();}catch(_fr){}}"
  );

  fearReplace(
    "play start Fear trophy",
    /if\(window\.CurrentModeNum===window\.TEMP_WALLS_MODE\)\{window\.updateTempWallsTrophySRC\(\);window\.tempWalls_reset_state\(\);\}/,
    "if(window.CurrentModeNum===window.TEMP_WALLS_MODE){window.updateTempWallsTrophySRC();window.tempWalls_reset_state();}if(window.CurrentModeNum===window.FEAR_MODE){window.updateFearTrophySRC();window.fear_reset_state();}"
  );

  fearReplace(
    "deathscreen Fear icon",
    /\(a\.settings\.wb===window\.TEMP_WALLS_MODE\)\?window\.TEMP_WALLS_ICON:/,
    "(a.settings.wb===window.TEMP_WALLS_MODE)?window.TEMP_WALLS_ICON:(a.settings.wb===window.FEAR_MODE)?window.FEAR_ICON:"
  );
  fearReplace(
    "blender Fear icon",
    /\(c===window\.TEMP_WALLS_MODE\)\?window\.TEMP_WALLS_ICON:/,
    "(c===window.TEMP_WALLS_MODE)?window.TEMP_WALLS_ICON:(c===window.FEAR_MODE)?window.FEAR_ICON:"
  );

  fearReplace(
    "blender mode push Fear",
    /if\(window\.temp_walls_blending&&window\.TEMP_WALLS_MODE!=null\)b\.push\(window\.TEMP_WALLS_MODE\)/,
    "if(window.temp_walls_blending&&window.TEMP_WALLS_MODE!=null)b.push(window.TEMP_WALLS_MODE);if(window.fear_blending&&window.FEAR_MODE!=null)b.push(window.FEAR_MODE)"
  );

  fearReplace(
    "Ta blender Fear slot",
    /else if\(window\.TEMP_WALLS_MODE!=null&&el\.id==="remix-temp-walls-blend"\)m=window\.TEMP_WALLS_MODE;/,
    'else if(window.TEMP_WALLS_MODE!=null&&el.id==="remix-temp-walls-blend")m=window.TEMP_WALLS_MODE;else if(window.FEAR_MODE!=null&&el.id==="remix-fear-blend")m=window.FEAR_MODE;'
  );

  // New native refills are reconciled before the next movement.
  fearReplace(
    "f4E Fear respawn sync",
    /if\(\(window\.tempWalls_should_spawn&&window\.tempWalls_should_spawn\(\)\)\|\|\(window\.tempWalls_should_check_win&&window\.tempWalls_should_check_win\(\)\)\)\{try\{window\.tempWalls_after_eat\(a,!0\);\}catch\(_tw\)\{\}\}/,
    "if((window.tempWalls_should_spawn&&window.tempWalls_should_spawn())||(window.tempWalls_should_check_win&&window.tempWalls_should_check_win())){try{window.tempWalls_after_eat(a,!0);}catch(_tw){}}if(window.isFearActive&&window.isFearActive()){try{window.fear_after_respawn(a);}catch(_fr){}}"
  );

  return code;
};

////////////////////////////////////////////////////////////////////
// RUNCODEAFTER
////////////////////////////////////////////////////////////////////

window.FearMod.runCodeAfter = function () {
  window.fearInjectFruitType && window.fearInjectFruitType();
  window.fearEnsureTrophy && window.fearEnsureTrophy();
  window.add_fear_blender_toggle && window.add_fear_blender_toggle();
};
