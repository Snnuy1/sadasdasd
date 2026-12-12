/* ==========================================================================
   SYSTEM // QUEST 75KG v2.2 — Core Application Engine
   - Upper-Body Only T7 Selector (choose >= 5 exercises)
   - Overhead Triceps Extension added to T4 & T6
   - Configurable Weekly Rest Days (default T5 & CN, no point penalty)
   - Optional Saturday Rest (-1/3 day XP; -1/2 day XP if >=2 consecutive Saturdays)
   - Backwards compatible with existing localStorage data (system_quest_75kg_v2)
   ========================================================================== */

const STORAGE_KEY = "system_quest_75kg_v2";
const TARGET_DATE_STR = "2027-12-03T23:59:59+07:00";
const START_DATE_STR = "2026-12-11";
const START_WEIGHT = 103.0;
const TARGET_WEIGHT = 75.0;

const RANK_TIERS = [
  { rank: "D", min: 0, monarch: false },
  { rank: "C", min: 300, monarch: false },
  { rank: "B", min: 800, monarch: false },
  { rank: "A", min: 1600, monarch: false },
  { rank: "S", min: 2800, monarch: true },
  { rank: "SS", min: 4500, monarch: true },
  { rank: "SSS", min: 7000, monarch: true }
];

const WEEKDAY_META = [
  { dow: 1, short: "T2" },
  { dow: 2, short: "T3" },
  { dow: 3, short: "T4" },
  { dow: 4, short: "T5" },
  { dow: 5, short: "T6" },
  { dow: 6, short: "T7" },
  { dow: 0, short: "CN" }
];

// Master Exercise Catalog (IDs shared across days so PR & Strength charts stay unified)
const EXERCISE_CATALOG = {
  incline_db_press:     { id: "incline_db_press",     name: "Incline Dumbbell Press",         muscle: "Ngực",      defaultSets: 4, defaultReps: 10 },
  flat_press:           { id: "flat_press",           name: "Flat Press",                     muscle: "Ngực",      defaultSets: 4, defaultReps: 10 },
  pec_deck_fly:         { id: "pec_deck_fly",         name: "Pec Deck Fly",                   muscle: "Ngực",      defaultSets: 3, defaultReps: 12 },
  cable_chest_fly:      { id: "cable_chest_fly",      name: "Cable Chest Fly / Chest Dips",   muscle: "Ngực",      defaultSets: 3, defaultReps: 12 },

  pullovers:            { id: "pullovers",            name: "Pullovers",                      muscle: "Lưng",      defaultSets: 3, defaultReps: 12 },
  lat_pulldown:         { id: "lat_pulldown",         name: "Lat Pulldown",                   muscle: "Lưng",      defaultSets: 4, defaultReps: 10 },
  wide_grip_row:        { id: "wide_grip_row",        name: "Wide Grip Row",                  muscle: "Lưng",      defaultSets: 4, defaultReps: 10 },
  seated_cable_row:     { id: "seated_cable_row",     name: "Seated Cable Row (Close Grip)",  muscle: "Lưng",      defaultSets: 3, defaultReps: 12 },
  shrug:                { id: "shrug",                name: "Shrug",                          muscle: "Lưng",      defaultSets: 4, defaultReps: 12 },

  seated_db_curl:       { id: "seated_db_curl",       name: "Seated Dumbbell Curl",           muscle: "Tay trước", defaultSets: 3, defaultReps: 12 },
  seated_hammer_curl:   { id: "seated_hammer_curl",   name: "Seated Hammer Curl",             muscle: "Tay trước", defaultSets: 3, defaultReps: 12 },
  preacher_curl:        { id: "preacher_curl",        name: "Preacher / EZ-Bar Curl",         muscle: "Tay trước", defaultSets: 3, defaultReps: 12 },

  overhead_triceps_ext: { id: "overhead_triceps_ext", name: "Overhead Triceps Extension",     muscle: "Tay sau",   defaultSets: 3, defaultReps: 12 },
  triceps_pushdown:     { id: "triceps_pushdown",     name: "Cable Triceps Pushdown",         muscle: "Tay sau",   defaultSets: 3, defaultReps: 12 },
  skull_crusher:        { id: "skull_crusher",        name: "Skull Crusher / Triceps Dip",    muscle: "Tay sau",   defaultSets: 3, defaultReps: 10 },

  lateral_raise:        { id: "lateral_raise",        name: "Lateral Raise",                  muscle: "Vai",       defaultSets: 4, defaultReps: 15 },
  single_arm_rev_fly:   { id: "single_arm_rev_fly",   name: "Single Arm Reverse Fly",         muscle: "Vai",       defaultSets: 3, defaultReps: 15 }
};

function exList(ids) {
  return ids.map(id => EXERCISE_CATALOG[id]);
}

const WORKOUT_TEMPLATES = {
  T2: {
    label: "Thứ 2 — Ngực, Tay Trước, Vai Giữa (6 bài)",
    mode: "percent75",
    exercises: exList([
      "incline_db_press",
      "flat_press",
      "pec_deck_fly",
      "seated_db_curl",
      "seated_hammer_curl",
      "lateral_raise"
    ])
  },
  T3: {
    label: "Thứ 3 — Lưng, Cầu Vai, Vai Sau (5 bài)",
    mode: "percent75",
    exercises: exList([
      "pullovers",
      "lat_pulldown",
      "wide_grip_row",
      "shrug",
      "single_arm_rev_fly"
    ])
  },
  T4: {
    label: "Thứ 4 — Ngực, Tay Trước, Vai Giữa + Tay Sau (7 bài)",
    mode: "percent75",
    exercises: exList([
      "incline_db_press",
      "flat_press",
      "pec_deck_fly",
      "seated_db_curl",
      "seated_hammer_curl",
      "lateral_raise",
      "overhead_triceps_ext"
    ])
  },
  T6: {
    label: "Thứ 6 — Lưng, Cầu Vai, Vai Sau + Tay Sau (6 bài)",
    mode: "percent75",
    exercises: exList([
      "pullovers",
      "lat_pulldown",
      "wide_grip_row",
      "shrug",
      "single_arm_rev_fly",
      "overhead_triceps_ext"
    ])
  },
  T7: {
    label: "Thứ 7 — Tự Chọn Thân Trên (Chọn ≥ 5 bài)",
    mode: "min5",
    minRequired: 5,
    exercises: exList([
      "incline_db_press",
      "flat_press",
      "pec_deck_fly",
      "cable_chest_fly",
      "lat_pulldown",
      "wide_grip_row",
      "seated_cable_row",
      "pullovers",
      "seated_db_curl",
      "seated_hammer_curl",
      "preacher_curl",
      "overhead_triceps_ext",
      "triceps_pushdown",
      "skull_crusher",
      "lateral_raise",
      "single_arm_rev_fly"
    ])
  },
  REST: {
    label: "Ngày Nghỉ Tập Cố Định (Không trừ điểm)",
    mode: "rest",
    exercises: []
  }
};

const FOOD_ITEMS = [
  // Nhóm tinh bột (Carb)
  { id: "rice",   name: "Cơm trắng",          category: "Tinh bột", unit: "chén (~150g)", step: 0.5, kcalPerUnit: 195,  proteinPerUnit: 4.0 },
  { id: "bun",    name: "Bún tươi",           category: "Tinh bột", unit: "chén (~150g)", step: 0.5, kcalPerUnit: 165,  proteinPerUnit: 2.6 },
  { id: "hutieu", name: "Hủ tiếu (sợi trụng)", category: "Tinh bột", unit: "phần (~150g)", step: 0.5, kcalPerUnit: 210,  proteinPerUnit: 3.5 },
  { id: "pho",    name: "Bánh phở tươi",      category: "Tinh bột", unit: "phần (~150g)", step: 0.5, kcalPerUnit: 207,  proteinPerUnit: 3.3 },

  // Nhóm đùi gà góc tư bỏ da (mở rộng trong nhóm chicken_group)
  { id: "chicken",            group: "chicken_group", name: "Chiên không dầu (cơ bản)", unit: "g", step: 50, kcalPerUnit: 1.30, proteinPerUnit: 0.20 },
  { id: "chicken_salt_chili", group: "chicken_group", name: "Gà nướng muối ớt",         unit: "g", step: 50, kcalPerUnit: 1.40, proteinPerUnit: 0.20 },
  { id: "chicken_fish_sauce", group: "chicken_group", name: "Gà nướng nước mắm",        unit: "g", step: 50, kcalPerUnit: 1.48, proteinPerUnit: 0.20 },
  { id: "chicken_honey",      group: "chicken_group", name: "Gà nướng mật ong",         unit: "g", step: 50, kcalPerUnit: 1.62, proteinPerUnit: 0.195 },

  // Nhóm thịt bò (mở rộng trong nhóm beef_group)
  { id: "beef",          group: "beef_group", name: "Bò bỏ nồi chiên 0 dầu", unit: "g", step: 50, kcalPerUnit: 1.65, proteinPerUnit: 0.225 },
  { id: "beef_pan_sear", group: "beef_group", name: "Bò áp chảo",            unit: "g", step: 50, kcalPerUnit: 1.85, proteinPerUnit: 0.22 },
  { id: "beef_stir_fry", group: "beef_group", name: "Bò xào",                unit: "g", step: 50, kcalPerUnit: 2.05, proteinPerUnit: 0.21 },

  // Các thực phẩm khác
  { id: "pork",      name: "Cốt lết lọc mỡ chiên KĐ", unit: "g",     step: 50, kcalPerUnit: 1.70, proteinPerUnit: 0.21 },
  { id: "fish",      name: "Cá lóc kho tiêu ít đường", unit: "g",     step: 50, kcalPerUnit: 1.36, proteinPerUnit: 0.192 },
  { id: "veggie",    name: "Súp lơ / Rau xanh luộc",   unit: "g",     step: 50, kcalPerUnit: 0.34, proteinPerUnit: 0.028 },
  { id: "egg",       name: "Trứng gà luộc / ốp la",    unit: "quả",   step: 1,  kcalPerUnit: 72,   proteinPerUnit: 6.3 },
  { id: "banana",    name: "Chuối vừa",                unit: "quả",   step: 1,  kcalPerUnit: 100,  proteinPerUnit: 1.2 },
  { id: "fruit",     name: "Ổi / Táo",                 unit: "g",     step: 50, kcalPerUnit: 0.55, proteinPerUnit: 0.01 },
  { id: "yogurt",    name: "Sữa chua không đường",     unit: "hộp",   step: 1,  kcalPerUnit: 65,   proteinPerUnit: 3.5 },
  { id: "milk",      name: "Sữa tươi không đường",     unit: "bịch",  step: 1,  kcalPerUnit: 110,  proteinPerUnit: 6.5 },
  { id: "oil_spice", name: "Dầu xịt & Gia vị ướp",     unit: "ngày",  step: 1,  kcalPerUnit: 80,   proteinPerUnit: 0 }
];

const FOOD_GROUPS = [
  {
    id: "chicken_group",
    title: "Đùi gà góc tư bỏ da",
    subtitle: "Bấm để mở: Chiên KĐ, Nướng muối ớt, Nước mắm, Mật ong",
    itemIds: ["chicken", "chicken_salt_chili", "chicken_fish_sauce", "chicken_honey"]
  },
  {
    id: "beef_group",
    title: "Thịt bò nạc",
    subtitle: "Bấm để mở: Bò bỏ nồi chiên 0 dầu, Bò áp chảo, Bò xào",
    itemIds: ["beef", "beef_pan_sear", "beef_stir_fry"]
  }
];

function createEmptyFoodsMap() {
  const map = {};
  FOOD_ITEMS.forEach(f => { map[f.id] = 0; });
  return map;
}

const MEAL_PRESETS = {
  day1: { ...createEmptyFoodsMap(), rice: 3.5, chicken: 450, beef: 200, veggie: 550, egg: 2, banana: 1, yogurt: 1, oil_spice: 1 },
  day2: { ...createEmptyFoodsMap(), rice: 3.5, beef: 250, pork: 200, fish: 250, veggie: 450, egg: 1, banana: 1, milk: 1, oil_spice: 1 },
  day3: { ...createEmptyFoodsMap(), rice: 3.0, chicken: 250, pork: 200, fish: 250, veggie: 600, egg: 1, fruit: 200, yogurt: 1, oil_spice: 1 },
  day4: { ...createEmptyFoodsMap(), rice: 3.5, chicken: 250, beef: 200, fish: 250, veggie: 550, egg: 2, banana: 1, oil_spice: 1 }
};

const CHEAT_PRESETS = {
  micay: { name: "Mì cay thập cẩm", kcal: 850, protein: 25 },
  cavien: { name: "Cá viên chiên", kcal: 1000, protein: 18 },
  garan: { name: "Gà rán 2 miếng + khoai", kcal: 1150, protein: 38 },
  bundau: { name: "Bún đậu mắm tôm", kcal: 1200, protein: 35 },
  custom: { name: "Món ngoài tự nhập", kcal: 900, protein: 20 }
};

function createInitialState() {
  return {
    settings: {
      maxKcal: 2300,
      minKcal: 1400,
      targetProtein: 175,
      targetSteps: 6000,
      restDays: [4, 0], // Default: Thursday (4) & Sunday (0)
      geminiApiKey: ""
    },
    xp: 0,
    streak: 0,
    logs: {},
    weights: [
      { id: "init_1", date: getTodayISO(), slot: "T2", kg: START_WEIGHT }
    ],
    lastAutoPenaltyDate: ""
  };
}

let state = loadState();
let activeDate = getTodayISO();
let activeT7Filter = "ALL";
let expandedFoodGroups = { chicken_group: false, beef_group: false };
let weightChartInst = null;
let strengthChartInst = null;
let lastNotified20hDate = "";

function normalizeTemplateKey(tplKey, dateStr) {
  if (WORKOUT_TEMPLATES[tplKey]) return tplKey;
  const dow = new Date(dateStr + "T12:00:00").getDay();
  if (tplKey === "T2_T4") return dow === 3 ? "T4" : "T2";
  if (tplKey === "T3_T6") return dow === 5 ? "T6" : "T3";
  return getDayTemplateByDate(dateStr);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const merged = {
      ...createInitialState(),
      ...parsed,
      settings: { ...createInitialState().settings, ...(parsed.settings || {}) }
    };
    if (!Array.isArray(merged.settings.restDays)) {
      merged.settings.restDays = [4, 0];
    }
    // Migrate legacy template keys smoothly without losing user entries
    Object.keys(merged.logs || {}).forEach(d => {
      const log = merged.logs[d];
      if (log && log.workout) {
        log.workout.template = normalizeTemplateKey(log.workout.template, d);
        if (typeof log.workout.satOptionalRest !== "boolean") {
          log.workout.satOptionalRest = false;
        }
      }
    });
    return merged;
  } catch (e) {
    console.error("Load state error:", e);
    return createInitialState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function shiftDateISO(dateStr, deltaDays) {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + deltaDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getDayTemplateByDate(dateStr) {
  const dow = new Date(dateStr + "T12:00:00").getDay(); // 0=CN, 1=T2..6=T7
  if (state && state.settings && Array.isArray(state.settings.restDays) && state.settings.restDays.includes(dow)) {
    return "REST";
  }
  if (dow === 1) return "T2";
  if (dow === 2) return "T3";
  if (dow === 3) return "T4";
  if (dow === 5) return "T6";
  if (dow === 6) return "T7";
  // If user unticked T5 or CN from restDays, default them to T7 upper-body custom selector
  return "T7";
}

function getVietnameseDow(dateStr) {
  const names = ["Chủ Nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  return names[new Date(dateStr + "T12:00:00").getDay()];
}

function getLastExerciseStats(exerciseId, beforeDate) {
  const dates = Object.keys(state.logs).filter(d => d < beforeDate).sort().reverse();
  for (const d of dates) {
    const log = state.logs[d];
    if (log && log.workout && log.workout.entries && log.workout.entries[exerciseId]) {
      const e = log.workout.entries[exerciseId];
      if (e.weight > 0 || e.sets > 0) return e;
    }
  }
  return null;
}

function getOrCreateLog(dateStr) {
  if (!state.logs[dateStr]) {
    const tplKey = getDayTemplateByDate(dateStr);
    const entries = {};
    WORKOUT_TEMPLATES[tplKey].exercises.forEach(ex => {
      const prev = getLastExerciseStats(ex.id, dateStr);
      entries[ex.id] = {
        done: false,
        weight: prev ? prev.weight : 0,
        sets: prev ? prev.sets : ex.defaultSets,
        reps: prev ? prev.reps : ex.defaultReps
      };
    });
    const foods = {};
    FOOD_ITEMS.forEach(f => { foods[f.id] = 0; });
    state.logs[dateStr] = {
      date: dateStr,
      submitted: false,
      penaltyLate: false,
      xpAwarded: 0,
      workout: {
        template: tplKey,
        recoveryDone: false,
        satOptionalRest: false,
        entries
      },
      nutrition: {
        foods,
        cheatEnabled: false,
        cheatPreset: "micay",
        cheatTiming: "lunch",
        cheatKcal: 850,
        cheatProtein: 25
      },
      steps: 0
    };
  }
  // Ensure normalized template & backfill new v2.2 food IDs
  state.logs[dateStr].workout.template = normalizeTemplateKey(state.logs[dateStr].workout.template, dateStr);
  if (!state.logs[dateStr].nutrition.foods) state.logs[dateStr].nutrition.foods = createEmptyFoodsMap();
  FOOD_ITEMS.forEach(f => {
    if (typeof state.logs[dateStr].nutrition.foods[f.id] !== "number") {
      state.logs[dateStr].nutrition.foods[f.id] = 0;
    }
  });
  return state.logs[dateStr];
}

function showToast(msg, isDanger = false) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = "toast show" + (isDanger ? " danger" : "");
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.className = "toast"; }, 3400);
}

function getRankInfo(xp) {
  const safeXp = Math.max(0, xp);
  let current = RANK_TIERS[0];
  let next = RANK_TIERS[1];
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (safeXp >= RANK_TIERS[i].min) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] || null;
    }
  }
  const pct = next ? Math.min(100, Math.round(((safeXp - current.min) / (next.min - current.min)) * 100)) : 100;
  return { current, next, pct };
}

// Count consecutive weekly Saturday rests (walking backwards by 7 days)
function countConsecutiveSatRests(dateStr, includeCurrentIfEnabled = true) {
  const curLog = state.logs[dateStr];
  const curIsRest = curLog && curLog.workout && curLog.workout.satOptionalRest;
  let count = (includeCurrentIfEnabled && curIsRest) ? 1 : 0;

  let checkDate = shiftDateISO(dateStr, -7);
  for (let i = 0; i < 52; i++) {
    const prevLog = state.logs[checkDate];
    if (!prevLog || !prevLog.workout) break;
    const isPrevSatRest = !!prevLog.workout.satOptionalRest;
    // Also count if previous Saturday was a submitted T7 workout that failed (<5 exercises)
    let missedPrevSatWorkout = false;
    if (prevLog.submitted && prevLog.workout.template === "T7" && !isPrevSatRest) {
      const doneCnt = WORKOUT_TEMPLATES.T7.exercises.filter(ex => prevLog.workout.entries?.[ex.id]?.done).length;
      if (doneCnt < 5) missedPrevSatWorkout = true;
    }
    if (isPrevSatRest || missedPrevSatWorkout) {
      count++;
      checkDate = shiftDateISO(checkDate, -7);
    } else {
      break;
    }
  }
  return count;
}

// ==========================================================================
// EVALUATE DAY LOG (SCORING & RULES ENGINE)
// ==========================================================================
function evaluateDayLog(log) {
  const tplKey = normalizeTemplateKey(log.workout.template, log.date);
  const tpl = WORKOUT_TEMPLATES[tplKey] || WORKOUT_TEMPLATES.REST;

  let q1Pass = false;
  let q1DoneCount = 0;
  let q1Total = tpl.exercises.length;
  let totalVolume = 0;

  const isScheduledRest = tplKey === "REST";
  const isSatOptionalRest = tplKey === "T7" && !!log.workout.satOptionalRest;
  const consecutiveSatRests = tplKey === "T7" ? countConsecutiveSatRests(log.date, true) : 0;

  if (isScheduledRest) {
    // Scheduled weekly rest day: no workout required, no penalty!
    q1Pass = true;
  } else if (isSatOptionalRest) {
    q1Pass = false; // Handled via 1/3 or 1/2 reduction below
  } else {
    tpl.exercises.forEach(ex => {
      const e = log.workout.entries[ex.id] || { done: false, weight: 0, sets: 0, reps: 0 };
      if (e.done) {
        q1DoneCount++;
        totalVolume += (Number(e.weight) || 0) * (Number(e.sets) || 0) * (Number(e.reps) || 0);
      }
    });
    if (tpl.mode === "min5") {
      q1Pass = q1DoneCount >= (tpl.minRequired || 5);
    } else {
      const ratio = q1Total > 0 ? (q1DoneCount / q1Total) : 0;
      q1Pass = ratio >= 0.75;
    }
  }

  // Quest 2 (Nutrition)
  let kcal = 0;
  let protein = 0;
  FOOD_ITEMS.forEach(f => {
    const qty = Number(log.nutrition.foods[f.id]) || 0;
    kcal += qty * f.kcalPerUnit;
    protein += qty * f.proteinPerUnit;
  });
  if (log.nutrition.cheatEnabled) {
    kcal += Number(log.nutrition.cheatKcal) || 0;
    protein += Number(log.nutrition.cheatProtein) || 0;
  }
  kcal = Math.round(kcal);
  protein = Math.round(protein);

  const weeklyCheats = countWeeklyCheats(log.date);
  const cheatGrace = (log.nutrition.cheatEnabled && weeklyCheats <= 2) ? 350 : 0;
  const effectiveMax = state.settings.maxKcal + cheatGrace;
  const q2Pass = kcal >= state.settings.minKcal && kcal <= effectiveMax;

  // Quest 3 (Steps)
  const steps = Number(log.steps) || 0;
  const q3Pass = steps >= state.settings.targetSteps;

  // Scoring Logic
  let passedCount = (q1Pass ? 1 : 0) + (q2Pass ? 1 : 0) + (q3Pass ? 1 : 0);
  let deltaXP = 0;
  let satPenaltyLabel = "";
  const streakBonus = state.streak >= 2 ? 10 : 0;

  if (isScheduledRest) {
    // Scheduled rest day (e.g. T5 & CN): no penalty for skipping gym
    const activePassed = (q2Pass ? 1 : 0) + (q3Pass ? 1 : 0);
    if (activePassed === 2) {
      passedCount = 3;
      deltaXP = 70 + streakBonus;
    } else if (activePassed === 1) {
      passedCount = 2;
      deltaXP = 35;
    } else {
      passedCount = 0;
      deltaXP = 0; // Scheduled rest day -> never negative XP for not training
    }
  } else if (isSatOptionalRest) {
    // Saturday Optional Rest:
    // Base XP from Nutrition + Steps; reduce earned XP by 1/3 (first time) or 1/2 (>=2 consecutive Saturdays)
    const activePassed = (q2Pass ? 1 : 0) + (q3Pass ? 1 : 0);
    let baseXP = 0;
    if (activePassed === 2) baseXP = 70 + streakBonus;
    else if (activePassed === 1) baseXP = 35;
    else baseXP = -40; // Failed nutrition + steps + didn't train

    if (baseXP > 0) {
      if (consecutiveSatRests >= 2) {
        deltaXP = Math.round(baseXP * 0.5);
        satPenaltyLabel = `Trừ 1/2 điểm (Nghỉ ${consecutiveSatRests} T7 liên tiếp)`;
      } else {
        deltaXP = Math.round(baseXP * (2 / 3));
        satPenaltyLabel = `Trừ 1/3 điểm (Nghỉ T7 tùy chọn)`;
      }
    } else {
      deltaXP = baseXP;
      satPenaltyLabel = `Trượt dinh dưỡng & bước chân`;
    }
    passedCount = activePassed;
  } else {
    if (passedCount === 3) deltaXP = 70 + streakBonus;
    else if (passedCount === 2) deltaXP = 35;
    else if (passedCount === 1) deltaXP = 15;
    else deltaXP = -40;
  }

  return {
    tplKey, tpl, isScheduledRest, isSatOptionalRest, consecutiveSatRests, satPenaltyLabel,
    q1Pass, q1DoneCount, q1Total, totalVolume,
    q2Pass, kcal, protein, effectiveMax, weeklyCheats,
    q3Pass, steps, passedCount, deltaXP
  };
}

function getWeekBounds(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  const dow = d.getDay();
  const diffToMon = dow === 0 ? -6 : 1 - dow;
  const mon = new Date(d);
  mon.setDate(d.getDate() + diffToMon);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  return {
    mon: mon.toISOString().slice(0, 10),
    sun: sun.toISOString().slice(0, 10)
  };
}

function countWeeklyCheats(dateStr) {
  const { mon, sun } = getWeekBounds(dateStr);
  let count = 0;
  Object.keys(state.logs).forEach(d => {
    if (d >= mon && d <= sun && state.logs[d].nutrition && state.logs[d].nutrition.cheatEnabled) {
      count++;
    }
  });
  return count;
}

function getLatestWeight() {
  if (!state.weights.length) return START_WEIGHT;
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  return Number(sorted[sorted.length - 1].kg);
}

// ==========================================================================
// HERO, COUNTDOWN & 20:00/21:00 DEADLINE ENGINE
// ==========================================================================
function updateTimers() {
  const now = new Date();
  const target = new Date(TARGET_DATE_STR);
  const diff = Math.max(0, target - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  document.getElementById("cdDays").textContent = days;
  document.getElementById("cdHours").textContent = String(hours).padStart(2, "0");
  document.getElementById("cdMins").textContent = String(mins).padStart(2, "0");
  document.getElementById("cdSecs").textContent = String(secs).padStart(2, "0");

  const curW = getLatestWeight();
  const weeksLeft = Math.max(1, days / 7);
  const pace = Math.max(0, (curW - TARGET_WEIGHT) / weeksLeft);
  document.getElementById("paceNeededText").textContent =
    `Tốc độ cần giữ: ${pace.toFixed(2)} kg/tuần (${(pace * 4.33).toFixed(2)} kg/tháng)`;

  const todayISO = getTodayISO();
  const todayLog = getOrCreateLog(todayISO);
  const banner = document.getElementById("deadlineBanner");
  const badge = document.getElementById("deadlineBadge");
  const desc = document.getElementById("deadlineDesc");
  const clock = document.getElementById("deadlineClock");

  const t20 = new Date(now); t20.setHours(20, 0, 0, 0);
  const t21 = new Date(now); t21.setHours(21, 0, 0, 0);

  if (todayLog.submitted) {
    banner.className = "deadline-banner";
    badge.style.color = "var(--emerald)";
    badge.textContent = "✔ ĐÃ CHỐT SỔ HÔM NAY";
    desc.textContent = "Hệ thống đã ghi nhận dữ liệu ngày hôm nay. Hẹn gặp bạn ngày mai trước 21:00!";
    clock.style.color = "var(--emerald)";
    clock.textContent = "SAFE";
    return;
  }

  if (now < t20) {
    const rem = t20 - now;
    banner.className = "deadline-banner";
    badge.style.color = "var(--cyan)";
    badge.textContent = "⏱ CHỜ NHẮC NHỞ 20:00";
    desc.textContent = "Nhắc 20:00 • Khóa sổ phạt (-50 XP) lúc 21:00 nếu chưa nộp báo cáo.";
    clock.style.color = "#fff";
    clock.textContent = "Còn " + formatMs(rem) + " → 20:00";
  } else if (now >= t20 && now < t21) {
    const rem = t21 - now;
    banner.className = "deadline-banner warning";
    badge.style.color = "#fcd34d";
    badge.textContent = "⚠ CẢNH BÁO 20:00 — SẮP KHÓA SỔ";
    desc.textContent = "Hãy nhập ngay bài tập, thực đơn & bước chân rồi bấm CHỐT SỔ trước 21:00!";
    clock.style.color = "#fcd34d";
    clock.textContent = "KHÓA SỔ SAU " + formatMs(rem);

    if (lastNotified20hDate !== todayISO) {
      lastNotified20hDate = todayISO;
      fireBrowserNotification(
        "[SYSTEM ALERT] Đã 20:00!",
        "Bạn còn dưới 1 tiếng để nhập nhật ký Quest 75KG trước khi bị trừ -50 XP lúc 21:00."
      );
    }
  } else {
    banner.className = "deadline-banner penalty";
    badge.style.color = "#fca5a5";
    badge.textContent = "☠ QUÁ HẠN 21:00 — PENALTY QUEST (-50 XP)";
    desc.textContent = "Đã quá 21:00 không nhập dữ liệu. Hệ thống trừ -50 XP và reset Streak!";
    clock.style.color = "#fca5a5";
    clock.textContent = "LOCKED (-50 XP)";

    if (!todayLog.penaltyLate && state.lastAutoPenaltyDate !== todayISO) {
      todayLog.penaltyLate = true;
      todayLog.xpAwarded = -50;
      state.xp = Math.max(0, state.xp - 50);
      state.streak = 0;
      state.lastAutoPenaltyDate = todayISO;
      saveState();
      renderHero();
      renderHistoryStrip();
      showToast("☠ QUÁ 21:00 KHÔNG NỘP SỔ! Bị phạt -50 XP & Reset Streak.", true);
      fireBrowserNotification("[PENALTY QUEST]", "Bạn đã trễ hạn 21:00. Hệ thống trừ -50 XP.");
    }
  }
}

function formatMs(ms) {
  const s = Math.floor(ms / 1000);
  const h = String(Math.floor(s / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return `${h}:${m}:${sec}`;
}

function fireBrowserNotification(title, body) {
  if ("Notification" in window && Notification.permission === "granted") {
    try { new Notification(title, { body }); } catch (e) {}
  }
}

function renderHero() {
  const curW = getLatestWeight();
  const lost = Math.max(0, START_WEIGHT - curW);
  const totalToLose = START_WEIGHT - TARGET_WEIGHT;
  const pct = Math.min(100, Math.max(0, Math.round((lost / totalToLose) * 100)));

  document.getElementById("currentWeightDisplay").textContent = `${curW.toFixed(1)} kg`;
  document.getElementById("remainingWeightDisplay").textContent = `${Math.max(0, curW - TARGET_WEIGHT).toFixed(1)} kg`;
  document.getElementById("weightPercentBadge").textContent = `${pct}%`;
  document.getElementById("weightProgressBar").style.width = `${pct}%`;

  const r = getRankInfo(state.xp);
  const orb = document.getElementById("rankOrb");
  orb.className = "rank-orb" + (r.current.monarch ? " monarch" : "");
  document.getElementById("rankText").textContent = r.current.rank;
  document.getElementById("xpValue").textContent = state.xp;
  document.getElementById("streakBadge").textContent = `🔥 Streak: ${state.streak} ngày`;
  document.getElementById("xpProgressBar").style.width = `${r.pct}%`;
  document.getElementById("nextRankText").textContent = r.next
    ? `Lên Rank ${r.next.rank}: ${r.next.min} XP`
    : "Đạt đỉnh Shadow Monarch!";
  document.getElementById("activeTargetsSummary").textContent =
    `Mục tiêu: ≤${state.settings.maxKcal} kcal • ≥${state.settings.targetProtein}g đạm • ≥${state.settings.targetSteps.toLocaleString()} bước`;
}

// ==========================================================================
// RENDER TAB 1: DAILY QUESTS
// ==========================================================================
function renderRestDaysPills() {
  const wrap = document.getElementById("restDaysPills");
  wrap.innerHTML = "";
  WEEKDAY_META.forEach(item => {
    const isRest = state.settings.restDays.includes(item.dow);
    const btn = document.createElement("button");
    btn.className = "day-pill" + (isRest ? " is-rest" : "");
    btn.textContent = isRest ? `${item.short} (Nghỉ)` : item.short;
    btn.title = isRest ? `Bấm để đặt ${item.short} thành ngày tập` : `Bấm để chọn ${item.short} làm ngày nghỉ cố định (không trừ điểm)`;
    btn.addEventListener("click", () => {
      if (state.settings.restDays.includes(item.dow)) {
        state.settings.restDays = state.settings.restDays.filter(d => d !== item.dow);
      } else {
        state.settings.restDays.push(item.dow);
      }
      // Sync active date's template if it matches the toggled weekday
      const activeDow = new Date(activeDate + "T12:00:00").getDay();
      if (activeDow === item.dow) {
        const log = getOrCreateLog(activeDate);
        log.workout.template = getDayTemplateByDate(activeDate);
        if (log.workout.template !== "T7") log.workout.satOptionalRest = false;
      }
      saveState();
      renderRestDaysPills();
      renderActiveDay();
      showToast(`🛌 Đã cập nhật lịch nghỉ tập hàng tuần (${item.short}).`);
    });
    wrap.appendChild(btn);
  });
}

function renderActiveDay() {
  const log = getOrCreateLog(activeDate);
  document.getElementById("activeDateInput").value = activeDate;
  document.getElementById("dayOfWeekBadge").textContent = getVietnameseDow(activeDate);

  const subBadge = document.getElementById("submissionStatusBadge");
  if (log.submitted) {
    subBadge.className = "badge badge-emerald";
    subBadge.textContent = `Đã chốt (${log.xpAwarded >= 0 ? "+" : ""}${log.xpAwarded} XP)`;
  } else if (log.penaltyLate) {
    subBadge.className = "badge badge-red";
    subBadge.textContent = "Đã phạt trễ 21h (-50 XP)";
  } else {
    subBadge.className = "badge badge-amber";
    subBadge.textContent = "Chưa chốt sổ";
  }

  renderRestDaysPills();
  renderQuest1(log);
  renderQuest2(log);
  renderQuest3(log);
  updateDaySummaryBadges(log);
  renderHistoryStrip();
}

function renderQuest1(log) {
  const tplKey = normalizeTemplateKey(log.workout.template, log.date);
  log.workout.template = tplKey;

  const select = document.getElementById("workoutTemplateSelect");
  select.value = tplKey;
  const tpl = WORKOUT_TEMPLATES[tplKey];
  const container = document.getElementById("workoutTableContainer");
  const recBox = document.getElementById("recoveryBox");
  const satBox = document.getElementById("satOptionalRestBox");
  const t7FilterBar = document.getElementById("t7FilterBar");
  const thresholdFooter = document.getElementById("q1ThresholdFooter");

  // Rest Day View
  if (tplKey === "REST") {
    container.innerHTML = "";
    satBox.style.display = "none";
    t7FilterBar.style.display = "none";
    recBox.style.display = "block";
    document.getElementById("recoveryCheck").checked = !!log.workout.recoveryDone;
    thresholdFooter.innerHTML = `Trạng thái: <strong class="mono" style="color: var(--emerald);">NGÀY NGHỈ TẬP (Miễn trừ Quest 1)</strong>`;
    return;
  }

  recBox.style.display = "none";

  // Saturday Optional Rest UI
  if (tplKey === "T7") {
    satBox.style.display = "block";
    document.getElementById("satOptionalRestCheck").checked = !!log.workout.satOptionalRest;
    const prevConsec = countConsecutiveSatRests(log.date, false);
    const totalIfRest = prevConsec + (log.workout.satOptionalRest ? 1 : 0);
    const nextPenaltyText = prevConsec >= 1 ? "1/2 điểm ngày (do đã nghỉ T7 tuần trước!)" : "1/3 điểm ngày";
    const satBadge = document.getElementById("satRestStreakBadge");
    if (log.workout.satOptionalRest) {
      satBox.className = "sat-rest-box" + (totalIfRest >= 2 ? " active-half" : "");
      satBadge.className = "badge " + (totalIfRest >= 2 ? "badge-red" : "badge-amber");
      satBadge.textContent = totalIfRest >= 2
        ? `Nghỉ ${totalIfRest} T7 liên tiếp → Trừ 1/2 điểm`
        : `Nghỉ T7 lẻ (tuần 1) → Trừ 1/3 điểm`;
    } else {
      satBox.className = "sat-rest-box";
      satBadge.className = "badge badge-cyan";
      satBadge.textContent = prevConsec >= 1
        ? `Tuần trước đã nghỉ T7 (Nghỉ tiếp sẽ trừ 1/2 điểm)`
        : `Nghỉ T7 liên tiếp: 0 tuần`;
    }
    document.getElementById("satOptionalRestDesc").textContent =
      ` — Nếu nghỉ hôm nay sẽ trừ ${nextPenaltyText}.`;
  } else {
    satBox.style.display = "none";
  }

  // If Saturday Optional Rest is checked, hide exercise table cleanly
  if (tplKey === "T7" && log.workout.satOptionalRest) {
    t7FilterBar.style.display = "none";
    container.innerHTML = `
      <div style="padding: 14px; border-radius: 7px; background: rgba(15, 23, 42, 0.7); border: 1px solid rgba(245,158,11,0.35); color: #fde68a; font-size: 13px;">
        Đã kích hoạt chế độ <strong>Nghỉ tập Thứ 7 tùy chọn</strong>. Bạn vẫn cần hoàn thành Quest 2 (Dinh dưỡng) và Quest 3 (Bước chân) để giữ điểm hôm nay. Bỏ tick phía trên nếu đổi ý muốn vào tập!
      </div>
    `;
    thresholdFooter.innerHTML = `Chế độ T7: <strong class="mono" style="color: #fcd34d;">NGHỈ TÙY CHỌN</strong>`;
    return;
  }

  // Show filter bar only on T7
  if (tplKey === "T7") {
    t7FilterBar.style.display = "flex";
    t7FilterBar.querySelectorAll(".filter-chip").forEach(chip => {
      chip.classList.toggle("active", chip.dataset.muscle === activeT7Filter);
    });
    thresholdFooter.innerHTML = `Ngưỡng hoàn thành T7: <strong class="mono" style="color: #fff;">Chọn & hoàn thành ≥ 5 bài thân trên</strong>`;
  } else {
    t7FilterBar.style.display = "none";
    const reqCount = Math.ceil(tpl.exercises.length * 0.75);
    thresholdFooter.innerHTML = `Ngưỡng chấp nhận Quest 1: <strong class="mono" style="color: #fff;">≥ 75% (${reqCount}/${tpl.exercises.length} bài)</strong>`;
  }

  const exercisesToRender = (tplKey === "T7" && activeT7Filter !== "ALL")
    ? tpl.exercises.filter(ex => ex.muscle === activeT7Filter)
    : tpl.exercises;

  let html = `
    <table>
      <thead>
        <tr>
          <th style="width:46px;">Chọn</th>
          <th>Tên Bài Tập</th>
          <th style="width:100px;">Tạ (kg)</th>
          <th style="width:85px;">Sets</th>
          <th style="width:85px;">Reps</th>
          <th style="width:110px;">Volume</th>
        </tr>
      </thead>
      <tbody>
  `;

  exercisesToRender.forEach(ex => {
    if (!log.workout.entries[ex.id]) {
      const prev = getLastExerciseStats(ex.id, log.date);
      log.workout.entries[ex.id] = {
        done: false,
        weight: prev ? prev.weight : 0,
        sets: prev ? prev.sets : ex.defaultSets,
        reps: prev ? prev.reps : ex.defaultReps
      };
    }
    const e = log.workout.entries[ex.id];
    const vol = (Number(e.weight) || 0) * (Number(e.sets) || 0) * (Number(e.reps) || 0);
    html += `
      <tr class="${e.done ? "done-row" : ""}">
        <td><input type="checkbox" class="check-lg q1-check" data-ex="${ex.id}" ${e.done ? "checked" : ""} /></td>
        <td>
          <strong>${ex.name}</strong>
          <span class="muscle-tag">${ex.muscle}</span>
        </td>
        <td><input type="number" step="0.5" min="0" class="num-input q1-input" data-ex="${ex.id}" data-field="weight" value="${e.weight}" /></td>
        <td><input type="number" step="1" min="0" class="num-input q1-input" data-ex="${ex.id}" data-field="sets" value="${e.sets}" /></td>
        <td><input type="number" step="1" min="0" class="num-input q1-input" data-ex="${ex.id}" data-field="reps" value="${e.reps}" /></td>
        <td class="mono" style="color: var(--cyan);">${vol.toLocaleString()} kg</td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  container.innerHTML = html;

  container.querySelectorAll(".q1-check").forEach(cb => {
    cb.addEventListener("change", () => {
      log.workout.entries[cb.dataset.ex].done = cb.checked;
      saveState();
      renderQuest1(log);
      updateDaySummaryBadges(log);
    });
  });

  container.querySelectorAll(".q1-input").forEach(inp => {
    inp.addEventListener("input", () => {
      log.workout.entries[inp.dataset.ex][inp.dataset.field] = parseFloat(inp.value) || 0;
      saveState();
      updateDaySummaryBadges(log);
      const tr = inp.closest("tr");
      const e = log.workout.entries[inp.dataset.ex];
      const vol = (Number(e.weight) || 0) * (Number(e.sets) || 0) * (Number(e.reps) || 0);
      tr.lastElementChild.textContent = `${vol.toLocaleString()} kg`;
    });
  });
}

function getFoodGroupSummary(log, group) {
  let totalQty = 0;
  let totalKcal = 0;
  let totalProt = 0;
  const activeLabels = [];
  group.itemIds.forEach(id => {
    const item = FOOD_ITEMS.find(f => f.id === id);
    const qty = Number(log.nutrition.foods[id]) || 0;
    if (qty > 0 && item) {
      totalQty += qty;
      totalKcal += qty * item.kcalPerUnit;
      totalProt += qty * item.proteinPerUnit;
      activeLabels.push(`${item.name}: ${qty}${item.unit}`);
    }
  });
  return {
    totalQty: Math.round(totalQty),
    totalKcal: Math.round(totalKcal),
    totalProt: Math.round(totalProt),
    activeLabels
  };
}

function updateGroupHeaderUI(groupEl, log, groupId) {
  const group = FOOD_GROUPS.find(g => g.id === groupId);
  if (!group || !groupEl) return;
  const sum = getFoodGroupSummary(log, group);
  groupEl.classList.toggle("active-food", sum.totalQty > 0);
  const metaEl = groupEl.querySelector(".group-summary-meta");
  if (metaEl) {
    metaEl.textContent = sum.totalQty > 0
      ? `${sum.totalQty}g • ${sum.totalKcal} kcal • ${sum.totalProt}g đạm`
      : "0g • 0 kcal • 0g đạm";
  }
  const subEl = groupEl.querySelector(".group-active-hint");
  if (subEl) {
    subEl.textContent = sum.activeLabels.length
      ? sum.activeLabels.join(" | ")
      : group.subtitle;
  }
}

function renderQuest2(log) {
  const grid = document.getElementById("foodGrid");
  grid.innerHTML = "";

  const renderedGroups = new Set();

  FOOD_ITEMS.forEach(item => {
    // Render expandable group card once at the position of its first member
    if (item.group) {
      if (renderedGroups.has(item.group)) return;
      renderedGroups.add(item.group);

      const group = FOOD_GROUPS.find(g => g.id === item.group);
      const sum = getFoodGroupSummary(log, group);
      const isExpanded = !!expandedFoodGroups[group.id];

      const groupCard = document.createElement("div");
      groupCard.className = "food-group-card" + (sum.totalQty > 0 ? " active-food" : "") + (isExpanded ? " expanded" : "");
      groupCard.dataset.groupId = group.id;

      const subItemsHtml = group.itemIds.map(subId => {
        const sub = FOOD_ITEMS.find(f => f.id === subId);
        const qty = Number(log.nutrition.foods[sub.id]) || 0;
        const k = Math.round(qty * sub.kcalPerUnit);
        const p = Math.round(qty * sub.proteinPerUnit);
        return `
          <div class="food-sub-item ${qty > 0 ? "active-food" : ""}" data-sub-card="${sub.id}">
            <div class="food-top">
              <span class="food-name">${sub.name}</span>
              <span class="food-meta">${k} kcal • ${p}g đạm</span>
            </div>
            <div class="food-controls">
              <span class="small muted">${Math.round(sub.kcalPerUnit * 100)} kcal/100g</span>
              <div class="flex-row" style="gap:4px;">
                <button class="btn btn-sm food-minus" data-id="${sub.id}">-</button>
                <input type="number" class="num-input food-qty" data-id="${sub.id}" step="${sub.step}" min="0" value="${qty}" />
                <button class="btn btn-sm food-plus" data-id="${sub.id}">+</button>
              </div>
            </div>
          </div>
        `;
      }).join("");

      groupCard.innerHTML = `
        <div class="food-group-header" data-toggle-group="${group.id}">
          <div class="food-group-title">
            <div>
              <span class="food-name" style="font-size: 14px;">${group.title}</span>
              <span class="food-cat-tag">Chọn cách chế biến (${group.itemIds.length})</span>
            </div>
            <span class="small muted group-active-hint">${sum.activeLabels.length ? sum.activeLabels.join(" | ") : group.subtitle}</span>
          </div>
          <div class="flex-row" style="gap: 10px; flex-shrink: 0;">
            <span class="food-meta group-summary-meta" style="color: var(--cyan); font-weight: 700;">
              ${sum.totalQty > 0 ? `${sum.totalQty}g • ${sum.totalKcal} kcal • ${sum.totalProt}g đạm` : "0g • 0 kcal • 0g đạm"}
            </span>
            <span class="food-group-chevron">▼</span>
          </div>
        </div>
        <div class="food-group-body">${subItemsHtml}</div>
      `;

      grid.appendChild(groupCard);
      return;
    }

    // Standard single food card
    const qty = Number(log.nutrition.foods[item.id]) || 0;
    const itemKcal = Math.round(qty * item.kcalPerUnit);
    const itemProt = Math.round(qty * item.proteinPerUnit);
    const card = document.createElement("div");
    card.className = "food-card" + (qty > 0 ? " active-food" : "");
    const catTag = item.category === "Tinh bột" ? `<span class="food-cat-tag carb">Tinh bột</span>` : "";
    card.innerHTML = `
      <div class="food-top">
        <span class="food-name">${item.name}${catTag}</span>
        <span class="food-meta">${itemKcal} kcal • ${itemProt}g đạm</span>
      </div>
      <div class="food-controls">
        <span class="small muted">Đơn vị: ${item.unit}</span>
        <div class="flex-row" style="gap:4px;">
          <button class="btn btn-sm food-minus" data-id="${item.id}">-</button>
          <input type="number" class="num-input food-qty" data-id="${item.id}" step="${item.step}" min="0" value="${qty}" />
          <button class="btn btn-sm food-plus" data-id="${item.id}">+</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

  // Toggle expandable food groups
  grid.querySelectorAll("[data-toggle-group]").forEach(hdr => {
    hdr.addEventListener("click", () => {
      const gid = hdr.dataset.toggleGroup;
      expandedFoodGroups[gid] = !expandedFoodGroups[gid];
      const card = hdr.closest(".food-group-card");
      card.classList.toggle("expanded", expandedFoodGroups[gid]);
    });
  });

  // Quantity direct input
  grid.querySelectorAll(".food-qty").forEach(inp => {
    inp.addEventListener("input", () => {
      const id = inp.dataset.id;
      const item = FOOD_ITEMS.find(f => f.id === id);
      log.nutrition.foods[id] = Math.max(0, parseFloat(inp.value) || 0);
      saveState();
      const targetCard = inp.closest(".food-sub-item") || inp.closest(".food-card");
      updateFoodCardMeta(targetCard, id, log.nutrition.foods[id]);
      if (item && item.group) {
        updateGroupHeaderUI(inp.closest(".food-group-card"), log, item.group);
      }
      updateDaySummaryBadges(log);
    });
  });

  // Plus button
  grid.querySelectorAll(".food-plus").forEach(btn => {
    btn.addEventListener("click", () => {
      const item = FOOD_ITEMS.find(f => f.id === btn.dataset.id);
      log.nutrition.foods[item.id] = Number(((Number(log.nutrition.foods[item.id]) || 0) + item.step).toFixed(2));
      saveState();
      renderQuest2(log);
      updateDaySummaryBadges(log);
    });
  });

  // Minus button
  grid.querySelectorAll(".food-minus").forEach(btn => {
    btn.addEventListener("click", () => {
      const item = FOOD_ITEMS.find(f => f.id === btn.dataset.id);
      log.nutrition.foods[item.id] = Math.max(0, Number(((Number(log.nutrition.foods[item.id]) || 0) - item.step).toFixed(2)));
      saveState();
      renderQuest2(log);
      updateDaySummaryBadges(log);
    });
  });

  const cheatBox = document.getElementById("cheatMealSection");
  cheatBox.style.display = log.nutrition.cheatEnabled ? "block" : "none";
  document.getElementById("cheatEnabledCheck").checked = !!log.nutrition.cheatEnabled;
  document.getElementById("cheatPresetSelect").value = log.nutrition.cheatPreset || "micay";
  document.getElementById("cheatTimingSelect").value = log.nutrition.cheatTiming || "lunch";
  document.getElementById("cheatKcalInput").value = log.nutrition.cheatKcal || 850;
  document.getElementById("cheatProteinInput").value = log.nutrition.cheatProtein || 25;
}

function updateFoodCardMeta(card, foodId, qty) {
  const item = FOOD_ITEMS.find(f => f.id === foodId);
  if (!card || !item) return;
  card.classList.toggle("active-food", qty > 0);
  card.querySelector(".food-meta").textContent =
    `${Math.round(qty * item.kcalPerUnit)} kcal • ${Math.round(qty * item.proteinPerUnit)}g đạm`;
}

function renderQuest3(log) {
  document.getElementById("stepsInput").value = log.steps || 0;
}

function updateDaySummaryBadges(log) {
  const ev = evaluateDayLog(log);

  // Q1 badge
  const q1Badge = document.getElementById("q1StatusBadge");
  if (ev.isScheduledRest) {
    q1Badge.className = "badge badge-emerald";
    q1Badge.textContent = "✔ Ngày nghỉ cố định (Miễn trừ)";
  } else if (ev.isSatOptionalRest) {
    q1Badge.className = "badge " + (ev.consecutiveSatRests >= 2 ? "badge-red" : "badge-amber");
    q1Badge.textContent = ev.consecutiveSatRests >= 2
      ? `Nghỉ T7 liên tiếp (${ev.consecutiveSatRests}) • -1/2 điểm`
      : "Nghỉ T7 tùy chọn • -1/3 điểm";
  } else if (ev.tpl.mode === "min5") {
    q1Badge.className = "badge " + (ev.q1Pass ? "badge-emerald" : "badge-amber");
    q1Badge.textContent = `${ev.q1DoneCount}/5 bài thân trên ${ev.q1Pass ? "✔ ĐẠT" : "• Cần ≥5 bài"}`;
  } else {
    const pct = ev.q1Total ? Math.round((ev.q1DoneCount / ev.q1Total) * 100) : 0;
    q1Badge.className = "badge " + (ev.q1Pass ? "badge-emerald" : "badge-amber");
    q1Badge.textContent = `${ev.q1DoneCount}/${ev.q1Total} bài (${pct}%) ${ev.q1Pass ? "✔ ĐẠT" : "• Cần ≥75%"}`;
  }
  document.getElementById("workoutTotalVolume").textContent = `${ev.totalVolume.toLocaleString()} kg`;

  // Q2 macros & badge
  document.getElementById("totalKcalVal").textContent = `${ev.kcal.toLocaleString()} kcal`;
  document.getElementById("totalKcalVal").style.color = ev.kcal > ev.effectiveMax ? "var(--red)" : "var(--cyan)";
  document.getElementById("kcalTargetHint").textContent = `Trần hôm nay: ≤ ${ev.effectiveMax.toLocaleString()} kcal`;

  document.getElementById("totalProteinVal").textContent = `${ev.protein} g`;
  document.getElementById("totalProteinVal").style.color = ev.protein >= state.settings.targetProtein ? "var(--emerald)" : "var(--amber)";
  document.getElementById("proteinTargetHint").textContent = `Mục tiêu: ≥ ${state.settings.targetProtein} g`;

  const remKcal = ev.effectiveMax - ev.kcal;
  const remEl = document.getElementById("remainingKcalVal");
  remEl.textContent = `${remKcal.toLocaleString()} kcal`;
  remEl.style.color = remKcal < 0 ? "var(--red)" : "#fff";

  document.getElementById("weeklyCheatVal").textContent = `${ev.weeklyCheats} / 2`;
  document.getElementById("weeklyCheatVal").style.color = ev.weeklyCheats > 2 ? "var(--red)" : "var(--amber)";

  const q2Badge = document.getElementById("q2StatusBadge");
  if (ev.q2Pass) {
    q2Badge.className = "badge badge-emerald";
    q2Badge.textContent = "✔ ĐẠT CALO";
  } else if (ev.kcal > ev.effectiveMax) {
    q2Badge.className = "badge badge-red";
    q2Badge.textContent = `Lố +${ev.kcal - ev.effectiveMax} kcal`;
  } else {
    q2Badge.className = "badge badge-amber";
    q2Badge.textContent = "Cần nhập đủ bữa (≥1400 kcal)";
  }

  // Q3 badge & progress
  const q3Badge = document.getElementById("q3StatusBadge");
  q3Badge.className = "badge " + (ev.q3Pass ? "badge-emerald" : "badge-amber");
  q3Badge.textContent = `${ev.steps.toLocaleString()} / ${state.settings.targetSteps.toLocaleString()} bước ${ev.q3Pass ? "✔" : ""}`;
  const stepPct = Math.min(100, Math.round((ev.steps / state.settings.targetSteps) * 100));
  document.getElementById("stepsProgressBar").style.width = `${stepPct}%`;
  const curW = getLatestWeight();
  const estBurn = Math.round(ev.steps * 0.00055 * curW);
  document.getElementById("stepsKcalBurned").textContent = `Ước tính đốt thêm: ~${estBurn} kcal`;

  // Preview XP
  const preview = document.getElementById("todayPreviewXP");
  if (ev.isSatOptionalRest) {
    preview.textContent = `${ev.satPenaltyLabel} → ${ev.deltaXP >= 0 ? "+" : ""}${ev.deltaXP} XP`;
    preview.style.color = ev.deltaXP < 0 ? "var(--red)" : "#fcd34d";
  } else if (ev.isScheduledRest) {
    preview.textContent = `Ngày nghỉ tập (Q2+Q3) → ${ev.deltaXP >= 0 ? "+" : ""}${ev.deltaXP} XP`;
    preview.style.color = "var(--emerald)";
  } else {
    preview.textContent = `Hoàn thành ${ev.passedCount}/3 Quest → ${ev.deltaXP >= 0 ? "+" : ""}${ev.deltaXP} XP`;
    preview.style.color = ev.deltaXP < 0 ? "var(--red)" : "var(--cyan)";
  }
}

function submitActiveDay() {
  const log = getOrCreateLog(activeDate);
  const ev = evaluateDayLog(log);

  if (log.submitted) {
    state.xp = Math.max(0, state.xp - (log.xpAwarded || 0));
  }

  if (log.penaltyLate) {
    log.submitted = true;
    saveState();
    renderHero();
    renderActiveDay();
    showToast("Đã lưu dữ liệu bù, nhưng phạt trễ 21:00 (-50 XP) vẫn giữ nguyên.", true);
    return;
  }

  log.submitted = true;
  log.xpAwarded = ev.deltaXP;
  state.xp = Math.max(0, state.xp + ev.deltaXP);

  if (ev.isSatOptionalRest) {
    state.streak = recalculateStreak();
    showToast(`🛌 Chốt sổ Nghỉ T7 (${ev.satPenaltyLabel}): ${ev.deltaXP >= 0 ? "+" : ""}${ev.deltaXP} XP`, ev.deltaXP < 0);
  } else if (ev.isScheduledRest) {
    state.streak = recalculateStreak();
    showToast(`🛌 Chốt sổ Ngày Nghỉ Tập (không trừ điểm): +${ev.deltaXP} XP`);
  } else if (ev.passedCount === 3) {
    state.streak = recalculateStreak();
    showToast(`⚔ HOÀN THÀNH 3/3 QUEST! +${ev.deltaXP} XP • Streak ${state.streak} ngày!`);
  } else if (ev.passedCount > 0) {
    state.streak = recalculateStreak();
    showToast(`✔ Đã chốt sổ (${ev.passedCount}/3 Quest): +${ev.deltaXP} XP`);
  } else {
    state.streak = 0;
    showToast(`☠ PENALTY QUEST (0/3 mục tiêu)! Bị trừ -40 XP & mất Streak.`, true);
  }

  saveState();
  renderHero();
  renderActiveDay();
  updateTimers();
}

function recalculateStreak() {
  const dates = Object.keys(state.logs).sort().reverse();
  let streak = 0;
  for (const d of dates) {
    const l = state.logs[d];
    if (!l.submitted || l.penaltyLate) break;
    const ev = evaluateDayLog(l);
    if (ev.deltaXP > 0 && (ev.passedCount >= 2 || ev.isScheduledRest)) streak++;
    else break;
  }
  return streak;
}

function renderHistoryStrip() {
  const strip = document.getElementById("historyStrip");
  strip.innerHTML = "";
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const log = state.logs[iso];
    let cls = "hist-cell";
    let icon = "—";
    if (log && log.penaltyLate) { cls += " s-pen"; icon = "☠"; }
    else if (log && log.submitted) {
      const ev = evaluateDayLog(log);
      if (ev.isSatOptionalRest) {
        cls += ev.consecutiveSatRests >= 2 ? " s-pen" : " s-warn";
        icon = ev.consecutiveSatRests >= 2 ? "-1/2" : "-1/3";
      } else if (ev.isScheduledRest) {
        cls += ev.deltaXP >= 70 ? " s-full" : " s-mid";
        icon = "🛌";
      } else if (ev.passedCount === 3) { cls += " s-full"; icon = "★"; }
      else if (ev.passedCount >= 1) { cls += " s-mid"; icon = `${ev.passedCount}/3`; }
      else { cls += " s-pen"; icon = "0/3"; }
    }
    const cell = document.createElement("div");
    cell.className = cls;
    if (iso === activeDate) cell.style.outline = "2px solid var(--cyan)";
    cell.innerHTML = `<div class="mono muted">${iso.slice(5)}</div><div style="font-weight:700; margin-top:2px;">${icon}</div>`;
    cell.addEventListener("click", () => {
      activeDate = iso;
      renderActiveDay();
    });
    strip.appendChild(cell);
  }
}

// ==========================================================================
// TAB 2: WEIGHT (T2/T7) & STRENGTH CHARTS
// ==========================================================================
function renderStatsTab() {
  renderWeightTable();
  renderWeightChart();
  renderStrengthSection();
}

function getISOWeekKey(dateStr) {
  return getWeekBounds(dateStr).mon;
}

function renderWeightTable() {
  const tbody = document.getElementById("weightTableBody");
  const sorted = [...state.weights].sort((a, b) => b.date.localeCompare(a.date));

  const weekGroups = {};
  sorted.forEach(w => {
    const wk = getISOWeekKey(w.date);
    if (!weekGroups[wk]) weekGroups[wk] = [];
    weekGroups[wk].push(Number(w.kg));
  });

  tbody.innerHTML = "";
  sorted.forEach(w => {
    const wk = getISOWeekKey(w.date);
    const arr = weekGroups[wk];
    const avg = (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="mono small muted">${wk.slice(5)}</td>
      <td class="mono">${w.date}</td>
      <td><span class="badge badge-cyan">${w.slot}</span></td>
      <td class="mono"><strong>${Number(w.kg).toFixed(1)} kg</strong></td>
      <td class="mono" style="color: var(--emerald);">${avg} kg</td>
      <td><button class="btn btn-sm btn-danger del-weight" data-id="${w.id}">✕</button></td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll(".del-weight").forEach(btn => {
    btn.addEventListener("click", () => {
      if (state.weights.length <= 1) {
        showToast("Cần giữ ít nhất 1 mốc cân nặng.", true);
        return;
      }
      state.weights = state.weights.filter(w => w.id !== btn.dataset.id);
      saveState();
      renderHero();
      renderStatsTab();
    });
  });
}

function renderWeightChart() {
  const ctx = document.getElementById("weightChart");
  if (!ctx || typeof Chart === "undefined") return;
  if (weightChartInst) weightChartInst.destroy();

  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const labels = sorted.map(w => w.date.slice(5));
  const actualData = sorted.map(w => Number(w.kg));

  const startMs = new Date(START_DATE_STR + "T00:00:00").getTime();
  const endMs = new Date(TARGET_DATE_STR).getTime();
  const idealData = sorted.map(w => {
    const t = new Date(w.date + "T00:00:00").getTime();
    const frac = Math.min(1, Math.max(0, (t - startMs) / (endMs - startMs)));
    return Number((START_WEIGHT - frac * (START_WEIGHT - TARGET_WEIGHT)).toFixed(1));
  });

  weightChartInst = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Cân nặng thực tế (kg)",
          data: actualData,
          borderColor: "#38bdf8",
          backgroundColor: "rgba(56, 189, 248, 0.16)",
          borderWidth: 2.5,
          tension: 0.3,
          fill: true,
          pointRadius: 4
        },
        {
          label: "Lộ trình lý thuyết (103→75kg)",
          data: idealData,
          borderColor: "#a855f7",
          borderDash: [6, 5],
          borderWidth: 2,
          tension: 0.1,
          pointRadius: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#cbd5e1", font: { family: "Chakra Petch" } } } },
      scales: {
        x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(56,189,248,0.08)" } },
        y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(56,189,248,0.08)" } }
      }
    }
  });
}

function getAllExercisesFlat() {
  return Object.values(EXERCISE_CATALOG);
}

function renderStrengthSection() {
  const allEx = getAllExercisesFlat();
  const sel = document.getElementById("strengthExerciseSelect");
  const prevVal = sel.value;
  sel.innerHTML = allEx.map(ex => `<option value="${ex.id}">${ex.name} (${ex.muscle})</option>`).join("");
  if (prevVal && allEx.some(e => e.id === prevVal)) sel.value = prevVal;

  const tbody = document.getElementById("prTableBody");
  tbody.innerHTML = "";
  const dates = Object.keys(state.logs).sort();

  allEx.forEach(ex => {
    let maxW = 0, maxVol = 0, lastStr = "Chưa tập";
    dates.forEach(d => {
      const e = state.logs[d]?.workout?.entries?.[ex.id];
      if (e && e.done) {
        const w = Number(e.weight) || 0;
        const vol = w * (Number(e.sets) || 0) * (Number(e.reps) || 0);
        if (w > maxW) maxW = w;
        if (vol > maxVol) maxVol = vol;
        lastStr = `${w}kg × ${e.sets}×${e.reps} (${d.slice(5)})`;
      }
    });
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${ex.name}</strong> <span class="muscle-tag">${ex.muscle}</span></td>
      <td class="mono" style="color: var(--cyan);">${maxW > 0 ? maxW + " kg" : "—"}</td>
      <td class="mono" style="color: var(--emerald);">${maxVol > 0 ? maxVol.toLocaleString() + " kg" : "—"}</td>
      <td class="mono small muted">${lastStr}</td>
    `;
    tbody.appendChild(tr);
  });

  renderStrengthChart(sel.value);
}

function renderStrengthChart(exId) {
  const ctx = document.getElementById("strengthChart");
  if (!ctx || typeof Chart === "undefined") return;
  if (strengthChartInst) strengthChartInst.destroy();

  const dates = Object.keys(state.logs).sort();
  const labels = [];
  const weights = [];
  const volumes = [];

  dates.forEach(d => {
    const e = state.logs[d]?.workout?.entries?.[exId];
    if (e && e.done) {
      labels.push(d.slice(5));
      weights.push(Number(e.weight) || 0);
      volumes.push((Number(e.weight) || 0) * (Number(e.sets) || 0) * (Number(e.reps) || 0));
    }
  });

  strengthChartInst = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels.length ? labels : ["Chưa có dữ liệu"],
      datasets: [
        {
          type: "line",
          label: "Mức tạ (kg)",
          data: weights.length ? weights : [0],
          borderColor: "#38bdf8",
          borderWidth: 2.5,
          yAxisID: "y",
          tension: 0.25
        },
        {
          type: "bar",
          label: "Volume (kg)",
          data: volumes.length ? volumes : [0],
          backgroundColor: "rgba(168, 85, 247, 0.32)",
          borderColor: "#a855f7",
          borderWidth: 1,
          yAxisID: "y1"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#cbd5e1" } } },
      scales: {
        x: { ticks: { color: "#94a3b8" } },
        y: { position: "left", ticks: { color: "#38bdf8" }, grid: { color: "rgba(56,189,248,0.08)" } },
        y1: { position: "right", ticks: { color: "#d8b4fe" }, grid: { drawOnChartArea: false } }
      }
    }
  });
}

// ==========================================================================
// TAB 3: AUTO-OPTIMIZER (WEEKLY / MONTHLY) & AI COACH
// ==========================================================================
function gatherAnalytics(daysWindow) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysWindow);
  const cutISO = cutoff.toISOString().slice(0, 10);

  const logs = Object.values(state.logs).filter(l => l.date >= cutISO && l.submitted);
  const count = logs.length;
  let totalKcal = 0, totalProt = 0, totalSteps = 0, workoutPass = 0, cheats = 0;
  logs.forEach(l => {
    const ev = evaluateDayLog(l);
    totalKcal += ev.kcal;
    totalProt += ev.protein;
    totalSteps += ev.steps;
    if (ev.q1Pass) workoutPass++;
    if (l.nutrition.cheatEnabled) cheats++;
  });

  const weights = [...state.weights].filter(w => w.date >= cutISO).sort((a, b) => a.date.localeCompare(b.date));
  const weightDelta = weights.length >= 2 ? Number((weights[weights.length - 1].kg - weights[0].kg).toFixed(2)) : null;

  return {
    daysWindow,
    loggedDays: count,
    avgKcal: count ? Math.round(totalKcal / count) : 0,
    avgProt: count ? Math.round(totalProt / count) : 0,
    avgSteps: count ? Math.round(totalSteps / count) : 0,
    workoutRate: count ? Math.round((workoutPass / count) * 100) : 0,
    cheats,
    latestWeight: getLatestWeight(),
    weightDelta
  };
}

function runAutoOptimizer(daysWindow) {
  const a = gatherAnalytics(daysWindow);
  const periodLabel = daysWindow === 7 ? "7 NGÀY QUA (TUẦN)" : "30 NGÀY QUA (THÁNG)";

  const curW = a.latestWeight;
  let recKcal = curW >= 90 ? 2250 : curW >= 81 ? 2050 : 1900;
  let recSteps = 6500;
  let recProt = Math.max(165, Math.round(curW * 1.75));
  if (recProt > 185) recProt = 185;

  const reasons = [];

  if (a.weightDelta !== null) {
    const expectedDrop = daysWindow === 7 ? -0.55 : -2.2;
    if (a.weightDelta > expectedDrop + 0.35) {
      if (a.avgSteps < 6000) {
        recSteps = 7500;
        reasons.push(`Số bước trung bình (${a.avgSteps.toLocaleString()}) còn thấp -> nâng mục tiêu bước lên 7.500 bước/ngày trước khi cắt sâu đồ ăn.`);
      } else {
        recKcal = Math.max(1750, recKcal - 150);
        reasons.push(`Tốc độ giảm cân (${a.weightDelta} kg) chậm hơn mốc mục tiêu -> đề xuất hạ trần calo xuống ${recKcal} kcal/ngày.`);
      }
    } else if (a.weightDelta < expectedDrop * 1.7) {
      recKcal = Math.min(2350, recKcal + 100);
      reasons.push(`Bạn đang giảm rất nhanh (${a.weightDelta} kg) -> tăng nhẹ trần calo lên ${recKcal} kcal để bảo toàn cơ bắp và sức đẩy tạ.`);
    } else {
      reasons.push(`Tốc độ giảm cân (${a.weightDelta} kg) bám sát quỹ đạo 75kg cuối năm 2027!`);
    }
  } else {
    reasons.push(`Chưa đủ 2 mốc cân nặng trong ${daysWindow} ngày qua. Hãy nhập đều sáng Thứ 2 & Thứ 7 để AI tính chính xác tốc độ giảm mỡ.`);
  }

  if (a.loggedDays > 0 && a.avgProt < state.settings.targetProtein - 15) {
    reasons.push(`Lượng đạm trung bình (${a.avgProt}g/ngày) đang hụt so với mục tiêu ${state.settings.targetProtein}g -> ưu tiên giữ đủ 200–250g thịt/cá mỗi bữa hoặc bổ sung trứng.`);
  }
  if (a.cheats > (daysWindow === 7 ? 2 : 8)) {
    reasons.push(`Số bữa Cheat Meal (${a.cheats}) vượt ngưỡng khuyến nghị -> ưu tiên dời cheat meal sang bữa Trưa và chặn nước ngọt có đường.`);
  }

  const box = document.getElementById("optimizerReportBox");
  box.innerHTML = `
    <div class="flex-between">
      <strong class="sys-title" style="color: var(--cyan);">[SYSTEM REPORT // ${periodLabel}]</strong>
      <span class="badge badge-violet">Đã ghi nhận: ${a.loggedDays}/${daysWindow} ngày</span>
    </div>
    <div class="macro-bar mt-8">
      <div class="macro-box"><div class="m-label">Calo TB</div><div class="m-val">${a.avgKcal || "—"}</div></div>
      <div class="macro-box"><div class="m-label">Đạm TB</div><div class="m-val">${a.avgProt ? a.avgProt + "g" : "—"}</div></div>
      <div class="macro-box"><div class="m-label">Bước Chân TB</div><div class="m-val">${a.avgSteps ? a.avgSteps.toLocaleString() : "—"}</div></div>
      <div class="macro-box"><div class="m-label">Biến Động Cân</div><div class="m-val">${a.weightDelta !== null ? (a.weightDelta > 0 ? "+" : "") + a.weightDelta + " kg" : "Chưa đủ"}</div></div>
    </div>
    <ul class="small" style="padding-left: 18px; color: #e2e8f0; margin-bottom: 12px;">
      ${reasons.map(r => `<li style="margin-bottom:4px;">${r}</li>`).join("")}
    </ul>
    <div class="flex-between" style="padding-top:10px; border-top:1px solid rgba(168,85,247,0.25);">
      <div class="mono small" style="color: #6ee7b7;">
        Đề xuất mới: <strong>≤ ${recKcal} kcal</strong> • <strong>≥ ${recProt}g đạm</strong> • <strong>≥ ${recSteps.toLocaleString()} bước</strong>
      </div>
      <button class="btn btn-emerald" id="btnApplyOptimized">✔ ÁP DỤNG THÔNG SỐ TỐI ƯU VÀO HỆ THỐNG</button>
    </div>
  `;

  document.getElementById("btnApplyOptimized").addEventListener("click", () => {
    state.settings.maxKcal = recKcal;
    state.settings.targetProtein = recProt;
    state.settings.targetSteps = recSteps;
    saveState();
    renderHero();
    renderActiveDay();
    showToast(`⚡ Đã cập nhật mục tiêu mới: ≤${recKcal} kcal | ≥${recProt}g đạm | ≥${recSteps} bước!`);
  });
}

function buildSystemContextPrompt() {
  const w7 = gatherAnalytics(7);
  const w30 = gatherAnalytics(30);
  const curW = getLatestWeight();
  const r = getRankInfo(state.xp);
  const restNames = WEEKDAY_META.filter(w => state.settings.restDays.includes(w.dow)).map(w => w.short).join(", ") || "Không có";
  return `Dữ liệu thực tế SYSTEM // QUEST 75KG:
- Cân nặng hiện tại: ${curW}kg (Mục tiêu: 75kg vào 03/12/2027, chiều cao 1m72, lịch tập thân trên không tập chân).
- Ngày nghỉ tập cố định: ${restNames}.
- Rank hiện tại: ${r.current.rank} (${state.xp} XP, Streak ${state.streak} ngày).
- Thông số đang áp dụng: Trần ${state.settings.maxKcal} kcal/ngày, Đạm ≥${state.settings.targetProtein}g, Bước chân ≥${state.settings.targetSteps}.
- Thống kê 7 ngày qua (${w7.loggedDays} ngày nộp): Calo TB ${w7.avgKcal}, Đạm TB ${w7.avgProt}g, Bước TB ${w7.avgSteps}, Tỉ lệ tập đạt ${w7.workoutRate}%, Cheat Meal ${w7.cheats} bữa, Biến động cân ${w7.weightDelta ?? "chưa đủ"} kg.
- Thống kê 30 ngày qua (${w30.loggedDays} ngày nộp): Calo TB ${w30.avgKcal}, Đạm TB ${w30.avgProt}g, Bước TB ${w30.avgSteps}, Biến động cân ${w30.weightDelta ?? "chưa đủ"} kg.`;
}

async function handleAIChat() {
  const input = document.getElementById("aiUserInput");
  const msg = input.value.trim();
  if (!msg) return;
  input.value = "";

  const logEl = document.getElementById("aiChatLog");
  appendAIMsg(msg, "user");

  const apiKey = (state.settings.geminiApiKey || "").trim();
  if (apiKey) {
    const thinking = appendAIMsg("[SYSTEM CORE] Đang kết nối Gemini AI phân tích dữ liệu của bạn...", "sys");
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              role: "user",
              parts: [{
                text: `Bạn là AI Coach của hệ thống giảm cân phong cách Solo Leveling. Trả lời ngắn gọn, sắc bén, thực tế bằng tiếng Việt dựa trên dữ liệu sau:\n\n${buildSystemContextPrompt()}\n\nCâu hỏi của người dùng: ${msg}`
              }]
            }]
          })
        }
      );
      const data = await resp.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) {
        thinking.textContent = reply;
        logEl.scrollTop = logEl.scrollHeight;
        return;
      } else {
        thinking.textContent = `[LỖI API] ${data?.error?.message || "Không nhận được phản hồi."} Chuyển sang chế độ tư vấn nội bộ:\n\n` + localSmartCoach(msg);
        return;
      }
    } catch (err) {
      thinking.textContent = `[OFFLINE] Không kết nối được API (${err.message}). Phản hồi từ bộ máy nội bộ:\n\n` + localSmartCoach(msg);
      return;
    }
  } else {
    appendAIMsg(localSmartCoach(msg), "sys");
  }
}

function localSmartCoach(query) {
  const q = query.toLowerCase();
  const w7 = gatherAnalytics(7);
  const curW = getLatestWeight();

  if (q.includes("gà rán") || q.includes("bún đậu") || q.includes("mì cay") || q.includes("cá viên") || q.includes("cheat") || q.includes("ăn ngoài")) {
    return `[PHÂN TÍCH CHEAT MEAL]\n• Nếu ăn thay BỮA TRƯA: Chênh chỉ +50 đến +450 kcal -> không cần cắt bữa khác.\n• Nếu ăn thay BỮA TỐI: Hãy bỏ bữa phụ chiều (~200 kcal) hoặc bớt 0.5 chén cơm trưa hôm nay.\n• Luôn dùng Coca/Pepsi Zero hoặc trà đá. Sáng mai cân có thể tăng ảo 1–1.5kg do muối/nước, cứ uống đủ nước và ăn lại bình thường 2 ngày sẽ tụt về đúng quỹ đạo.`;
  }
  if (q.includes("chững") || q.includes("đứng cân") || q.includes("không giảm")) {
    return `[XỬ LÝ CHỮNG CÂN]\nDữ liệu 7 ngày của bạn: Calo TB ${w7.avgKcal} kcal | Bước TB ${w7.avgSteps.toLocaleString()}.\nNếu cân trung bình tuần đứng yên liên tục 2 tuần:\n1. Kiểm tra lại dầu ướp & nước cá kho (rất dễ ẩn 150–200 kcal).\n2. Bấm "Phân Tích 7 Ngày" ở trên để tự động tăng bước lên 7.500 bước hoặc giảm 150 kcal từ cơm.\n3. Giữ nguyên lượng đạm ≥ ${state.settings.targetProtein}g để không mất cơ.`;
  }
  if (q.includes("deadline") || q.includes("bận") || q.includes("project") || q.includes("mệt")) {
    return `[CHẾ ĐỘ CHẠY DEADLINE IT]\n• Khi quá bận, bạn chỉ cần hoàn thành tối thiểu 75% số bài (hoặc 5 bài thân trên vào T7) trong 35–40 phút.\n• Nếu bận vào Thứ 7, có thể tick "Nghỉ tập Thứ 7 tùy chọn" (nghỉ lẻ chỉ trừ 1/3 điểm, tránh nghỉ 2 T7 liên tiếp vì sẽ trừ 1/2 điểm).\n• Quan trọng nhất: Chốt sổ trước 21:00 để không bị phạt -50 XP!`;
  }
  return `[SYSTEM STATUS — ${curW}kg | TB 7 ngày: ${w7.avgKcal} kcal, ${w7.avgSteps} bước]\nTôi đã ghi nhận câu hỏi của bạn. Bạn có thể dán Gemini API Key ở ô trên hoặc bấm "📋 Copy Báo Cáo Gửi Gemini" để dán trực tiếp vào chat Gemini!`;
}

function appendAIMsg(text, role) {
  const logEl = document.getElementById("aiChatLog");
  const div = document.createElement("div");
  div.className = "ai-msg " + role;
  div.textContent = text;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
  return div;
}

// ==========================================================================
// ICS CALENDAR GENERATOR
// ==========================================================================
function downloadDailyICS() {
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SYSTEM QUEST 75KG//Solo Leveling Tracker//VI",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:quest-75kg-daily-20h@system-tracker",
    "DTSTAMP:20261212T080000Z",
    "DTSTART;TZID=Asia/Ho_Chi_Minh:20261212T200000",
    "DTEND;TZID=Asia/Ho_Chi_Minh:20261212T201500",
    "RRULE:FREQ=DAILY;UNTIL=20271203T235959Z",
    "SUMMARY:[SYSTEM] Chốt sổ Quest 75KG trước 21:00 (-50 XP nếu trễ!)",
    "DESCRIPTION:Nhập bài tập thân trên, thực đơn calo/đạm và số bước chân (6000-8000 bước) vào SYSTEM // QUEST 75KG trước 21:00 để giữ Streak và tránh Penalty Quest (-50 XP).",
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:[SYSTEM ALERT] Đã 20:00! Chốt sổ Quest 75KG trước 21:00!",
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:PT45M",
    "ACTION:DISPLAY",
    "DESCRIPTION:[CẢNH BÁO CUỐI] Còn 15 phút nữa khóa sổ 21:00 (-50 XP)!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "quest-75kg-daily-20h.ics";
  a.click();
  URL.revokeObjectURL(url);
  showToast("📅 Đã tải file lịch .ICS! Mở file trên điện thoại để thêm chuông 20:00 hàng ngày.");
}

// ==========================================================================
// INITIALIZATION & EVENT WIRING
// ==========================================================================
function initApp() {
  // Tabs
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
      if (btn.dataset.tab === "tab-stats") renderStatsTab();
    });
  });

  // Active Date Change
  document.getElementById("activeDateInput").addEventListener("change", e => {
    if (e.target.value) {
      activeDate = e.target.value;
      renderActiveDay();
    }
  });

  // Workout template change
  document.getElementById("workoutTemplateSelect").addEventListener("change", e => {
    const log = getOrCreateLog(activeDate);
    log.workout.template = e.target.value;
    if (e.target.value !== "T7") log.workout.satOptionalRest = false;
    saveState();
    renderQuest1(log);
    updateDaySummaryBadges(log);
  });

  // Saturday Optional Rest Check
  document.getElementById("satOptionalRestCheck").addEventListener("change", e => {
    const log = getOrCreateLog(activeDate);
    log.workout.satOptionalRest = e.target.checked;
    saveState();
    renderQuest1(log);
    updateDaySummaryBadges(log);
  });

  // T7 Muscle Filter Chips
  document.getElementById("t7FilterBar").querySelectorAll(".filter-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      activeT7Filter = chip.dataset.muscle;
      renderQuest1(getOrCreateLog(activeDate));
    });
  });

  // Recovery Check
  document.getElementById("recoveryCheck").addEventListener("change", e => {
    const log = getOrCreateLog(activeDate);
    log.workout.recoveryDone = e.target.checked;
    saveState();
    updateDaySummaryBadges(log);
  });

  // Meal Presets
  document.querySelectorAll("[data-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const log = getOrCreateLog(activeDate);
      log.nutrition.foods = { ...MEAL_PRESETS[btn.dataset.preset] };
      saveState();
      renderQuest2(log);
      updateDaySummaryBadges(log);
      showToast(`🍱 Đã nạp ${btn.textContent}!`);
    });
  });

  document.getElementById("btnResetFood").addEventListener("click", () => {
    const log = getOrCreateLog(activeDate);
    FOOD_ITEMS.forEach(f => { log.nutrition.foods[f.id] = 0; });
    log.nutrition.cheatEnabled = false;
    saveState();
    renderQuest2(log);
    updateDaySummaryBadges(log);
  });

  // Cheat Meal controls
  document.getElementById("btnToggleCheat").addEventListener("click", () => {
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatEnabled = !log.nutrition.cheatEnabled;
    saveState();
    renderQuest2(log);
    updateDaySummaryBadges(log);
  });

  document.getElementById("cheatEnabledCheck").addEventListener("change", e => {
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatEnabled = e.target.checked;
    saveState();
    renderQuest2(log);
    updateDaySummaryBadges(log);
  });

  document.getElementById("cheatPresetSelect").addEventListener("change", e => {
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatPreset = e.target.value;
    const p = CHEAT_PRESETS[e.target.value];
    if (p) {
      log.nutrition.cheatKcal = p.kcal;
      log.nutrition.cheatProtein = p.protein;
      document.getElementById("cheatKcalInput").value = p.kcal;
      document.getElementById("cheatProteinInput").value = p.protein;
    }
    saveState();
    updateDaySummaryBadges(log);
  });

  document.getElementById("cheatTimingSelect").addEventListener("change", e => {
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatTiming = e.target.value;
    saveState();
  });

  document.getElementById("cheatKcalInput").addEventListener("input", e => {
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatKcal = Math.max(0, parseInt(e.target.value) || 0);
    saveState();
    updateDaySummaryBadges(log);
  });

  document.getElementById("cheatProteinInput").addEventListener("input", e => {
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatProtein = Math.max(0, parseInt(e.target.value) || 0);
    saveState();
    updateDaySummaryBadges(log);
  });

  // Steps
  document.getElementById("stepsInput").addEventListener("input", e => {
    const log = getOrCreateLog(activeDate);
    log.steps = Math.max(0, parseInt(e.target.value) || 0);
    saveState();
    updateDaySummaryBadges(log);
  });

  document.querySelectorAll("[data-add-steps]").forEach(btn => {
    btn.addEventListener("click", () => {
      const log = getOrCreateLog(activeDate);
      log.steps = (Number(log.steps) || 0) + parseInt(btn.dataset.addSteps);
      saveState();
      renderQuest3(log);
      updateDaySummaryBadges(log);
    });
  });

  document.querySelectorAll("[data-set-steps]").forEach(btn => {
    btn.addEventListener("click", () => {
      const log = getOrCreateLog(activeDate);
      log.steps = parseInt(btn.dataset.setSteps);
      saveState();
      renderQuest3(log);
      updateDaySummaryBadges(log);
    });
  });

  // Submit Day
  document.getElementById("btnSubmitDay").addEventListener("click", submitActiveDay);

  // Weight Logger
  document.getElementById("weightDateInput").value = getTodayISO();
  document.getElementById("btnAddWeight").addEventListener("click", () => {
    const date = document.getElementById("weightDateInput").value || getTodayISO();
    const slot = document.getElementById("weightSlotSelect").value;
    const kg = parseFloat(document.getElementById("weightKgInput").value);
    if (!kg || kg < 40 || kg > 200) {
      showToast("Vui lòng nhập số cân nặng hợp lệ (kg).", true);
      return;
    }
    state.weights.push({ id: "w_" + Date.now(), date, slot, kg });
    saveState();
    document.getElementById("weightKgInput").value = "";
    renderHero();
    renderStatsTab();
    showToast(`⚖ Đã lưu cân nặng ${kg.toFixed(1)} kg (${slot} - ${date})`);
  });

  document.getElementById("btnAnalyzeWeightQuick").addEventListener("click", () => {
    const a = gatherAnalytics(7);
    const el = document.getElementById("weightQuickReport");
    if (a.weightDelta === null) {
      el.textContent = "Cần ít nhất 2 lần cân (VD: Thứ 2 và Thứ 7) để tính xu hướng tuần. Hãy nhập đủ 2 mốc!";
    } else {
      const verdict = a.weightDelta <= -0.4
        ? "Rất tốt! Đang bám sát tốc độ giảm ≥0.5 kg/tuần."
        : a.weightDelta <= 0
          ? "Đang giảm nhẹ. Kiểm tra thêm số bước chân (6.000–8.000 bước) để tăng tốc."
          : "Cân nặng nhích nhẹ (có thể do giữ nước sau ăn mặn/cheat meal). Giữ đều thực đơn 3 ngày rồi kiểm tra lại.";
      el.textContent = `[BÁO CÁO TUẦN] Biến động: ${a.weightDelta > 0 ? "+" : ""}${a.weightDelta} kg | Calo TB: ${a.avgKcal} kcal | Bước TB: ${a.avgSteps.toLocaleString()} — ${verdict}`;
    }
  });

  document.getElementById("strengthExerciseSelect").addEventListener("change", e => {
    renderStrengthChart(e.target.value);
  });

  // Optimizer & AI Coach
  document.getElementById("btnOptimizeWeek").addEventListener("click", () => runAutoOptimizer(7));
  document.getElementById("btnOptimizeMonth").addEventListener("click", () => runAutoOptimizer(30));

  document.getElementById("geminiApiKeyInput").value = state.settings.geminiApiKey || "";
  document.getElementById("btnSaveApiKey").addEventListener("click", () => {
    state.settings.geminiApiKey = document.getElementById("geminiApiKeyInput").value.trim();
    saveState();
    showToast("🔑 Đã lưu Gemini API Key trên trình duyệt (local).");
  });

  document.getElementById("btnCopyPromptForGemini").addEventListener("click", async () => {
    const text = buildSystemContextPrompt() + "\n\nHãy phân tích tiến độ tuần/tháng này và đề xuất điều chỉnh nếu cần.";
    try {
      await navigator.clipboard.writeText(text);
      showToast("📋 Đã copy báo cáo dữ liệu! Bạn chỉ cần dán trực tiếp vào chat Gemini.");
    } catch (e) {
      showToast("Không thể truy cập clipboard tự động.", true);
    }
  });

  document.getElementById("btnSendAI").addEventListener("click", handleAIChat);
  document.getElementById("aiUserInput").addEventListener("keydown", e => {
    if (e.key === "Enter") handleAIChat();
  });

  // Header Actions
  document.getElementById("btnDownloadICS").addEventListener("click", downloadDailyICS);

  document.getElementById("btnNotifyPerm").addEventListener("click", () => {
    if (!("Notification" in window)) {
      showToast("Trình duyệt không hỗ trợ thông báo. Hãy dùng file Lịch Điện Thoại (.ICS)!", true);
      return;
    }
    Notification.requestPermission().then(perm => {
      if (perm === "granted") {
        showToast("🔔 Đã bật thông báo trình duyệt lúc 20:00!");
        fireBrowserNotification("[SYSTEM] Kích hoạt thành công", "Hệ thống sẽ cảnh báo lúc 20:00 hàng ngày.");
      } else {
        showToast("Bạn đã từ chối quyền thông báo. Dùng nút Lịch Điện Thoại (.ICS) thay thế nhé!", true);
      }
    });
  });

  document.getElementById("btnExportJSON").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `quest-75kg-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("⬇ Đã xuất file sao lưu dữ liệu JSON.");
  });

  document.getElementById("inputImportJSON").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (!imported.logs || !imported.weights) throw new Error("Cấu trúc file không hợp lệ");
        state = { ...createInitialState(), ...imported };
        if (!Array.isArray(state.settings.restDays)) state.settings.restDays = [4, 0];
        saveState();
        renderHero();
        renderActiveDay();
        renderStatsTab();
        showToast("⬆ Khôi phục dữ liệu thành công!");
      } catch (err) {
        showToast("Lỗi đọc file sao lưu: " + err.message, true);
      }
    };
    reader.readAsText(file);
  });

  // Initial Renders
  renderHero();
  renderActiveDay();
  updateTimers();
  setInterval(updateTimers, 1000);
}

document.addEventListener("DOMContentLoaded", initApp);
