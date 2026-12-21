/* ==========================================================================
   SYSTEM // QUEST 75KG v3.6 — Core Application Engine
   - Upper-Body Only T7 Selector (choose >= 5 exercises)
   - Push/Pull Upper Split: T2/T4 (Ngực, Tay Sau, Vai Giữa), T3/T6 (Lưng, Cầu Vai, Vai Sau, Tay Trước)
   - Configurable Weekly Rest Days (default T5 & CN, no point penalty)
   - Optional Saturday Rest (-1/3 day XP; -1/2 day XP if >=2 consecutive Saturdays)
   - Backwards compatible with existing localStorage data (system_quest_75kg_v2)
   ========================================================================== */

const STORAGE_KEY = "system_quest_75kg_v2";
const TARGET_DATE_STR = "2027-12-03T23:59:59+07:00";
const START_DATE_STR = "2026-12-11";
const START_WEIGHT = 103.0;
const TARGET_WEIGHT = 75.0;
const REMINDER_HOUR = 21;
const DEADLINE_HOUR = 22;
const DEADLINE_22H_EFFECTIVE_DATE = "2026-12-21";

const RANK_TIERS = [
  { rank: "D",   min: 0,     maxWeight: null, monarch: false, title: "Khởi điểm hành trình 103kg" },
  { rank: "C",   min: 1000,  maxWeight: null, monarch: false, title: "Làm quen nhịp ăn tập (~2 tuần)" },
  { rank: "B",   min: 3000,  maxWeight: null, monarch: false, title: "Giữ vững kỷ luật (~1,5 tháng)" },
  { rank: "A",   min: 6500,  maxWeight: null, monarch: false, title: "Hoàn thành nền tảng Chặng 1 (~3 tháng)" },
  { rank: "S",   min: 11500, maxWeight: 88.0, monarch: true,  title: "Mở khóa Shadow Monarch — Phá ngưỡng 88kg" },
  { rank: "SS",  min: 17500, maxWeight: 81.0, monarch: true,  title: "Shadow Monarch — Bước vào chặng siết < 81kg" },
  { rank: "SSS", min: 24000, maxWeight: 76.0, monarch: true,  title: "Đỉnh Shadow Monarch — Về đích 73–75kg" }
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
  incline_db_press:          { id: "incline_db_press",          name: "Incline Dumbbell Press",          muscle: "Ngực",      perSide: true,  defaultSets: 4, defaultReps: 10 },
  flat_press:                { id: "flat_press",                name: "Flat Press",                      muscle: "Ngực",      perSide: false, defaultSets: 4, defaultReps: 10 },
  pec_deck_fly:              { id: "pec_deck_fly",              name: "Pec Deck Fly",                    muscle: "Ngực",      perSide: false, defaultSets: 3, defaultReps: 12 },
  cable_chest_fly:           { id: "cable_chest_fly",           name: "Cable Chest Fly / Chest Dips",    muscle: "Ngực",      perSide: false, defaultSets: 3, defaultReps: 12 },

  pullovers:                 { id: "pullovers",                 name: "Pullovers",                       muscle: "Lưng",      perSide: false, defaultSets: 3, defaultReps: 12 },
  lat_pulldown:              { id: "lat_pulldown",              name: "Lat Pulldown",                    muscle: "Lưng",      perSide: false, defaultSets: 4, defaultReps: 10 },
  wide_grip_row:             { id: "wide_grip_row",             name: "Wide Grip Row",                   muscle: "Lưng",      perSide: false, defaultSets: 4, defaultReps: 10 },
  close_grip_row:            { id: "close_grip_row",            name: "Close Grip Row",                  muscle: "Lưng",      perSide: false, defaultSets: 3, defaultReps: 12 },
  seated_cable_row:          { id: "seated_cable_row",          name: "Seated Cable Row (Close Grip)",   muscle: "Lưng",      perSide: false, defaultSets: 3, defaultReps: 12 },
  shrug:                     { id: "shrug",                     name: "Shrug",                           muscle: "Lưng",      perSide: true,  defaultSets: 4, defaultReps: 12 },

  seated_db_curl:            { id: "seated_db_curl",            name: "Seated Dumbbell Curl",            muscle: "Tay trước", perSide: true,  defaultSets: 3, defaultReps: 12 },
  seated_hammer_curl:        { id: "seated_hammer_curl",        name: "Seated Hammer Curl",              muscle: "Tay trước", perSide: true,  defaultSets: 3, defaultReps: 12 },
  incline_db_curl:           { id: "incline_db_curl",           name: "Incline Dumbbell Curl",           muscle: "Tay trước", perSide: true,  defaultSets: 3, defaultReps: 12 },
  preacher_curl:             { id: "preacher_curl",             name: "Preacher Curl",                   muscle: "Tay trước", perSide: false, defaultSets: 3, defaultReps: 12 },

  overhead_triceps_ext:      { id: "overhead_triceps_ext",      name: "Overhead Triceps Extension",      muscle: "Tay sau",   perSide: false, defaultSets: 3, defaultReps: 12 },
  tricep_overhead_rope_ext:  { id: "tricep_overhead_rope_ext",  name: "Tricep Overhead Rope Extension",  muscle: "Tay sau",   perSide: false, defaultSets: 3, defaultReps: 12 },
  cable_overhead_tricep_ext: { id: "cable_overhead_tricep_ext", name: "Cable Overhead Tricep Extension", muscle: "Tay sau",   perSide: false, defaultSets: 3, defaultReps: 12 },
  triceps_pushdown:          { id: "triceps_pushdown",          name: "Triceps Pushdown",                muscle: "Tay sau",   perSide: false, defaultSets: 3, defaultReps: 12 },
  skull_crusher:             { id: "skull_crusher",             name: "Skull Crusher / Triceps Dip",     muscle: "Tay sau",   perSide: false, defaultSets: 3, defaultReps: 10 },

  lateral_raise:             { id: "lateral_raise",             name: "Lateral Raise",                   muscle: "Vai",       perSide: true,  defaultSets: 4, defaultReps: 15 },
  reverse_fly:               { id: "reverse_fly",               name: "Reverse Fly",                     muscle: "Vai",       perSide: false, defaultSets: 3, defaultReps: 15 },
  single_arm_rev_fly:        { id: "single_arm_rev_fly",        name: "Single Arm Reverse Fly",          muscle: "Vai",       perSide: true,  defaultSets: 3, defaultReps: 15 }
};

function exList(ids) {
  return ids.map(id => EXERCISE_CATALOG[id]);
}

const WORKOUT_TEMPLATES = {
  T2: {
    label: "Thứ 2 — Ngực, Tay Sau, Vai Giữa (6 bài)",
    mode: "percent75",
    exercises: exList([
      "incline_db_press",
      "flat_press",
      "pec_deck_fly",
      "cable_overhead_tricep_ext",
      "triceps_pushdown",
      "lateral_raise"
    ])
  },
  T3: {
    label: "Thứ 3 — Lưng, Cầu Vai, Vai Sau, Tay Trước (8 bài)",
    mode: "percent75",
    exercises: exList([
      "pullovers",
      "lat_pulldown",
      "wide_grip_row",
      "close_grip_row",
      "shrug",
      "reverse_fly",
      "incline_db_curl",
      "preacher_curl"
    ])
  },
  T4: {
    label: "Thứ 4 — Ngực, Tay Sau, Vai Giữa (6 bài)",
    mode: "percent75",
    exercises: exList([
      "incline_db_press",
      "flat_press",
      "pec_deck_fly",
      "cable_overhead_tricep_ext",
      "triceps_pushdown",
      "lateral_raise"
    ])
  },
  T6: {
    label: "Thứ 6 — Lưng, Cầu Vai, Vai Sau, Tay Trước (8 bài)",
    mode: "percent75",
    exercises: exList([
      "pullovers",
      "lat_pulldown",
      "wide_grip_row",
      "close_grip_row",
      "shrug",
      "reverse_fly",
      "incline_db_curl",
      "preacher_curl"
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
      "close_grip_row",
      "seated_cable_row",
      "pullovers",
      "seated_db_curl",
      "seated_hammer_curl",
      "incline_db_curl",
      "preacher_curl",
      "overhead_triceps_ext",
      "tricep_overhead_rope_ext",
      "cable_overhead_tricep_ext",
      "triceps_pushdown",
      "skull_crusher",
      "lateral_raise",
      "reverse_fly",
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
  { id: "mituoi",    name: "Mì tươi (sợi trụng)",                 category: "Tinh bột", unit: "phần (~150g)", step: 0.5, kcalPerUnit: 225, proteinPerUnit: 6.5 },
  { id: "com_chien", name: "Cơm chiên (dầu vừa, hạt khô)",        category: "Tinh bột", unit: "chén (~150g)", step: 0.5, kcalPerUnit: 275, proteinPerUnit: 5.5 },

  // Nhóm đùi gà góc tư bỏ da (mở rộng trong nhóm chicken_group)
  { id: "chicken",            group: "chicken_group", name: "Chiên không dầu (cơ bản)", unit: "g", step: 50, kcalPerUnit: 1.30, proteinPerUnit: 0.20 },
  { id: "chicken_salt_chili", group: "chicken_group", name: "Gà nướng muối ớt",         unit: "g", step: 50, kcalPerUnit: 1.40, proteinPerUnit: 0.20 },
  { id: "chicken_fish_sauce", group: "chicken_group", name: "Gà nướng nước mắm",        unit: "g", step: 50, kcalPerUnit: 1.48, proteinPerUnit: 0.20 },
  { id: "chicken_honey",        group: "chicken_group", name: "Gà nướng mật ong",          unit: "g", step: 50, kcalPerUnit: 1.62, proteinPerUnit: 0.195 },
  { id: "chicken_boiled_skinless", group: "chicken_group", name: "Gà luộc bỏ da (thịt sống)", unit: "g", step: 50, kcalPerUnit: 1.20, proteinPerUnit: 0.20 },
  { id: "chicken_ginger_braise",   group: "chicken_group", name: "Gà kho gừng",               unit: "g", step: 50, kcalPerUnit: 1.65, proteinPerUnit: 0.19 },
  { id: "chicken_fried_sauce_med", name: "Gà chiên nước mắm (đùi vừa)", unit: "đùi vừa (~150g có xương)", step: 0.5, kcalPerUnit: 310, proteinPerUnit: 23.0 },

  // Nhóm thịt bò (mở rộng trong nhóm beef_group)
  { id: "beef",          group: "beef_group", name: "Bò bỏ nồi chiên 0 dầu", unit: "g", step: 50, kcalPerUnit: 1.65, proteinPerUnit: 0.225 },
  { id: "beef_pan_sear", group: "beef_group", name: "Bò áp chảo",            unit: "g", step: 50, kcalPerUnit: 1.85, proteinPerUnit: 0.22 },
  { id: "beef_stir_fry", group: "beef_group", name: "Bò xào",                unit: "g", step: 50, kcalPerUnit: 2.05, proteinPerUnit: 0.21 },

  // Các thực phẩm khác
  { id: "pork",           name: "Cốt lết lọc mỡ chiên KĐ",      unit: "g", step: 50, kcalPerUnit: 1.70, proteinPerUnit: 0.21 },
  { id: "pork_nac_vai_kho", name: "Thịt nạc vai xắt mỏng kho",    unit: "g", step: 50, kcalPerUnit: 2.05, proteinPerUnit: 0.185 },
  { id: "fish",          name: "Cá lóc kho tiêu ít đường", unit: "g",     step: 50, kcalPerUnit: 1.36, proteinPerUnit: 0.192 },
  { id: "fish_bong_lau",    name: "Cá bông lau kho",                           unit: "g",                    step: 50,  kcalPerUnit: 1.90, proteinPerUnit: 0.18 },
  { id: "pho_bo_tai_nam",   name: "Phở bò tái nạm (~100g bò, không húp nước)", unit: "tô (bánh vừa)",        step: 0.5, kcalPerUnit: 490,  proteinPerUnit: 26.0 },
  { id: "veggie",    name: "Súp lơ / Rau xanh luộc",   unit: "g",     step: 50, kcalPerUnit: 0.34, proteinPerUnit: 0.028 },
  { id: "hoanhthanh", name: "Hoành thánh (cục lớn nhiều thịt)", unit: "cục (~35–40g)", step: 1, kcalPerUnit: 85, proteinPerUnit: 6.0 },
  { id: "egg",       name: "Trứng gà luộc / ốp la",    unit: "quả",   step: 1,  kcalPerUnit: 72,   proteinPerUnit: 6.3 },
  { id: "banana",    name: "Chuối vừa",                unit: "quả",   step: 1,  kcalPerUnit: 100,  proteinPerUnit: 1.2 },
  { id: "fruit",     name: "Ổi / Táo",                 unit: "g",     step: 50, kcalPerUnit: 0.55, proteinPerUnit: 0.01 },
  { id: "yogurt",           name: "Sữa chua không đường",     unit: "hộp",   step: 1,  kcalPerUnit: 65,   proteinPerUnit: 3.5 },
  { id: "yogurt_fruit",     name: "Sữa chua trái cây",        unit: "hộp",   step: 1,  kcalPerUnit: 94,   proteinPerUnit: 3.8, fatPerUnit: 2.6 },
  { id: "yogurt_blueberry", name: "Sữa chua việt quất",       unit: "hộp",   step: 1,  kcalPerUnit: 103,  proteinPerUnit: 3.1, fatPerUnit: 2.6 },
  { id: "milk",          name: "Sữa tươi không đường",     unit: "bịch",             step: 1, kcalPerUnit: 110, proteinPerUnit: 6.5 },
  { id: "milk_low_sugar", name: "Sữa tươi ít đường",       unit: "bịch (~220ml)",    step: 1, kcalPerUnit: 145, proteinPerUnit: 6.5 },
  { id: "tratac",    name: "Trà tắc ít đường",         unit: "ly (~500ml có đá)", step: 1, kcalPerUnit: 85, proteinPerUnit: 0 },
  { id: "oil_spice", name: "Dầu xịt & Gia vị ướp",     unit: "ngày",  step: 1,  kcalPerUnit: 80,   proteinPerUnit: 0 }
];

const FOOD_GROUPS = [
  {
    id: "chicken_group",
    title: "Đùi gà góc tư / Thịt gà",
    subtitle: "Bấm để mở: Luộc bỏ da, Chiên KĐ, Muối ớt, Nước mắm, Mật ong, Gà kho gừng",
    itemIds: ["chicken_boiled_skinless", "chicken", "chicken_salt_chili", "chicken_fish_sauce", "chicken_honey", "chicken_ginger_braise"]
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

const CHEAT_MENU_ITEMS = [
  {
    id: "cm_fried_chicken",
    name: "Đùi gà góc tư rán",
    desc: "1 cái (~280g nguyên da chiên giòn)",
    unit: "cái",
    step: 0.5,
    kcalPerUnit: 520,
    proteinPerUnit: 34
  },
  {
    id: "cm_cheese_fries",
    name: "Khoai tây chiên lắc phô mai",
    desc: "1 phần vừa (~150g + bột phô mai)",
    unit: "phần",
    step: 0.5,
    kcalPerUnit: 420,
    proteinPerUnit: 6
  },
  {
    id: "cm_chicken_skin",
    name: "Da gà lắc phô mai",
    desc: "1 phần/hộp vừa chiên giòn",
    unit: "phần",
    step: 0.5,
    kcalPerUnit: 480,
    proteinPerUnit: 18
  },
  {
    id: "cm_bun_dau_half",
    name: "Bún đậu mắm tôm lớn (chia 2 người)",
    desc: "Set 3–4 người (~2.900 kcal) ÷ 2 = 1.450 kcal/người",
    unit: "suất (1/2 set)",
    step: 0.5,
    kcalPerUnit: 1450,
    proteinPerUnit: 52
  },
  {
    id: "cm_vien_chien_combo",
    name: "Viên chiên combo (Mẹt nhỏ + topping)",
    desc: "1 mẹt nhỏ (650) + 2 PMQ (240) + 2 bánh sữa (260) + 2 lạp xưởng đá (450)",
    unit: "combo",
    step: 0.5,
    kcalPerUnit: 1600,
    proteinPerUnit: 42
  },
  {
    id: "cm_long_heo_nuong",
    name: "Lòng heo nướng",
    desc: "1 phần vừa (~150g chín tẩm gia vị nướng; ~260 kcal/100g)",
    unit: "phần (~150g)",
    step: 0.5,
    kcalPerUnit: 390,
    proteinPerUnit: 27
  },
  {
    id: "cm_thu_linh_nuong",
    name: "Thú linh nướng",
    desc: "1 phần vừa (~150g đại tràng nướng sa tế/ngũ vị; ~310 kcal/100g)",
    unit: "phần (~150g)",
    step: 0.5,
    kcalPerUnit: 465,
    proteinPerUnit: 22
  }
];

const CHEAT_DRINKS = [
  { id: "none",           name: "Không chọn",       kcal: 0,   protein: 0 },
  { id: "coca_zero",      name: "Coca Zero",        kcal: 0,   protein: 0 },
  { id: "thai_green_tea", name: "Trà sữa Thái xanh", kcal: 380, protein: 4 }
];

function createEmptyCheatItemsMap() {
  const map = {};
  CHEAT_MENU_ITEMS.forEach(item => { map[item.id] = 0; });
  return map;
}

function createInitialState() {
  return {
    settings: {
      maxKcal: 2300,
      minKcal: 1400,
      targetProtein: 175,
      targetSteps: 6000,
      restDays: [4, 0], // Default: Thursday (4) & Sunday (0)
      perSideOverrides: {}, // Optional per-exercise override (true = ×2 mỗi bên, false = tổng tạ)
      aiProvider: "auto",
      aiApiKey: "",
      aiModel: "",
      aiBaseUrl: "",
      geminiApiKey: "",
      deadline22Applied20261221: false,
      resetToYesterdayApplied20261221: false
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
let expandedSetRows = {};
let weightChartInst = null;
let strengthChartInst = null;
let lastNotified21hDate = "";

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
    if (!merged.settings.perSideOverrides || typeof merged.settings.perSideOverrides !== "object") {
      merged.settings.perSideOverrides = {};
    }
    // Backwards compatibility: migrate legacy geminiApiKey -> aiApiKey
    if (!merged.settings.aiApiKey && merged.settings.geminiApiKey) {
      merged.settings.aiApiKey = merged.settings.geminiApiKey;
    }
    if (!merged.settings.aiProvider) {
      merged.settings.aiProvider = "auto";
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

// Sum recorded XP strictly before cutoffDate (preserves pre-v3.2 logged xpAwarded safely)
function computeXPBeforeDate(cutoffDate) {
  let xp = 0;
  let countedDays = 0;
  let lastDate = null;
  Object.keys(state.logs || {}).sort().forEach(d => {
    if (d < cutoffDate) {
      const l = state.logs[d];
      if (l && (l.submitted || l.penaltyLate)) {
        xp = Math.max(0, xp + (Number(l.xpAwarded) || 0));
        countedDays++;
        lastDate = d;
      }
    }
  });
  return { xp, countedDays, lastDate };
}

// Reset state.xp & streak back to the end of the day before targetDate (default: today)
// Keeps all workout/nutrition/steps inputs for targetDate intact so user can re-submit cleanly once.
function resetStateXPToBeforeDate(targetDate, suppressAutoPenaltyToday = false) {
  const oldXp = Number(state.xp) || 0;
  const before = computeXPBeforeDate(targetDate);
  const logTarget = state.logs && state.logs[targetDate];
  const penaltyCleared = !!(logTarget && logTarget.penaltyLate);

  state.xp = before.xp;
  if (logTarget) {
    logTarget.submitted = false;
    logTarget.penaltyLate = false;
    logTarget.xpAwarded = 0;
  }

  if (suppressAutoPenaltyToday) {
    state.lastAutoPenaltyDate = targetDate;
  } else if (state.lastAutoPenaltyDate === targetDate) {
    state.lastAutoPenaltyDate = "";
  }

  state.streak = recalculateStreak(targetDate);
  return {
    oldXp,
    newXp: before.xp,
    countedDays: before.countedDays,
    lastDate: before.lastDate,
    streak: state.streak,
    penaltyCleared
  };
}

// One-time v3.6 reset back to end of yesterday (2026-12-20) + deadline moved to 22:00 for 2026-12-21
function applyResetToYesterday20261221() {
  if (!state || !state.settings) return { applied: false };
  if (state.settings.resetToYesterdayApplied20261221) return { applied: false };

  const todayISO = getTodayISO();
  const now = new Date();
  const effectiveCutoff = new Date(DEADLINE_22H_EFFECTIVE_DATE + "T22:00:00+07:00");
  const oldXp = Number(state.xp) || 0;

  if (todayISO === DEADLINE_22H_EFFECTIVE_DATE) {
    const logToday = state.logs && state.logs[DEADLINE_22H_EFFECTIVE_DATE];

    if (now < effectiveCutoff) {
      // Before 22:00 on 2026-12-21: reset cleanly to yesterday (2026-12-20) and reopen today's submit
      const info = resetStateXPToBeforeDate(DEADLINE_22H_EFFECTIVE_DATE, false);
      state.settings.resetToYesterdayApplied20261221 = true;
      state.settings.deadline22Applied20261221 = true;
      saveState();
      return { applied: true, mode: "reset_to_yesterday", ...info };
    }

    // Opened after 22:00 on 2026-12-21: strip any multi-click inflation without adding a fake penalty
    const before = computeXPBeforeDate(DEADLINE_22H_EFFECTIVE_DATE);
    if (logToday && logToday.submitted && !logToday.penaltyLate) {
      const evToday = evaluateDayLog(logToday, recalculateStreak(DEADLINE_22H_EFFECTIVE_DATE));
      const newXp = Math.max(0, before.xp + evToday.deltaXP);
      state.xp = newXp;
      logToday.xpAwarded = newXp - before.xp;
      state.streak = recalculateStreak();
      state.settings.resetToYesterdayApplied20261221 = true;
      state.settings.deadline22Applied20261221 = true;
      saveState();
      return {
        applied: true,
        mode: "reconciled_today",
        oldXp,
        newXp,
        countedDays: before.countedDays,
        lastDate: before.lastDate,
        streak: state.streak
      };
    }

    const info = resetStateXPToBeforeDate(DEADLINE_22H_EFFECTIVE_DATE, true);
    state.settings.resetToYesterdayApplied20261221 = true;
    state.settings.deadline22Applied20261221 = true;
    saveState();
    return { applied: true, mode: "reset_to_yesterday_late", ...info };
  }

  // Opened on 2026-12-22+ (or before 2026-12-21): reconcile state.xp against logged xpAwarded cleanly
  const all = computeXPBeforeDate("9999-12-31");
  const changed = all.xp !== oldXp;
  state.xp = all.xp;
  state.streak = recalculateStreak();
  state.settings.resetToYesterdayApplied20261221 = true;
  state.settings.deadline22Applied20261221 = true;
  saveState();
  return {
    applied: changed,
    mode: "reconciled_all",
    oldXp,
    newXp: all.xp,
    countedDays: all.countedDays,
    lastDate: all.lastDate,
    streak: state.streak
  };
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

function isPastDate(dateStr) {
  return dateStr < getTodayISO();
}

function isFutureDate(dateStr) {
  return dateStr > getTodayISO();
}

let _pastWeightToastTimer = null;
function notifyPastWeightSaved(dateStr) {
  clearTimeout(_pastWeightToastTimer);
  _pastWeightToastTimer = setTimeout(() => {
    showToast(`⚖ Đã lưu mức tạ ngày ${dateStr} (PR & Biểu đồ đã cập nhật, giữ nguyên XP).`);
  }, 650);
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
      if (Array.isArray(e.setLogs) && e.setLogs.length > 0 && e.setLogs.some(s => (Number(s.weight) || 0) > 0 || (Number(s.reps) || 0) > 0)) {
        return e;
      }
      if ((Number(e.weight) || 0) > 0 || (Number(e.sets) || 0) > 0) return e;
    }
  }
  return null;
}

function buildInitialSetLogs(ex, prev) {
  if (prev && Array.isArray(prev.setLogs) && prev.setLogs.length > 0) {
    return prev.setLogs.map(s => ({
      weight: Number(s.weight) || 0,
      reps: Number(s.reps) || ex.defaultReps
    }));
  }
  const count = prev ? Math.max(1, Math.min(12, parseInt(prev.sets) || ex.defaultSets)) : ex.defaultSets;
  const w = prev ? (Number(prev.weight) || 0) : 0;
  const r = prev ? (Number(prev.reps) || ex.defaultReps) : ex.defaultReps;
  return Array.from({ length: count }, () => ({ weight: w, reps: r }));
}

function normalizeExerciseEntry(entry, ex, prev = null) {
  if (!entry) {
    const setLogs = buildInitialSetLogs(ex, prev);
    const maxW = setLogs.reduce((m, s) => Math.max(m, Number(s.weight) || 0), 0);
    return {
      done: false,
      sets: setLogs.length,
      weight: maxW,
      reps: setLogs[0] ? setLogs[0].reps : ex.defaultReps,
      setLogs
    };
  }
  if (!Array.isArray(entry.setLogs)) {
    const count = Math.max(0, Math.min(12, parseInt(entry.sets) || ex.defaultSets));
    const w = Number(entry.weight) || 0;
    const r = Number(entry.reps) || ex.defaultReps;
    entry.setLogs = Array.from({ length: count }, () => ({ weight: w, reps: r }));
    entry.sets = count;
  } else {
    entry.sets = entry.setLogs.length;
  }
  return entry;
}

function resizeEntrySetLogs(entry, newCount, ex) {
  const clamped = Math.max(0, Math.min(12, parseInt(newCount) || 0));
  if (!Array.isArray(entry.setLogs)) entry.setLogs = [];
  while (entry.setLogs.length < clamped) {
    const last = entry.setLogs[entry.setLogs.length - 1];
    entry.setLogs.push({
      weight: last ? (Number(last.weight) || 0) : (Number(entry.weight) || 0),
      reps: last ? (Number(last.reps) || ex.defaultReps) : ex.defaultReps
    });
  }
  if (entry.setLogs.length > clamped) {
    entry.setLogs = entry.setLogs.slice(0, clamped);
  }
  entry.sets = clamped;
  syncEntrySummaryFields(entry, ex ? ex.id : null);
}

function isExercisePerSide(exId) {
  if (state && state.settings && state.settings.perSideOverrides && typeof state.settings.perSideOverrides[exId] === "boolean") {
    return state.settings.perSideOverrides[exId];
  }
  return !!(EXERCISE_CATALOG[exId] && EXERCISE_CATALOG[exId].perSide);
}

function formatWeightBadgeText(weightVal, exId) {
  if (!weightVal || weightVal <= 0) return "—";
  return isExercisePerSide(exId) ? `${weightVal} kg/bên` : `${weightVal} kg`;
}

function syncEntrySummaryFields(entry, exId = null) {
  const m = getEntryMetrics(entry, exId);
  entry.sets = m.setsCount;
  entry.weight = m.maxWeight;
  entry.reps = m.firstReps;
}

function getEntryMetrics(entry, exId = null) {
  const perSide = exId ? isExercisePerSide(exId) : false;
  const mult = perSide ? 2 : 1;
  const unitSuffix = perSide ? "kg/bên" : "kg";
  if (!entry) return { setsCount: 0, maxWeight: 0, firstReps: 0, totalVolume: 0, perSide, mult, detailStr: "—" };
  if (Array.isArray(entry.setLogs)) {
    let maxW = 0;
    let totalVol = 0;
    entry.setLogs.forEach(s => {
      const w = Number(s.weight) || 0;
      const r = Number(s.reps) || 0;
      if (w > maxW) maxW = w;
      totalVol += w * mult * r;
    });
    const setsCount = entry.setLogs.length;
    const firstReps = setsCount > 0 ? (Number(entry.setLogs[0].reps) || 0) : 0;
    let detailStr = "—";
    if (setsCount > 0) {
      const allSame = entry.setLogs.every(s => (Number(s.weight) || 0) === (Number(entry.setLogs[0].weight) || 0) && (Number(s.reps) || 0) === firstReps);
      detailStr = allSame
        ? `${Number(entry.setLogs[0].weight) || 0}${unitSuffix} × ${setsCount}×${firstReps}`
        : entry.setLogs.map(s => `${Number(s.weight) || 0}×${Number(s.reps) || 0}`).join(", ") + (perSide ? " (/bên)" : "");
    }
    return { setsCount, maxWeight: maxW, firstReps, totalVolume: Math.round(totalVol), perSide, mult, detailStr };
  }
  const w = Number(entry.weight) || 0;
  const sets = Number(entry.sets) || 0;
  const reps = Number(entry.reps) || 0;
  return {
    setsCount: sets,
    maxWeight: w,
    firstReps: reps,
    totalVolume: Math.round(w * mult * sets * reps),
    perSide,
    mult,
    detailStr: `${w}${unitSuffix} × ${sets}×${reps}`
  };
}

function computeCheatTotals(nutrition) {
  if (!nutrition) return { kcal: 0, protein: 0 };
  let kcal = 0;
  let protein = 0;
  if (nutrition.cheatItems) {
    CHEAT_MENU_ITEMS.forEach(item => {
      const qty = Number(nutrition.cheatItems[item.id]) || 0;
      kcal += qty * item.kcalPerUnit;
      protein += qty * item.proteinPerUnit;
    });
  }
  const drinkObj = CHEAT_DRINKS.find(d => d.id === (nutrition.cheatDrink || "none"));
  if (drinkObj && drinkObj.id !== "none") {
    const dQty = Math.max(1, parseInt(nutrition.cheatDrinkQty) || 1);
    kcal += drinkObj.kcal * dQty;
    protein += drinkObj.protein * dQty;
  }
  kcal += Number(nutrition.cheatCustomKcal) || 0;
  protein += Number(nutrition.cheatCustomProtein) || 0;
  return { kcal: Math.round(kcal), protein: Math.round(protein) };
}

function normalizeCheatNutrition(nut) {
  if (!nut.cheatItems) {
    nut.cheatItems = createEmptyCheatItemsMap();
    // Migrate legacy single-preset cheat logs seamlessly into custom fields so historical totals don't break
    if (nut.cheatEnabled && (Number(nut.cheatKcal) || 0) > 0 && typeof nut.cheatCustomKcal !== "number") {
      nut.cheatCustomKcal = Number(nut.cheatKcal) || 0;
      nut.cheatCustomProtein = Number(nut.cheatProtein) || 0;
    } else {
      if (typeof nut.cheatCustomKcal !== "number") nut.cheatCustomKcal = 0;
      if (typeof nut.cheatCustomProtein !== "number") nut.cheatCustomProtein = 0;
    }
  } else {
    CHEAT_MENU_ITEMS.forEach(item => {
      if (typeof nut.cheatItems[item.id] !== "number") nut.cheatItems[item.id] = 0;
    });
    if (typeof nut.cheatCustomKcal !== "number") nut.cheatCustomKcal = 0;
    if (typeof nut.cheatCustomProtein !== "number") nut.cheatCustomProtein = 0;
  }
  if (!nut.cheatDrink) nut.cheatDrink = "none";
  if (!nut.cheatDrinkQty || nut.cheatDrinkQty < 1) nut.cheatDrinkQty = 1;
}

function getOrCreateLog(dateStr) {
  if (!state.logs[dateStr]) {
    const tplKey = getDayTemplateByDate(dateStr);
    const entries = {};
    WORKOUT_TEMPLATES[tplKey].exercises.forEach(ex => {
      const prev = getLastExerciseStats(ex.id, dateStr);
      entries[ex.id] = normalizeExerciseEntry(null, ex, prev);
    });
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
        foods: createEmptyFoodsMap(),
        cheatEnabled: false,
        cheatItems: createEmptyCheatItemsMap(),
        cheatDrink: "none",
        cheatDrinkQty: 1,
        cheatTiming: "lunch",
        cheatCustomKcal: 0,
        cheatCustomProtein: 0
      },
      steps: 0
    };
  }
  // Ensure normalized template, per-set logs, new foods & cheat menu structure
  const log = state.logs[dateStr];
  log.workout.template = normalizeTemplateKey(log.workout.template, dateStr);
  if (!log.nutrition.foods) log.nutrition.foods = createEmptyFoodsMap();
  FOOD_ITEMS.forEach(f => {
    if (typeof log.nutrition.foods[f.id] !== "number") {
      log.nutrition.foods[f.id] = 0;
    }
  });
  normalizeCheatNutrition(log.nutrition);
  return log;
}

function showToast(msg, isDanger = false, isRankUp = false) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = "toast show" + (isDanger ? " danger" : isRankUp ? " rankup" : "");
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.className = "toast"; }, isRankUp ? 5200 : 3400);
}

function getRankInfo(xp, weightKg = null) {
  const safeXp = Math.max(0, xp);
  const curW = (typeof weightKg === "number" && !isNaN(weightKg)) ? weightKg : getLatestWeight();

  let current = RANK_TIERS[0];
  let next = null;

  for (let i = 1; i < RANK_TIERS.length; i++) {
    const tier = RANK_TIERS[i];
    const xpOk = safeXp >= tier.min;
    const weightOk = tier.maxWeight === null || curW <= tier.maxWeight;
    if (xpOk && weightOk) {
      current = tier;
    } else {
      next = tier;
      break;
    }
  }

  if (!next) {
    return {
      current,
      next: null,
      pct: 100,
      curW,
      xpOk: true,
      weightOk: true,
      isWeightLocked: false,
      weightToLose: 0
    };
  }

  const xpOk = safeXp >= next.min;
  const weightOk = next.maxWeight === null || curW <= next.maxWeight;
  const isWeightLocked = xpOk && !weightOk;
  const weightToLose = next.maxWeight !== null ? Math.max(0, Number((curW - next.maxWeight).toFixed(1))) : 0;

  const span = Math.max(1, next.min - current.min);
  const pct = xpOk
    ? 100
    : Math.min(100, Math.max(0, Math.round(((safeXp - current.min) / span) * 100)));

  return { current, next, pct, curW, xpOk, weightOk, isWeightLocked, weightToLose };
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
function isLogQualifyingForStreak(d, l) {
  if (!l || !l.submitted || l.penaltyLate) return false;
  // For days submitted prior to v3.2 Push/Pull split, trust saved xpAwarded so old exercise IDs don't break streak
  if (d < DEADLINE_22H_EFFECTIVE_DATE && typeof l.xpAwarded === "number") {
    if (l.workout && l.workout.satOptionalRest) return l.xpAwarded > 0;
    return l.xpAwarded >= 35;
  }
  const ev = evaluateDayLog(l, 0);
  return ev.deltaXP > 0 && (ev.passedCount >= 2 || ev.isScheduledRest);
}

function getStreakBeforeDate(dateStr) {
  const dates = Object.keys(state.logs).filter(d => d < dateStr).sort().reverse();
  let streak = 0;
  for (const d of dates) {
    const l = state.logs[d];
    if (isLogQualifyingForStreak(d, l)) streak++;
    else break;
  }
  return streak;
}

function evaluateDayLog(log, streakBeforeOverride = null) {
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
      const e = log.workout.entries[ex.id];
      if (e && e.done) {
        q1DoneCount++;
        totalVolume += getEntryMetrics(e, ex.id).totalVolume;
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
  const cheatTotals = computeCheatTotals(log.nutrition);
  if (log.nutrition.cheatEnabled) {
    kcal += cheatTotals.kcal;
    protein += cheatTotals.protein;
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
  const streakBefore = streakBeforeOverride !== null
    ? streakBeforeOverride
    : getStreakBeforeDate(log.date);
  const streakBonus = streakBefore >= 2 ? 10 : 0;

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
// HERO, COUNTDOWN & 21:00/22:00 DEADLINE ENGINE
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

  const t21 = new Date(now); t21.setHours(REMINDER_HOUR, 0, 0, 0);
  const t22 = new Date(now); t22.setHours(DEADLINE_HOUR, 0, 0, 0);

  if (todayLog.submitted) {
    banner.className = "deadline-banner";
    badge.style.color = "var(--emerald)";
    badge.textContent = "✔ ĐÃ CHỐT SỔ HÔM NAY";
    desc.textContent = "Hệ thống đã ghi nhận dữ liệu ngày hôm nay. Hẹn gặp bạn ngày mai trước 22:00!";
    clock.style.color = "var(--emerald)";
    clock.textContent = "SAFE";
    return;
  }

  if (now < t21) {
    const rem = t21 - now;
    banner.className = "deadline-banner";
    badge.style.color = "var(--cyan)";
    badge.textContent = "⏱ CHỜ NHẮC NHỞ 21:00";
    desc.textContent = "Nhắc 21:00 • Khóa sổ phạt (-50 XP) lúc 22:00 nếu chưa nộp báo cáo.";
    clock.style.color = "#fff";
    clock.textContent = "Còn " + formatMs(rem) + " → 21:00";
  } else if (now >= t21 && now < t22) {
    const rem = t22 - now;
    banner.className = "deadline-banner warning";
    badge.style.color = "#fcd34d";
    badge.textContent = "⚠ CẢNH BÁO 21:00 — SẮP KHÓA SỔ";
    desc.textContent = "Hãy nhập ngay bài tập, thực đơn & bước chân rồi bấm CHỐT SỔ trước 22:00!";
    clock.style.color = "#fcd34d";
    clock.textContent = "KHÓA SỔ SAU " + formatMs(rem);

    if (lastNotified21hDate !== todayISO) {
      lastNotified21hDate = todayISO;
      fireBrowserNotification(
        "[SYSTEM ALERT] Đã 21:00!",
        "Bạn còn dưới 1 tiếng để nhập nhật ký Quest 75KG trước khi bị trừ -50 XP lúc 22:00."
      );
    }
  } else {
    banner.className = "deadline-banner penalty";
    badge.style.color = "#fca5a5";
    badge.textContent = "☠ QUÁ HẠN 22:00 — PENALTY QUEST (-50 XP)";
    desc.textContent = "Đã quá 22:00 không nhập dữ liệu. Hệ thống trừ -50 XP và reset Streak!";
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
      showToast("☠ QUÁ 22:00 KHÔNG NỘP SỔ! Bị phạt -50 XP & Reset Streak.", true);
      fireBrowserNotification("[PENALTY QUEST]", "Bạn đã trễ hạn 22:00. Hệ thống trừ -50 XP.");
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

  const r = getRankInfo(state.xp, curW);
  const orb = document.getElementById("rankOrb");
  orb.className = "rank-orb" + (r.current.monarch ? " monarch" : "");
  document.getElementById("rankText").textContent = r.current.rank;
  document.getElementById("xpValue").textContent = state.xp.toLocaleString();
  document.getElementById("streakBadge").textContent = `🔥 Streak: ${state.streak} ngày`;

  const xpBar = document.getElementById("xpProgressBar");
  xpBar.style.width = `${r.pct}%`;
  xpBar.className = "progress-fill" + (r.isWeightLocked ? " gated" : "");

  const nextEl = document.getElementById("nextRankText");
  if (!r.next) {
    nextEl.style.color = "#e9d5ff";
    nextEl.textContent = "👑 Đạt đỉnh Shadow Monarch (SSS)!";
  } else if (r.isWeightLocked) {
    nextEl.style.color = "#fcd34d";
    nextEl.textContent = `🔒 Khóa ${r.next.rank}: Cần ≤ ${r.next.maxWeight}kg (-${r.weightToLose}kg)`;
  } else if (r.next.maxWeight !== null) {
    nextEl.style.color = r.weightOk ? "#6ee7b7" : "#cbd5e1";
    nextEl.textContent = r.weightOk
      ? `Lên ${r.next.rank}: ${r.next.min.toLocaleString()} XP (✔ ≤${r.next.maxWeight}kg)`
      : `Lên ${r.next.rank}: ${r.next.min.toLocaleString()} XP & ≤${r.next.maxWeight}kg`;
  } else {
    nextEl.style.color = "#cbd5e1";
    nextEl.textContent = `Lên Rank ${r.next.rank}: ${r.next.min.toLocaleString()} XP`;
  }

  document.getElementById("activeTargetsSummary").textContent =
    `Mục tiêu: ≤${state.settings.maxKcal} kcal • ≥${state.settings.targetProtein}g đạm • ≥${state.settings.targetSteps.toLocaleString()} bước`;

  renderRankLadder(r);
}

function renderRankLadder(rankInfo) {
  const tbody = document.getElementById("rankLadderBody");
  if (!tbody) return;
  const r = rankInfo || getRankInfo(state.xp);
  const curIdx = RANK_TIERS.findIndex(t => t.rank === r.current.rank);
  const safeXp = Math.max(0, state.xp);

  tbody.innerHTML = RANK_TIERS.map((tier, idx) => {
    const isUnlocked = idx <= curIdx;
    const isCurrent = idx === curIdx;
    const isNext = r.next && tier.rank === r.next.rank;

    let statusHtml = "";
    if (isCurrent) {
      statusHtml = `<span class="badge badge-violet">★ Rank Hiện Tại</span>`;
    } else if (isUnlocked) {
      statusHtml = `<span class="badge badge-emerald">✔ Đã mở khóa</span>`;
    } else if (isNext && r.isWeightLocked) {
      statusHtml = `<span class="badge badge-amber">🔒 Đủ XP • Chờ ≤${tier.maxWeight}kg</span>`;
    } else if (isNext) {
      statusHtml = `<span class="badge badge-cyan">⏳ Mục tiêu kế tiếp</span>`;
    } else {
      statusHtml = `<span class="small muted">Chưa mở khóa</span>`;
    }

    const weightGateText = tier.maxWeight !== null
      ? `<strong class="mono" style="color:${r.curW <= tier.maxWeight ? "var(--emerald)" : "#fcd34d"};">≤ ${tier.maxWeight.toFixed(1)} kg</strong>`
      : `<span class="muted">Không giới hạn</span>`;

    return `
      <tr class="${isCurrent ? "rank-row-current" : isUnlocked ? "rank-row-unlocked" : ""}">
        <td><span class="rank-tier-badge ${tier.monarch ? "monarch" : ""}">RANK ${tier.rank}</span></td>
        <td class="mono"><strong>${tier.min.toLocaleString()} XP</strong>${safeXp >= tier.min && idx > 0 ? ' <span style="color:var(--emerald);">✔</span>' : ""}</td>
        <td>${weightGateText}</td>
        <td class="small">${tier.title}</td>
        <td>${statusHtml}</td>
      </tr>
    `;
  }).join("");

  const auditEl = document.getElementById("xpAuditSummary");
  if (auditEl) {
    const before = computeXPBeforeDate(getTodayISO());
    auditEl.textContent = before.lastDate
      ? `Tổng XP đến hết hôm qua (${before.lastDate}): ${before.xp.toLocaleString()} XP (${before.countedDays} ngày đã ghi nhận)`
      : `Tổng XP đến hết hôm qua: 0 XP (chưa có ngày nào trước hôm nay)`;
  }
}

// ==========================================================================
// RENDER TAB 1: DAILY QUESTS
// ==========================================================================
function renderRestDaysPills() {
  const wrap = document.getElementById("restDaysPills");
  const isPast = isPastDate(activeDate);
  wrap.innerHTML = "";
  WEEKDAY_META.forEach(item => {
    const isRest = state.settings.restDays.includes(item.dow);
    const btn = document.createElement("button");
    btn.className = "day-pill" + (isRest ? " is-rest" : "");
    btn.textContent = isRest ? `${item.short} (Nghỉ)` : item.short;
    btn.disabled = isPast;
    btn.title = isPast
      ? "Đã khóa ở ngày cũ — quay về hôm nay để chỉnh lịch nghỉ tuần"
      : (isRest ? `Bấm để đặt ${item.short} thành ngày tập` : `Bấm để chọn ${item.short} làm ngày nghỉ cố định (không trừ điểm)`);
    btn.addEventListener("click", () => {
      if (isPastDate(activeDate)) return;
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

function syncSubmitButtonState(log, ev) {
  const submitBtn = document.getElementById("btnSubmitDay");
  if (!submitBtn) return;
  const isPast = isPastDate(log.date);
  const isFuture = isFutureDate(log.date);

  if (isPast) {
    submitBtn.disabled = true;
    submitBtn.className = "btn";
    submitBtn.textContent = "🔒 ĐÃ KHÓA SỔ NGÀY CŨ";
    return;
  }

  if (isFuture) {
    submitBtn.disabled = true;
    submitBtn.className = "btn";
    submitBtn.textContent = "📅 CHƯA TỚI NGÀY NÀY";
    return;
  }

  if (log.penaltyLate && log.submitted) {
    submitBtn.disabled = true;
    submitBtn.className = "btn btn-danger";
    submitBtn.textContent = "🔒 ĐÃ KHÓA PHẠT TRỄ";
    return;
  }

  if (log.submitted) {
    const prevAwarded = Number(log.xpAwarded) || 0;
    const netDelta = ev.deltaXP - prevAwarded;
    if (netDelta === 0) {
      submitBtn.disabled = true;
      submitBtn.className = "btn btn-emerald";
      submitBtn.textContent = "✔ ĐÃ CHỐT SỔ HÔM NAY";
    } else {
      submitBtn.disabled = false;
      submitBtn.className = "btn btn-primary";
      submitBtn.textContent = `↻ CẬP NHẬT SỔ (${netDelta > 0 ? "+" : ""}${netDelta} XP)`;
    }
    return;
  }

  submitBtn.disabled = false;
  submitBtn.className = "btn btn-primary";
  submitBtn.textContent = "✔ XÁC NHẬN & CHỐT SỔ NGÀY";
}

function renderActiveDay() {
  const log = getOrCreateLog(activeDate);
  const isPast = isPastDate(activeDate);
  document.getElementById("activeDateInput").value = activeDate;
  document.getElementById("dayOfWeekBadge").textContent = getVietnameseDow(activeDate);

  const subBadge = document.getElementById("submissionStatusBadge");
  if (log.submitted) {
    subBadge.className = "badge badge-emerald";
    subBadge.textContent = `Đã chốt (${log.xpAwarded >= 0 ? "+" : ""}${log.xpAwarded} XP)`;
  } else if (log.penaltyLate) {
    subBadge.className = "badge badge-red";
    subBadge.textContent = activeDate < DEADLINE_22H_EFFECTIVE_DATE ? "Đã phạt trễ 21h (-50 XP)" : "Đã phạt trễ 22h (-50 XP)";
  } else if (isPast) {
    subBadge.className = "badge badge-red";
    subBadge.textContent = "Chưa chốt (Đã khóa)";
  } else {
    subBadge.className = "badge badge-amber";
    subBadge.textContent = "Chưa chốt sổ";
  }

  // Toggle Past-Day Lock Banner & Submit Button
  const lockBanner = document.getElementById("pastDayLockBanner");
  lockBanner.style.display = isPast ? "flex" : "none";

  syncSubmitButtonState(log, evaluateDayLog(log));

  // Visual Lock Styling on Quest 2 & Quest 3
  document.getElementById("quest2Panel").classList.toggle("panel-locked", isPast);
  document.getElementById("quest3Panel").classList.toggle("panel-locked", isPast);
  document.getElementById("q2LockBadge").style.display = isPast ? "inline-flex" : "none";
  document.getElementById("q3LockBadge").style.display = isPast ? "inline-flex" : "none";

  renderRestDaysPills();
  renderQuest1(log);
  renderQuest2(log);
  renderQuest3(log);
  updateDaySummaryBadges(log);
  renderHistoryStrip();
}

function renderQuest1(log) {
  const isPast = isPastDate(log.date);
  const tplKey = normalizeTemplateKey(log.workout.template, log.date);
  log.workout.template = tplKey;

  const select = document.getElementById("workoutTemplateSelect");
  select.value = tplKey;
  select.disabled = isPast;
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
    document.getElementById("recoveryCheck").disabled = isPast;
    thresholdFooter.innerHTML = `Trạng thái: <strong class="mono" style="color: var(--emerald);">NGÀY NGHỈ TẬP (Miễn trừ Quest 1)</strong>`;
    return;
  }

  recBox.style.display = "none";

  // Saturday Optional Rest UI
  if (tplKey === "T7") {
    satBox.style.display = "block";
    document.getElementById("satOptionalRestCheck").checked = !!log.workout.satOptionalRest;
    document.getElementById("satOptionalRestCheck").disabled = isPast;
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

  function renderSetBoxesHTML(exId, entry) {
    const sets = Array.isArray(entry.setLogs) ? entry.setLogs : [];
    const perSide = isExercisePerSide(exId);
    const mult = perSide ? 2 : 1;
    if (sets.length === 0) {
      return `<div class="small muted">Nhập Số Set ≥ 1 để mở bảng nhập Tạ & Reps từng set.</div>`;
    }
    return `<div class="sets-grid">` + sets.map((s, idx) => {
      const w = Number(s.weight) || 0;
      const r = Number(s.reps) || 0;
      const subVol = Math.round(w * mult * r);
      const isFilled = w > 0 && r > 0;
      const wLabel = perSide
        ? (isPast ? "Tạ/bên (kg) ✎" : "Tạ/bên (kg)")
        : (isPast ? "Tạ tổng (kg) ✎" : "Tạ tổng (kg)");
      return `
        <div class="set-box ${isFilled ? "filled" : ""}" data-set-card="${exId}_${idx}">
          <div class="set-box-hdr">
            <span>SET ${idx + 1}</span>
            <span class="set-box-vol">${perSide ? "×2 = " : "= "}${subVol.toLocaleString()} kg</span>
          </div>
          <div class="set-box-inputs">
            <div class="set-field-wrap">
              <span class="set-field-label ${isPast ? "edit-weight-tag" : ""}">${wLabel}</span>
              <input type="number" step="0.5" min="0" class="set-num-input q1-set-input ${isPast ? "past-weight-editable" : ""}" data-ex="${exId}" data-set-idx="${idx}" data-field="weight" value="${w}" title="${perSide ? "Nhập số kg MỖI BÊN (hệ thống tự ×2 khi tính Volume)" : "Nhập tổng mức tạ (kg)"}" />
            </div>
            <span class="muted mono" style="margin-top: 12px;">×</span>
            <div class="set-field-wrap">
              <span class="set-field-label">${isPast ? "Reps 🔒" : "Reps"}</span>
              <input type="number" step="1" min="0" class="set-num-input q1-set-input" data-ex="${exId}" data-set-idx="${idx}" data-field="reps" value="${r}" ${isPast ? "disabled" : ""} title="${isPast ? "Reps đã khóa ở ngày cũ" : "Nhập số reps"}" />
            </div>
          </div>
        </div>
      `;
    }).join("") + `</div>`;
  }

  let html = `
    <table>
      <thead>
        <tr>
          <th style="width:46px;">Chọn</th>
          <th>Tên Bài Tập</th>
          <th style="width:155px;">Số Set (Mở bảng)</th>
          <th style="width:95px;">Tạ Max</th>
          <th style="width:115px;">Volume</th>
        </tr>
      </thead>
      <tbody>
  `;

  exercisesToRender.forEach(ex => {
    const prev = getLastExerciseStats(ex.id, log.date);
    log.workout.entries[ex.id] = normalizeExerciseEntry(log.workout.entries[ex.id], ex, prev);
    const e = log.workout.entries[ex.id];
    const m = getEntryMetrics(e, ex.id);
    const perSide = m.perSide;

    const rowKey = `${log.date}_${ex.id}`;
    // Default expanded on T2/T3/T4/T6; on T7 expanded if checked or explicitly opened
    if (typeof expandedSetRows[rowKey] !== "boolean") {
      expandedSetRows[rowKey] = (tplKey !== "T7") || !!e.done;
    }
    const isExpanded = !!expandedSetRows[rowKey];

    html += `
      <tr class="${e.done ? "done-row" : ""}" data-main-row="${ex.id}">
        <td><input type="checkbox" class="check-lg q1-check" data-ex="${ex.id}" ${e.done ? "checked" : ""} ${isPast ? "disabled" : ""} title="${isPast ? "Đã khóa ở ngày cũ" : "Đánh dấu hoàn thành"}" /></td>
        <td>
          <strong>${ex.name}</strong>
          <span class="muscle-tag">${ex.muscle}</span>
          <button type="button" class="perside-toggle-btn ${perSide ? "is-perside" : ""}" data-toggle-perside="${ex.id}" ${isPast ? "disabled" : ""} title="${perSide ? "Đang tính nhập kg MỖI BÊN (tự ×2 Volume). Bấm để đổi sang Tổng tạ." : "Đang tính Tổng tạ (×1 Volume). Bấm để đổi sang Nhập mỗi bên (×2 Volume)."}">
            ${perSide ? "×2 mỗi bên" : "Tổng tạ"}
          </button>
          <button type="button" class="set-toggle-btn" data-toggle-sets="${ex.id}">
            ${isExpanded ? "▲ Ẩn" : "▼ Mở"} ${m.setsCount} bảng set
          </button>
        </td>
        <td>
          <div class="set-count-ctrl">
            <button type="button" class="btn btn-sm q1-set-dec" data-ex="${ex.id}" ${isPast ? "disabled" : ""}>-</button>
            <input type="number" step="1" min="0" max="12" class="num-input q1-set-count" data-ex="${ex.id}" value="${m.setsCount}" style="width:54px;" ${isPast ? "disabled" : ""} />
            <button type="button" class="btn btn-sm q1-set-inc" data-ex="${ex.id}" ${isPast ? "disabled" : ""}>+</button>
          </div>
        </td>
        <td class="mono q1-maxw-cell" style="color: #fff;">${formatWeightBadgeText(m.maxWeight, ex.id)}</td>
        <td class="mono q1-vol-cell" style="color: var(--cyan);">${m.totalVolume.toLocaleString()} kg</td>
      </tr>
      <tr class="sets-detail-row ${isExpanded ? "" : "collapsed"}" data-detail-row="${ex.id}">
        <td colspan="5">${renderSetBoxesHTML(ex.id, e)}</td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  container.innerHTML = html;

  function bindSetInputsInDetailRow(exId) {
    const detailRow = container.querySelector(`tr[data-detail-row="${exId}"]`);
    if (!detailRow) return;
    detailRow.querySelectorAll(".q1-set-input").forEach(inp => {
      inp.addEventListener("input", () => {
        const entry = log.workout.entries[exId];
        const idx = parseInt(inp.dataset.setIdx);
        const field = inp.dataset.field;
        if (isPastDate(log.date) && field !== "weight") return;
        if (!entry || !entry.setLogs[idx]) return;
        entry.setLogs[idx][field] = Math.max(0, parseFloat(inp.value) || 0);
        syncEntrySummaryFields(entry, exId);
        saveState();
        if (isPastDate(log.date)) notifyPastWeightSaved(log.date);

        // Inline update set subtotal & main row metrics without losing focus
        const s = entry.setLogs[idx];
        const perSide = isExercisePerSide(exId);
        const subVol = Math.round((Number(s.weight) || 0) * (perSide ? 2 : 1) * (Number(s.reps) || 0));
        const box = inp.closest(".set-box");
        if (box) {
          box.classList.toggle("filled", (Number(s.weight) || 0) > 0 && (Number(s.reps) || 0) > 0);
          box.querySelector(".set-box-vol").textContent = `${perSide ? "×2 = " : "= "}${subVol.toLocaleString()} kg`;
        }
        const m = getEntryMetrics(entry, exId);
        const mainRow = container.querySelector(`tr[data-main-row="${exId}"]`);
        if (mainRow) {
          mainRow.querySelector(".q1-maxw-cell").textContent = formatWeightBadgeText(m.maxWeight, exId);
          mainRow.querySelector(".q1-vol-cell").textContent = `${m.totalVolume.toLocaleString()} kg`;
        }
        updateDaySummaryBadges(log);
      });
    });
  }

  function updateExerciseSetsInPlace(exId, newCount) {
    if (isPastDate(log.date)) return;
    const ex = EXERCISE_CATALOG[exId];
    const entry = log.workout.entries[exId];
    if (!ex || !entry) return;
    resizeEntrySetLogs(entry, newCount, ex);
    const rowKey = `${log.date}_${exId}`;
    expandedSetRows[rowKey] = true; // Auto-open N tables immediately when sets count changes!
    saveState();

    const m = getEntryMetrics(entry, exId);
    const mainRow = container.querySelector(`tr[data-main-row="${exId}"]`);
    const detailRow = container.querySelector(`tr[data-detail-row="${exId}"]`);
    if (mainRow) {
      const inp = mainRow.querySelector(".q1-set-count");
      if (inp && document.activeElement !== inp) inp.value = m.setsCount;
      mainRow.querySelector(".q1-maxw-cell").textContent = formatWeightBadgeText(m.maxWeight, exId);
      mainRow.querySelector(".q1-vol-cell").textContent = `${m.totalVolume.toLocaleString()} kg`;
      const toggleBtn = mainRow.querySelector(".set-toggle-btn");
      if (toggleBtn) toggleBtn.textContent = `▲ Ẩn ${m.setsCount} bảng set`;
    }
    if (detailRow) {
      detailRow.classList.remove("collapsed");
      detailRow.querySelector("td").innerHTML = renderSetBoxesHTML(exId, entry);
      bindSetInputsInDetailRow(exId);
    }
    updateDaySummaryBadges(log);
  }

  exercisesToRender.forEach(ex => bindSetInputsInDetailRow(ex.id));

  container.querySelectorAll(".q1-check").forEach(cb => {
    cb.addEventListener("change", () => {
      if (isPastDate(log.date)) return;
      const exId = cb.dataset.ex;
      log.workout.entries[exId].done = cb.checked;
      if (cb.checked) expandedSetRows[`${log.date}_${exId}`] = true;
      saveState();
      renderQuest1(log);
      updateDaySummaryBadges(log);
    });
  });

  container.querySelectorAll(".perside-toggle-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (isPastDate(log.date)) return;
      const exId = btn.dataset.togglePerside;
      const nextVal = !isExercisePerSide(exId);
      if (!state.settings.perSideOverrides) state.settings.perSideOverrides = {};
      state.settings.perSideOverrides[exId] = nextVal;
      saveState();
      renderQuest1(log);
      updateDaySummaryBadges(log);
      showToast(
        nextVal
          ? `⚖ ${EXERCISE_CATALOG[exId].name}: chuyển sang Nhập kg mỗi bên (tự ×2 Volume).`
          : `⚖ ${EXERCISE_CATALOG[exId].name}: chuyển sang Nhập tổng tạ (×1 Volume).`
      );
    });
  });

  container.querySelectorAll(".set-toggle-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const exId = btn.dataset.toggleSets;
      const rowKey = `${log.date}_${exId}`;
      expandedSetRows[rowKey] = !expandedSetRows[rowKey];
      const detailRow = container.querySelector(`tr[data-detail-row="${exId}"]`);
      const m = getEntryMetrics(log.workout.entries[exId], exId);
      if (detailRow) detailRow.classList.toggle("collapsed", !expandedSetRows[rowKey]);
      btn.textContent = `${expandedSetRows[rowKey] ? "▲ Ẩn" : "▼ Mở"} ${m.setsCount} bảng set`;
    });
  });

  container.querySelectorAll(".q1-set-count").forEach(inp => {
    inp.addEventListener("input", () => {
      const val = parseInt(inp.value);
      if (isNaN(val)) return;
      updateExerciseSetsInPlace(inp.dataset.ex, val);
    });
  });

  container.querySelectorAll(".q1-set-inc").forEach(btn => {
    btn.addEventListener("click", () => {
      const exId = btn.dataset.ex;
      const cur = log.workout.entries[exId]?.setLogs?.length || 0;
      const next = Math.min(12, cur + 1);
      updateExerciseSetsInPlace(exId, next);
      const inp = container.querySelector(`.q1-set-count[data-ex="${exId}"]`);
      if (inp) inp.value = next;
    });
  });

  container.querySelectorAll(".q1-set-dec").forEach(btn => {
    btn.addEventListener("click", () => {
      const exId = btn.dataset.ex;
      const cur = log.workout.entries[exId]?.setLogs?.length || 0;
      const next = Math.max(0, cur - 1);
      updateExerciseSetsInPlace(exId, next);
      const inp = container.querySelector(`.q1-set-count[data-ex="${exId}"]`);
      if (inp) inp.value = next;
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

function formatMacroDecimal(val) {
  const r = Number((Number(val) || 0).toFixed(1));
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

function formatFoodMeta(item, qty) {
  const k = Math.round(qty * item.kcalPerUnit);
  const p = formatMacroDecimal(qty * item.proteinPerUnit);
  if (typeof item.fatPerUnit === "number" && item.fatPerUnit > 0) {
    const f = formatMacroDecimal(qty * item.fatPerUnit);
    return `${k} kcal • ${p}g đạm • ${f}g béo`;
  }
  return `${k} kcal • ${p}g đạm`;
}

function renderQuest2(log) {
  const isPast = isPastDate(log.date);
  document.querySelectorAll("[data-preset]").forEach(b => { b.disabled = isPast; });
  document.getElementById("btnResetFood").disabled = isPast;
  document.getElementById("btnToggleCheat").disabled = isPast;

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
                <button class="btn btn-sm food-minus" data-id="${sub.id}" ${isPast ? "disabled" : ""}>-</button>
                <input type="number" class="num-input food-qty" data-id="${sub.id}" step="${sub.step}" min="0" value="${qty}" ${isPast ? "disabled" : ""} />
                <button class="btn btn-sm food-plus" data-id="${sub.id}" ${isPast ? "disabled" : ""}>+</button>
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
    const hasFat = typeof item.fatPerUnit === "number" && item.fatPerUnit > 0;
    const card = document.createElement("div");
    card.className = "food-card" + (qty > 0 ? " active-food" : "");
    const catTag = item.category === "Tinh bột" ? `<span class="food-cat-tag carb">Tinh bột</span>` : "";
    const unitFatHint = hasFat ? ` (${formatMacroDecimal(item.fatPerUnit)}g béo)` : "";
    const topStyle = hasFat ? ` style="flex-wrap:wrap; row-gap:2px;"` : "";
    card.innerHTML = `
      <div class="food-top"${topStyle}>
        <span class="food-name">${item.name}${catTag}</span>
        <span class="food-meta">${formatFoodMeta(item, qty)}</span>
      </div>
      <div class="food-controls">
        <span class="small muted">Đơn vị: ${item.unit}${unitFatHint}</span>
        <div class="flex-row" style="gap:4px;">
          <button class="btn btn-sm food-minus" data-id="${item.id}" ${isPast ? "disabled" : ""}>-</button>
          <input type="number" class="num-input food-qty" data-id="${item.id}" step="${item.step}" min="0" value="${qty}" ${isPast ? "disabled" : ""} />
          <button class="btn btn-sm food-plus" data-id="${item.id}" ${isPast ? "disabled" : ""}>+</button>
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
      if (isPastDate(log.date)) return;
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
      if (isPastDate(log.date)) return;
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
      if (isPastDate(log.date)) return;
      const item = FOOD_ITEMS.find(f => f.id === btn.dataset.id);
      log.nutrition.foods[item.id] = Math.max(0, Number(((Number(log.nutrition.foods[item.id]) || 0) - item.step).toFixed(2)));
      saveState();
      renderQuest2(log);
      updateDaySummaryBadges(log);
    });
  });

  renderCheatMealUI(log);
}

function renderCheatMealUI(log) {
  const isPast = isPastDate(log.date);
  normalizeCheatNutrition(log.nutrition);
  const cheatBox = document.getElementById("cheatMealSection");
  cheatBox.style.display = log.nutrition.cheatEnabled ? "block" : "none";
  document.getElementById("cheatEnabledCheck").checked = !!log.nutrition.cheatEnabled;
  document.getElementById("cheatEnabledCheck").disabled = isPast;
  document.getElementById("btnResetCheatMenu").disabled = isPast;
  document.getElementById("cheatTimingSelect").value = log.nutrition.cheatTiming || "lunch";
  document.getElementById("cheatTimingSelect").disabled = isPast;
  document.getElementById("cheatCustomKcalInput").value = log.nutrition.cheatCustomKcal || 0;
  document.getElementById("cheatCustomKcalInput").disabled = isPast;
  document.getElementById("cheatCustomProteinInput").value = log.nutrition.cheatCustomProtein || 0;
  document.getElementById("cheatCustomProteinInput").disabled = isPast;
  document.getElementById("btnDrinkMinus").disabled = isPast;
  document.getElementById("btnDrinkPlus").disabled = isPast;
  document.getElementById("cheatDrinkQtyInput").disabled = isPast;

  const totals = computeCheatTotals(log.nutrition);
  document.getElementById("cheatSubtotalBadge").textContent =
    `Tổng Cheat: ${totals.kcal.toLocaleString()} kcal • ${totals.protein}g đạm`;

  // Render menu items
  const menuGrid = document.getElementById("cheatMenuGrid");
  menuGrid.innerHTML = "";
  CHEAT_MENU_ITEMS.forEach(item => {
    const qty = Number(log.nutrition.cheatItems[item.id]) || 0;
    const itemKcal = Math.round(qty * item.kcalPerUnit);
    const itemProt = Math.round(qty * item.proteinPerUnit);
    const card = document.createElement("div");
    card.className = "cheat-item-card" + (qty > 0 ? " active-cheat" : "");
    card.innerHTML = `
      <div>
        <div class="food-top">
          <span class="food-name" style="color: #fef3c7;">${item.name}</span>
          <span class="food-meta" style="color: #fcd34d;">${itemKcal} kcal • ${itemProt}g đạm</span>
        </div>
        <div class="small muted" style="font-size: 11px; margin-top: 2px;">${item.desc}</div>
      </div>
      <div class="food-controls">
        <span class="small muted mono">${item.kcalPerUnit} kcal / ${item.unit}</span>
        <div class="flex-row" style="gap:4px;">
          <button type="button" class="btn btn-sm cm-minus" data-id="${item.id}" ${isPast ? "disabled" : ""}>-</button>
          <input type="number" class="num-input cm-qty" data-id="${item.id}" step="${item.step}" min="0" value="${qty}" style="width:62px;" ${isPast ? "disabled" : ""} />
          <button type="button" class="btn btn-sm cm-plus" data-id="${item.id}" ${isPast ? "disabled" : ""}>+</button>
        </div>
      </div>
    `;
    menuGrid.appendChild(card);
  });

  menuGrid.querySelectorAll(".cm-plus").forEach(btn => {
    btn.addEventListener("click", () => {
      if (isPastDate(log.date)) return;
      const item = CHEAT_MENU_ITEMS.find(i => i.id === btn.dataset.id);
      log.nutrition.cheatItems[item.id] = Number(((Number(log.nutrition.cheatItems[item.id]) || 0) + item.step).toFixed(2));
      saveState();
      renderCheatMealUI(log);
      updateDaySummaryBadges(log);
    });
  });

  menuGrid.querySelectorAll(".cm-minus").forEach(btn => {
    btn.addEventListener("click", () => {
      if (isPastDate(log.date)) return;
      const item = CHEAT_MENU_ITEMS.find(i => i.id === btn.dataset.id);
      log.nutrition.cheatItems[item.id] = Math.max(0, Number(((Number(log.nutrition.cheatItems[item.id]) || 0) - item.step).toFixed(2)));
      saveState();
      renderCheatMealUI(log);
      updateDaySummaryBadges(log);
    });
  });

  menuGrid.querySelectorAll(".cm-qty").forEach(inp => {
    inp.addEventListener("input", () => {
      if (isPastDate(log.date)) return;
      const item = CHEAT_MENU_ITEMS.find(i => i.id === inp.dataset.id);
      const val = Math.max(0, parseFloat(inp.value) || 0);
      log.nutrition.cheatItems[item.id] = val;
      saveState();
      const card = inp.closest(".cheat-item-card");
      if (card) {
        card.classList.toggle("active-cheat", val > 0);
        card.querySelector(".food-meta").textContent =
          `${Math.round(val * item.kcalPerUnit)} kcal • ${Math.round(val * item.proteinPerUnit)}g đạm`;
      }
      const t = computeCheatTotals(log.nutrition);
      document.getElementById("cheatSubtotalBadge").textContent =
        `Tổng Cheat: ${t.kcal.toLocaleString()} kcal • ${t.protein}g đạm`;
      updateDaySummaryBadges(log);
    });
  });

  // Render optional drink pills
  const drinkWrap = document.getElementById("cheatDrinkPills");
  drinkWrap.innerHTML = "";
  const curDrink = log.nutrition.cheatDrink || "none";
  CHEAT_DRINKS.forEach(drink => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "drink-pill" + (curDrink === drink.id ? " active" : "");
    btn.disabled = isPast;
    btn.textContent = drink.kcal > 0 ? `${drink.name} (+${drink.kcal} kcal)` : `${drink.name} (0 kcal)`;
    btn.addEventListener("click", () => {
      if (isPastDate(log.date)) return;
      log.nutrition.cheatDrink = drink.id;
      if (drink.id !== "none" && (!log.nutrition.cheatDrinkQty || log.nutrition.cheatDrinkQty < 1)) {
        log.nutrition.cheatDrinkQty = 1;
      }
      saveState();
      renderCheatMealUI(log);
      updateDaySummaryBadges(log);
    });
    drinkWrap.appendChild(btn);
  });

  const qtyWrap = document.getElementById("cheatDrinkQtyWrap");
  if (curDrink !== "none") {
    qtyWrap.style.display = "flex";
    document.getElementById("cheatDrinkQtyInput").value = log.nutrition.cheatDrinkQty || 1;
  } else {
    qtyWrap.style.display = "none";
  }
}

function updateFoodCardMeta(card, foodId, qty) {
  const item = FOOD_ITEMS.find(f => f.id === foodId);
  if (!card || !item) return;
  card.classList.toggle("active-food", qty > 0);
  card.querySelector(".food-meta").textContent = formatFoodMeta(item, qty);
}

function renderQuest3(log) {
  const isPast = isPastDate(log.date);
  const inp = document.getElementById("stepsInput");
  inp.value = log.steps || 0;
  inp.disabled = isPast;
  document.querySelectorAll("[data-add-steps], [data-set-steps]").forEach(btn => {
    btn.disabled = isPast;
  });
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
  if (isPastDate(log.date)) {
    preview.textContent = `🔒 Ngày cũ (${log.date}) • Chỉ chỉnh Mức Tạ (Không đổi XP)`;
    preview.style.color = "var(--text-muted)";
  } else if (ev.isSatOptionalRest) {
    preview.textContent = `${ev.satPenaltyLabel} → ${ev.deltaXP >= 0 ? "+" : ""}${ev.deltaXP} XP`;
    preview.style.color = ev.deltaXP < 0 ? "var(--red)" : "#fcd34d";
  } else if (ev.isScheduledRest) {
    preview.textContent = `Ngày nghỉ tập (Q2+Q3) → ${ev.deltaXP >= 0 ? "+" : ""}${ev.deltaXP} XP`;
    preview.style.color = "var(--emerald)";
  } else {
    preview.textContent = `Hoàn thành ${ev.passedCount}/3 Quest → ${ev.deltaXP >= 0 ? "+" : ""}${ev.deltaXP} XP`;
    preview.style.color = ev.deltaXP < 0 ? "var(--red)" : "var(--cyan)";
  }

  if (isFutureDate(log.date)) {
    preview.textContent = `📅 Ngày tương lai (${log.date}) • Chưa thể chốt sổ`;
    preview.style.color = "var(--text-muted)";
  } else if (!isPastDate(log.date) && log.submitted && !log.penaltyLate) {
    const prevAwarded = Number(log.xpAwarded) || 0;
    const netDelta = ev.deltaXP - prevAwarded;
    preview.textContent = netDelta === 0
      ? `✔ Đã chốt hôm nay (${prevAwarded >= 0 ? "+" : ""}${prevAwarded} XP) • Không có thay đổi`
      : `↻ Đã chốt (${prevAwarded >= 0 ? "+" : ""}${prevAwarded} XP) • Thay đổi mới: ${netDelta > 0 ? "+" : ""}${netDelta} XP`;
    preview.style.color = netDelta === 0 ? "var(--emerald)" : "#fcd34d";
  }

  syncSubmitButtonState(log, ev);
}

function submitActiveDay() {
  if (isPastDate(activeDate)) {
    showToast("🔒 Ngày cũ đã khóa sổ! Bạn chỉ được chỉnh Mức Tạ (kg) ở Quest 01 (tự lưu).", true);
    return;
  }
  if (isFutureDate(activeDate)) {
    showToast("📅 Chưa tới ngày này nên chưa thể chốt sổ và cộng XP!", true);
    return;
  }

  const log = getOrCreateLog(activeDate);
  const ev = evaluateDayLog(log);

  if (log.penaltyLate) {
    const alreadySubmitted = !!log.submitted;
    log.submitted = true;
    saveState();
    renderHero();
    renderActiveDay();
    showToast(
      alreadySubmitted
        ? "🔒 Hôm nay đã lưu dữ liệu bù và khóa phạt trễ."
        : `Đã lưu dữ liệu bù, nhưng phạt trễ ${log.date < DEADLINE_22H_EFFECTIVE_DATE ? "21:00" : "22:00"} (-50 XP) vẫn giữ nguyên.`,
      true
    );
    return;
  }

  const wasSubmitted = !!log.submitted;
  const prevAwarded = wasSubmitted ? (Number(log.xpAwarded) || 0) : 0;
  const netDelta = ev.deltaXP - prevAwarded;

  // Idempotent guard: already submitted & score unchanged -> never add XP or re-announce
  if (wasSubmitted && netDelta === 0) {
    syncSubmitButtonState(log, ev);
    showToast(`✔ Sổ hôm nay đã chốt rồi (${prevAwarded >= 0 ? "+" : ""}${prevAwarded} XP), không cộng thêm.`);
    return;
  }

  const prevRankIdx = RANK_TIERS.findIndex(t => t.rank === getRankInfo(state.xp).current.rank);
  const oldXp = Number(state.xp) || 0;
  const newXp = Math.max(0, oldXp + netDelta);
  const appliedDelta = newXp - oldXp;

  state.xp = newXp;
  log.submitted = true;
  log.xpAwarded = wasSubmitted ? (prevAwarded + appliedDelta) : appliedDelta;
  state.streak = recalculateStreak();

  const afterRank = getRankInfo(state.xp);
  const newRankIdx = RANK_TIERS.findIndex(t => t.rank === afterRank.current.rank);
  const didRankUp = newRankIdx > prevRankIdx;

  if (didRankUp) {
    showToast(`👑 THĂNG CẤP THÀNH CÔNG! Chúc mừng Hunter đạt RANK ${afterRank.current.rank} (${state.xp.toLocaleString()} XP)!`, false, true);
  } else if (wasSubmitted) {
    showToast(`↻ Đã cập nhật sổ hôm nay (chênh lệch: ${appliedDelta >= 0 ? "+" : ""}${appliedDelta} XP • tổng ngày ${log.xpAwarded >= 0 ? "+" : ""}${log.xpAwarded} XP).`, appliedDelta < 0);
  } else if (ev.isSatOptionalRest) {
    showToast(`🛌 Chốt sổ Nghỉ T7 (${ev.satPenaltyLabel}): ${log.xpAwarded >= 0 ? "+" : ""}${log.xpAwarded} XP`, log.xpAwarded < 0);
  } else if (ev.isScheduledRest) {
    showToast(`🛌 Chốt sổ Ngày Nghỉ Tập (không trừ điểm): +${log.xpAwarded} XP`);
  } else if (ev.passedCount === 3) {
    const lockNote = afterRank.isWeightLocked ? ` • 🔒 Chờ ≤${afterRank.next.maxWeight}kg để lên ${afterRank.next.rank}` : "";
    showToast(`⚔ HOÀN THÀNH 3/3 QUEST! +${log.xpAwarded} XP • Streak ${state.streak} ngày!${lockNote}`);
  } else if (ev.passedCount > 0) {
    showToast(`✔ Đã chốt sổ (${ev.passedCount}/3 Quest): +${log.xpAwarded} XP`);
  } else {
    state.streak = 0;
    showToast(`☠ PENALTY QUEST (0/3 mục tiêu)! Bị trừ ${log.xpAwarded} XP & mất Streak.`, true);
  }

  saveState();
  renderHero();
  renderActiveDay();
  updateTimers();
}

function recalculateStreak(skipDate = null) {
  const dates = Object.keys(state.logs).sort().reverse();
  let streak = 0;
  for (const d of dates) {
    if (skipDate && d === skipDate) continue;
    const l = state.logs[d];
    if (isLogQualifyingForStreak(d, l)) streak++;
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
        const m = getEntryMetrics(e, ex.id);
        if (m.maxWeight > maxW) maxW = m.maxWeight;
        if (m.totalVolume > maxVol) maxVol = m.totalVolume;
        lastStr = `${m.detailStr} (${d.slice(5)})`;
      }
    });
    const perSide = isExercisePerSide(ex.id);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${ex.name}</strong> <span class="muscle-tag">${ex.muscle}</span>${perSide ? ' <span class="muscle-tag" style="color:#6ee7b7; border-color:rgba(16,185,129,0.4); background:rgba(16,185,129,0.12);">×2 bên</span>' : ""}</td>
      <td class="mono" style="color: var(--cyan);">${formatWeightBadgeText(maxW, ex.id)}</td>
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

  const perSide = isExercisePerSide(exId);
  dates.forEach(d => {
    const e = state.logs[d]?.workout?.entries?.[exId];
    if (e && e.done) {
      const m = getEntryMetrics(e, exId);
      labels.push(d.slice(5));
      weights.push(m.maxWeight);
      volumes.push(m.totalVolume);
    }
  });

  strengthChartInst = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels.length ? labels : ["Chưa có dữ liệu"],
      datasets: [
        {
          type: "line",
          label: perSide ? "Mức tạ mỗi bên (kg)" : "Mức tạ tổng (kg)",
          data: weights.length ? weights : [0],
          borderColor: "#38bdf8",
          borderWidth: 2.5,
          yAxisID: "y",
          tension: 0.25
        },
        {
          type: "bar",
          label: perSide ? "Volume tổng (kg, đã ×2)" : "Volume tổng (kg)",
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
- Rank hiện tại: ${r.current.rank} (${state.xp} XP, Streak ${state.streak} ngày)${r.next ? ` • Mục tiêu kế tiếp: Rank ${r.next.rank} (${r.next.min} XP${r.next.maxWeight !== null ? ` + cân nặng ≤ ${r.next.maxWeight}kg` : ""})` : " • Đã đạt đỉnh SSS"}.
- Thông số đang áp dụng: Trần ${state.settings.maxKcal} kcal/ngày, Đạm ≥${state.settings.targetProtein}g, Bước chân ≥${state.settings.targetSteps}.
- Thống kê 7 ngày qua (${w7.loggedDays} ngày nộp): Calo TB ${w7.avgKcal}, Đạm TB ${w7.avgProt}g, Bước TB ${w7.avgSteps}, Tỉ lệ tập đạt ${w7.workoutRate}%, Cheat Meal ${w7.cheats} bữa, Biến động cân ${w7.weightDelta ?? "chưa đủ"} kg.
- Thống kê 30 ngày qua (${w30.loggedDays} ngày nộp): Calo TB ${w30.avgKcal}, Đạm TB ${w30.avgProt}g, Bước TB ${w30.avgSteps}, Biến động cân ${w30.weightDelta ?? "chưa đủ"} kg.`;
}

const AI_PROVIDER_PRESETS = {
  gemini: {
    name: "Google Gemini",
    protocol: "gemini",
    defaultModel: "gemini-2.5-flash",
    fallbackModels: ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-2.0-flash"],
    defaultUrl: "https://generativelanguage.googleapis.com/v1beta",
    requiresKey: true
  },
  openai: {
    name: "OpenAI (ChatGPT)",
    protocol: "openai",
    defaultModel: "gpt-4o-mini",
    defaultUrl: "https://api.openai.com/v1/chat/completions",
    requiresKey: true
  },
  anthropic: {
    name: "Anthropic Claude",
    protocol: "anthropic",
    defaultModel: "claude-3-5-haiku-latest",
    defaultUrl: "https://api.anthropic.com/v1/messages",
    requiresKey: true
  },
  openrouter: {
    name: "OpenRouter",
    protocol: "openai",
    defaultModel: "google/gemini-2.5-flash",
    defaultUrl: "https://openrouter.ai/api/v1/chat/completions",
    requiresKey: true
  },
  groq: {
    name: "Groq",
    protocol: "openai",
    defaultModel: "llama-3.3-70b-versatile",
    defaultUrl: "https://api.groq.com/openai/v1/chat/completions",
    requiresKey: true
  },
  deepseek: {
    name: "DeepSeek",
    protocol: "openai",
    defaultModel: "deepseek-chat",
    defaultUrl: "https://api.deepseek.com/chat/completions",
    requiresKey: true
  },
  xai: {
    name: "xAI (Grok)",
    protocol: "openai",
    defaultModel: "grok-3-mini",
    defaultUrl: "https://api.x.ai/v1/chat/completions",
    requiresKey: true
  },
  mistral: {
    name: "Mistral AI",
    protocol: "openai",
    defaultModel: "mistral-small-latest",
    defaultUrl: "https://api.mistral.ai/v1/chat/completions",
    requiresKey: true
  },
  custom: {
    name: "Custom / Ollama (OpenAI-Compatible)",
    protocol: "openai",
    defaultModel: "llama3.2",
    defaultUrl: "http://localhost:11434/v1/chat/completions",
    requiresKey: false
  }
};

let aiChatHistory = [];

function detectProviderKey(apiKey, selectedProvider, customUrl) {
  const sel = (selectedProvider || "auto").trim();
  if (sel !== "auto" && AI_PROVIDER_PRESETS[sel]) return sel;

  const key = (apiKey || "").trim();
  const url = (customUrl || "").trim().toLowerCase();

  if (key.startsWith("AIza")) return "gemini";
  if (key.startsWith("sk-ant-")) return "anthropic";
  if (key.startsWith("sk-or-")) return "openrouter";
  if (key.startsWith("gsk_")) return "groq";
  if (key.startsWith("xai-")) return "xai";

  if (url) {
    if (url.includes("generativelanguage.googleapis.com")) return "gemini";
    if (url.includes("anthropic.com")) return "anthropic";
    if (url.includes("openrouter.ai")) return "openrouter";
    if (url.includes("api.groq.com")) return "groq";
    if (url.includes("deepseek.com")) return "deepseek";
    if (url.includes("api.x.ai")) return "xai";
    if (url.includes("mistral.ai")) return "mistral";
    if (url.includes("api.openai.com")) return "openai";
    return "custom";
  }

  if (key.startsWith("sk-")) return "openai";
  return key ? "openai" : "custom";
}

function normalizeOpenAICompletionsUrl(rawUrl, fallbackUrl) {
  let u = (rawUrl || fallbackUrl || "").trim();
  if (!u) return fallbackUrl;
  u = u.replace(/\/+$/, "");
  if (u.endsWith("/chat/completions") || u.endsWith("/completions")) return u;
  if (u.endsWith("/v1")) return u + "/chat/completions";
  // e.g. https://api.deepseek.com or http://localhost:11434/v1
  if (u.includes("api.deepseek.com")) return u + "/chat/completions";
  return u + "/v1/chat/completions";
}

async function callGeminiProtocol({ apiKey, modelInput, baseUrl, systemPrompt, messages }) {
  const base = (baseUrl || AI_PROVIDER_PRESETS.gemini.defaultUrl).trim().replace(/\/+$/, "");
  const modelsToTry = modelInput
    ? [modelInput]
    : AI_PROVIDER_PRESETS.gemini.fallbackModels;

  const contents = messages.map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }]
  }));

  let lastError = "Không nhận được phản hồi từ Google Gemini.";
  for (const model of modelsToTry) {
    const resp = await fetch(
      `${base}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents
        })
      }
    );
    const data = await resp.json().catch(() => ({}));
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (reply) {
      return { ok: true, providerName: "Google Gemini", model, reply };
    }
    lastError = data?.error?.message || `HTTP ${resp.status}`;
    const lowerErr = lastError.toLowerCase();
    const isModelUnavailable =
      !modelInput &&
      (resp.status === 404 || lowerErr.includes("no longer available") || lowerErr.includes("not found") || lowerErr.includes("not supported"));
    if (!isModelUnavailable) {
      return { ok: false, error: lastError };
    }
  }
  return { ok: false, error: lastError };
}

async function callAnthropicProtocol({ apiKey, modelInput, baseUrl, systemPrompt, messages }) {
  const endpoint = (baseUrl || AI_PROVIDER_PRESETS.anthropic.defaultUrl).trim();
  const model = modelInput || AI_PROVIDER_PRESETS.anthropic.defaultModel;

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content
      }))
    })
  });

  const data = await resp.json().catch(() => ({}));
  const reply = data?.content?.[0]?.text;
  if (reply) {
    return { ok: true, providerName: "Anthropic Claude", model, reply };
  }
  const errMsg = data?.error?.message || `HTTP ${resp.status}`;
  return { ok: false, error: errMsg };
}

async function callOpenAIProtocol({ providerKey, apiKey, modelInput, baseUrl, systemPrompt, messages }) {
  const preset = AI_PROVIDER_PRESETS[providerKey] || AI_PROVIDER_PRESETS.openai;
  const endpoint = normalizeOpenAICompletionsUrl(baseUrl, preset.defaultUrl);
  const model = modelInput || preset.defaultModel;

  const headers = { "Content-Type": "application/json" };
  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
  }
  if (providerKey === "openrouter") {
    headers["HTTP-Referer"] = window.location.origin || "https://github.com";
    headers["X-Title"] = "SYSTEM QUEST 75KG";
  }

  const fullMessages = [
    { role: "system", content: systemPrompt },
    ...messages.map(m => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content
    }))
  ];

  const resp = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      messages: fullMessages,
      temperature: 0.6
    })
  });

  const data = await resp.json().catch(() => ({}));
  const reply = data?.choices?.[0]?.message?.content;
  if (reply) {
    return { ok: true, providerName: preset.name, model, reply };
  }
  const errMsg = data?.error?.message || data?.message || `HTTP ${resp.status}`;
  return { ok: false, error: errMsg };
}

async function dispatchUniversalAI(userPrompt, overrideMessages = null) {
  const apiKey = (state.settings.aiApiKey || state.settings.geminiApiKey || "").trim();
  const selectedProvider = state.settings.aiProvider || "auto";
  const modelInput = (state.settings.aiModel || "").trim();
  const baseUrl = (state.settings.aiBaseUrl || "").trim();

  const resolvedProviderKey = detectProviderKey(apiKey, selectedProvider, baseUrl);
  const preset = AI_PROVIDER_PRESETS[resolvedProviderKey] || AI_PROVIDER_PRESETS.openai;

  if (!apiKey && preset.requiresKey && !baseUrl) {
    return { configured: false };
  }

  const systemPrompt = `Bạn là AI Coach của hệ thống giảm cân phong cách Solo Leveling. Trả lời ngắn gọn, sắc bén, thực tế bằng tiếng Việt dựa trên dữ liệu thực tế của người dùng:

${buildSystemContextPrompt()}`;
  const messages = overrideMessages || [...aiChatHistory.slice(-6), { role: "user", content: userPrompt }];

  if (preset.protocol === "gemini") {
    return { configured: true, ...(await callGeminiProtocol({ apiKey, modelInput, baseUrl, systemPrompt, messages })) };
  }
  if (preset.protocol === "anthropic") {
    return { configured: true, ...(await callAnthropicProtocol({ apiKey, modelInput, baseUrl, systemPrompt, messages })) };
  }
  return {
    configured: true,
    ...(await callOpenAIProtocol({ providerKey: resolvedProviderKey, apiKey, modelInput, baseUrl, systemPrompt, messages }))
  };
}

function updateAIDetectedHint() {
  const keyVal = document.getElementById("aiApiKeyInput")?.value || "";
  const provVal = document.getElementById("aiProviderSelect")?.value || "auto";
  const urlVal = document.getElementById("aiBaseUrlInput")?.value || "";
  const detected = detectProviderKey(keyVal, provVal, urlVal);
  const preset = AI_PROVIDER_PRESETS[detected];
  const hintEl = document.getElementById("aiDetectedHint");
  const urlInput = document.getElementById("aiBaseUrlInput");
  const modelInput = document.getElementById("aiModelInput");

  if (preset) {
    if (urlInput && !urlInput.value.trim()) {
      urlInput.placeholder = `Mặc định: ${preset.defaultUrl}`;
    }
    if (modelInput && !modelInput.value.trim()) {
      modelInput.placeholder = `Mặc định: ${preset.defaultModel}`;
    }
    if (hintEl) {
      hintEl.textContent = provVal === "auto"
        ? `Tự nhận diện: ${preset.name} (Model mặc định: ${preset.defaultModel})`
        : `Đã chọn: ${preset.name} (Model mặc định: ${preset.defaultModel})`;
    }
  }
}

async function handleAIChat() {
  const input = document.getElementById("aiUserInput");
  const msg = input.value.trim();
  if (!msg) return;
  input.value = "";

  const logEl = document.getElementById("aiChatLog");
  appendAIMsg(msg, "user");

  const apiKey = (state.settings.aiApiKey || state.settings.geminiApiKey || "").trim();
  const baseUrl = (state.settings.aiBaseUrl || "").trim();
  const resolvedKey = detectProviderKey(apiKey, state.settings.aiProvider, baseUrl);
  const preset = AI_PROVIDER_PRESETS[resolvedKey] || AI_PROVIDER_PRESETS.openai;

  if (apiKey || (!preset.requiresKey && baseUrl)) {
    const thinking = appendAIMsg(`[SYSTEM CORE] Đang kết nối ${preset.name} phân tích dữ liệu của bạn...`, "sys");
    try {
      const res = await dispatchUniversalAI(msg);
      if (res.ok) {
        thinking.textContent = res.reply;
        aiChatHistory.push({ role: "user", content: msg });
        aiChatHistory.push({ role: "assistant", content: res.reply });
        if (aiChatHistory.length > 12) aiChatHistory = aiChatHistory.slice(-12);
        const badge = document.getElementById("aiModeBadge");
        if (badge) badge.textContent = `✔ ${res.providerName} (${res.model})`;
        logEl.scrollTop = logEl.scrollHeight;
        return;
      } else {
        thinking.textContent = `[LỖI API — ${preset.name}] ${res.error}
Chuyển sang chế độ tư vấn nội bộ:

` + localSmartCoach(msg);
        logEl.scrollTop = logEl.scrollHeight;
        return;
      }
    } catch (err) {
      const corsHint = err.message.toLowerCase().includes("fetch")
        ? "\n(Lưu ý: Nếu chạy Ollama/Local hoặc proxy riêng, hãy bật CORS trên server đó.)"
        : "";
      thinking.textContent = `[OFFLINE / LỖI MẠNG] Không kết nối được ${preset.name} (${err.message}).${corsHint}

` + localSmartCoach(msg);
      logEl.scrollTop = logEl.scrollHeight;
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
    return `[CHẾ ĐỘ CHẠY DEADLINE IT]\n• Khi quá bận, bạn chỉ cần hoàn thành tối thiểu 75% số bài (hoặc 5 bài thân trên vào T7) trong 35–40 phút.\n• Nếu bận vào Thứ 7, có thể tick "Nghỉ tập Thứ 7 tùy chọn" (nghỉ lẻ chỉ trừ 1/3 điểm, tránh nghỉ 2 T7 liên tiếp vì sẽ trừ 1/2 điểm).\n• Quan trọng nhất: Chốt sổ trước 22:00 để không bị phạt -50 XP!`;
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
    "UID:quest-75kg-daily-21h@system-tracker",
    "DTSTAMP:20261221T140000Z",
    "DTSTART;TZID=Asia/Ho_Chi_Minh:20261221T210000",
    "DTEND;TZID=Asia/Ho_Chi_Minh:20261221T211500",
    "RRULE:FREQ=DAILY;UNTIL=20271203T235959Z",
    "SUMMARY:[SYSTEM] Chốt sổ Quest 75KG trước 22:00 (-50 XP nếu trễ!)",
    "DESCRIPTION:Nhập bài tập thân trên, thực đơn calo/đạm và số bước chân (6000-8000 bước) vào SYSTEM // QUEST 75KG trước 22:00 để giữ Streak và tránh Penalty Quest (-50 XP).",
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:[SYSTEM ALERT] Đã 21:00! Chốt sổ Quest 75KG trước 22:00!",
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:PT45M",
    "ACTION:DISPLAY",
    "DESCRIPTION:[CẢNH BÁO CUỐI] Còn 15 phút nữa khóa sổ 22:00 (-50 XP)!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "quest-75kg-daily-21h.ics";
  a.click();
  URL.revokeObjectURL(url);
  showToast("📅 Đã tải file lịch .ICS! Mở file trên điện thoại để thêm chuông 21:00 hàng ngày (hạn 22:00).");
}

// ==========================================================================
// INITIALIZATION & EVENT WIRING
// ==========================================================================
function initApp() {
  // Rank Ladder Drawer Toggle
  document.getElementById("btnToggleRankLadder").addEventListener("click", () => {
    const panel = document.getElementById("rankLadderPanel");
    const isHidden = panel.style.display === "none";
    panel.style.display = isHidden ? "block" : "none";
    if (isHidden) renderRankLadder();
  });

  document.getElementById("btnCloseRankLadder").addEventListener("click", () => {
    document.getElementById("rankLadderPanel").style.display = "none";
  });

  document.getElementById("btnResetXPToYesterday").addEventListener("click", () => {
    const todayISO = getTodayISO();
    const before = computeXPBeforeDate(todayISO);
    const now = new Date();
    const t22 = new Date(now);
    t22.setHours(DEADLINE_HOUR, 0, 0, 0);
    const isAfterDeadline = now >= t22;

    const msg =
      `Reset tổng XP về cuối ngày hôm qua${before.lastDate ? ` (${before.lastDate})` : ""}?\n\n` +
      `• XP hiện tại: ${(Number(state.xp) || 0).toLocaleString()} XP\n` +
      `• XP sau khi reset: ${before.xp.toLocaleString()} XP\n` +
      `• Toàn bộ bài tập, đồ ăn, bước chân hôm nay vẫn giữ nguyên — trạng thái hôm nay chuyển về chưa chốt để bạn bấm xác nhận lại 1 lần.` +
      (isAfterDeadline ? `\n\n(Lưu ý: Hiện đã qua ${DEADLINE_HOUR}:00, hệ thống sẽ tạm giữ chưa phạt lại ngay trong hôm nay để bạn chốt bù.)` : "");

    if (!confirm(msg)) return;

    const info = resetStateXPToBeforeDate(todayISO, isAfterDeadline);
    saveState();
    renderHero();
    renderActiveDay();
    updateTimers();
    showToast(
      `↺ Đã reset XP về mốc cuối ngày hôm qua: ${info.oldXp.toLocaleString()} → ${info.newXp.toLocaleString()} XP • Streak ${info.streak} ngày!`,
      false,
      true
    );
  });

  document.getElementById("btnEditXPManual").addEventListener("click", () => {
    const raw = prompt("Nhập tổng XP hiện tại bạn muốn đặt (số nguyên ≥ 0):", String(state.xp || 0));
    if (raw === null) return;
    const cleaned = raw.replace(/[.,\s]/g, "");
    const val = parseInt(cleaned, 10);
    if (isNaN(val) || val < 0) {
      showToast("Vui lòng nhập số XP hợp lệ (số nguyên ≥ 0).", true);
      return;
    }
    const oldXp = Number(state.xp) || 0;
    state.xp = val;
    saveState();
    renderHero();
    renderActiveDay();
    showToast(`✎ Đã cập nhật tổng XP: ${oldXp.toLocaleString()} → ${val.toLocaleString()} XP.`);
  });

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

  // Active Date Change & Back to Today
  document.getElementById("activeDateInput").addEventListener("change", e => {
    if (e.target.value) {
      activeDate = e.target.value;
      renderActiveDay();
    }
  });

  document.getElementById("btnBackToToday").addEventListener("click", () => {
    activeDate = getTodayISO();
    renderActiveDay();
    showToast("↩ Đã quay về ngày hôm nay!");
  });

  // Workout template change
  document.getElementById("workoutTemplateSelect").addEventListener("change", e => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.workout.template = e.target.value;
    if (e.target.value !== "T7") log.workout.satOptionalRest = false;
    saveState();
    renderQuest1(log);
    updateDaySummaryBadges(log);
  });

  // Saturday Optional Rest Check
  document.getElementById("satOptionalRestCheck").addEventListener("change", e => {
    if (isPastDate(activeDate)) return;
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
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.workout.recoveryDone = e.target.checked;
    saveState();
    updateDaySummaryBadges(log);
  });

  // Meal Presets
  document.querySelectorAll("[data-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (isPastDate(activeDate)) return;
      const log = getOrCreateLog(activeDate);
      log.nutrition.foods = { ...MEAL_PRESETS[btn.dataset.preset] };
      saveState();
      renderQuest2(log);
      updateDaySummaryBadges(log);
      showToast(`🍱 Đã nạp ${btn.textContent}!`);
    });
  });

  document.getElementById("btnResetFood").addEventListener("click", () => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    FOOD_ITEMS.forEach(f => { log.nutrition.foods[f.id] = 0; });
    log.nutrition.cheatEnabled = false;
    log.nutrition.cheatItems = createEmptyCheatItemsMap();
    log.nutrition.cheatDrink = "none";
    log.nutrition.cheatDrinkQty = 1;
    log.nutrition.cheatCustomKcal = 0;
    log.nutrition.cheatCustomProtein = 0;
    saveState();
    renderQuest2(log);
    updateDaySummaryBadges(log);
  });

  // Cheat Meal controls (v2.3 menu builder)
  document.getElementById("btnToggleCheat").addEventListener("click", () => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatEnabled = !log.nutrition.cheatEnabled;
    saveState();
    renderQuest2(log);
    updateDaySummaryBadges(log);
  });

  document.getElementById("cheatEnabledCheck").addEventListener("change", e => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatEnabled = e.target.checked;
    saveState();
    renderQuest2(log);
    updateDaySummaryBadges(log);
  });

  document.getElementById("btnResetCheatMenu").addEventListener("click", () => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatItems = createEmptyCheatItemsMap();
    log.nutrition.cheatDrink = "none";
    log.nutrition.cheatDrinkQty = 1;
    log.nutrition.cheatCustomKcal = 0;
    log.nutrition.cheatCustomProtein = 0;
    saveState();
    renderCheatMealUI(log);
    updateDaySummaryBadges(log);
    showToast("🍔 Đã xóa các món trong menu Cheat Meal.");
  });

  document.getElementById("cheatTimingSelect").addEventListener("change", e => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatTiming = e.target.value;
    saveState();
  });

  document.getElementById("btnDrinkPlus").addEventListener("click", () => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatDrinkQty = Math.min(10, (parseInt(log.nutrition.cheatDrinkQty) || 1) + 1);
    saveState();
    renderCheatMealUI(log);
    updateDaySummaryBadges(log);
  });

  document.getElementById("btnDrinkMinus").addEventListener("click", () => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatDrinkQty = Math.max(1, (parseInt(log.nutrition.cheatDrinkQty) || 1) - 1);
    saveState();
    renderCheatMealUI(log);
    updateDaySummaryBadges(log);
  });

  document.getElementById("cheatDrinkQtyInput").addEventListener("input", e => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatDrinkQty = Math.max(1, Math.min(10, parseInt(e.target.value) || 1));
    saveState();
    const t = computeCheatTotals(log.nutrition);
    document.getElementById("cheatSubtotalBadge").textContent =
      `Tổng Cheat: ${t.kcal.toLocaleString()} kcal • ${t.protein}g đạm`;
    updateDaySummaryBadges(log);
  });

  document.getElementById("cheatCustomKcalInput").addEventListener("input", e => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatCustomKcal = Math.max(0, parseInt(e.target.value) || 0);
    saveState();
    const t = computeCheatTotals(log.nutrition);
    document.getElementById("cheatSubtotalBadge").textContent =
      `Tổng Cheat: ${t.kcal.toLocaleString()} kcal • ${t.protein}g đạm`;
    updateDaySummaryBadges(log);
  });

  document.getElementById("cheatCustomProteinInput").addEventListener("input", e => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.nutrition.cheatCustomProtein = Math.max(0, parseInt(e.target.value) || 0);
    saveState();
    const t = computeCheatTotals(log.nutrition);
    document.getElementById("cheatSubtotalBadge").textContent =
      `Tổng Cheat: ${t.kcal.toLocaleString()} kcal • ${t.protein}g đạm`;
    updateDaySummaryBadges(log);
  });

  // Steps
  document.getElementById("stepsInput").addEventListener("input", e => {
    if (isPastDate(activeDate)) return;
    const log = getOrCreateLog(activeDate);
    log.steps = Math.max(0, parseInt(e.target.value) || 0);
    saveState();
    updateDaySummaryBadges(log);
  });

  document.querySelectorAll("[data-add-steps]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (isPastDate(activeDate)) return;
      const log = getOrCreateLog(activeDate);
      log.steps = (Number(log.steps) || 0) + parseInt(btn.dataset.addSteps);
      saveState();
      renderQuest3(log);
      updateDaySummaryBadges(log);
    });
  });

  document.querySelectorAll("[data-set-steps]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (isPastDate(activeDate)) return;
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
    const prevRankIdx = RANK_TIERS.findIndex(t => t.rank === getRankInfo(state.xp).current.rank);
    state.weights.push({ id: "w_" + Date.now(), date, slot, kg });
    saveState();
    document.getElementById("weightKgInput").value = "";
    const afterRank = getRankInfo(state.xp);
    const newRankIdx = RANK_TIERS.findIndex(t => t.rank === afterRank.current.rank);
    renderHero();
    renderStatsTab();
    if (newRankIdx > prevRankIdx) {
      showToast(`👑 PHÁ KHÓA CÂN NẶNG (${kg.toFixed(1)}kg)! Chúc mừng Hunter thăng lên RANK ${afterRank.current.rank}!`, false, true);
    } else {
      showToast(`⚖ Đã lưu cân nặng ${kg.toFixed(1)} kg (${slot} - ${date})`);
    }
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

  // Universal AI Configuration & Console Wiring (v2.7)
  const provSel = document.getElementById("aiProviderSelect");
  const keyInp = document.getElementById("aiApiKeyInput");
  const modelInp = document.getElementById("aiModelInput");
  const urlInp = document.getElementById("aiBaseUrlInput");

  provSel.value = state.settings.aiProvider || "auto";
  keyInp.value = state.settings.aiApiKey || state.settings.geminiApiKey || "";
  modelInp.value = state.settings.aiModel || "";
  urlInp.value = state.settings.aiBaseUrl || "";
  updateAIDetectedHint();

  function syncAISettingsFromInputs() {
    state.settings.aiProvider = provSel.value;
    state.settings.aiApiKey = keyInp.value.trim();
    state.settings.geminiApiKey = state.settings.aiApiKey; // Keep legacy field synced
    state.settings.aiModel = modelInp.value.trim();
    state.settings.aiBaseUrl = urlInp.value.trim();
    saveState();
    updateAIDetectedHint();
  }

  provSel.addEventListener("change", () => {
    const p = AI_PROVIDER_PRESETS[provSel.value];
    if (p) {
      urlInp.value = p.defaultUrl;
      if (!modelInp.value.trim()) modelInp.placeholder = `Mặc định: ${p.defaultModel}`;
    } else {
      urlInp.value = "";
    }
    syncAISettingsFromInputs();
  });

  keyInp.addEventListener("input", updateAIDetectedHint);
  urlInp.addEventListener("input", updateAIDetectedHint);

  document.getElementById("btnToggleKeyVis").addEventListener("click", () => {
    keyInp.type = keyInp.type === "password" ? "text" : "password";
  });

  document.getElementById("btnSaveApiKey").addEventListener("click", () => {
    syncAISettingsFromInputs();
    const detected = detectProviderKey(state.settings.aiApiKey, state.settings.aiProvider, state.settings.aiBaseUrl);
    const preset = AI_PROVIDER_PRESETS[detected];
    showToast(`🔑 Đã lưu cấu hình ${preset ? preset.name : "AI"} trên trình duyệt (local).`);
  });

  document.getElementById("btnTestAIConn").addEventListener("click", async () => {
    syncAISettingsFromInputs();
    const detected = detectProviderKey(state.settings.aiApiKey, state.settings.aiProvider, state.settings.aiBaseUrl);
    const preset = AI_PROVIDER_PRESETS[detected];
    if (!state.settings.aiApiKey && preset.requiresKey && !state.settings.aiBaseUrl) {
      showToast("Vui lòng dán API Key trước khi test kết nối!", true);
      return;
    }
    const t0 = performance.now();
    const msgBox = appendAIMsg(`[SYSTEM TEST] Đang kiểm tra kết nối tới ${preset.name}...`, "sys");
    try {
      const res = await dispatchUniversalAI("Ping", [
        { role: "user", content: "Hãy trả lời đúng 1 câu ngắn tiếng Việt: Kết nối AI thành công, sẵn sàng hỗ trợ!" }
      ]);
      const ms = Math.round(performance.now() - t0);
      if (res.ok) {
        msgBox.textContent = `✔ [KẾT NỐI THÀNH CÔNG — ${ms}ms]
• Nhà cung cấp: ${res.providerName}
• Model: ${res.model}
• Phản hồi: ${res.reply}`;
        document.getElementById("aiModeBadge").textContent = `✔ ${res.providerName} (${res.model})`;
        showToast(`⚡ Kết nối ${res.providerName} (${res.model}) thành công!`);
      } else {
        msgBox.textContent = `✖ [TEST THẤT BẠI — ${preset.name}]
Chi tiết lỗi: ${res.error}`;
        showToast("Kết nối API thất bại — xem chi tiết trong khung chat.", true);
      }
    } catch (err) {
      msgBox.textContent = `✖ [LỖI MẠNG / CORS — ${preset.name}]
${err.message}`;
      showToast("Không thể kết nối tới endpoint API.", true);
    }
  });

  document.getElementById("btnClearAIChat").addEventListener("click", () => {
    aiChatHistory = [];
    document.getElementById("aiChatLog").innerHTML =
      `<div class="ai-msg sys">[SYSTEM CORE] Đã làm mới hội thoại. Nhập câu hỏi bất kỳ để AI phân tích dựa trên dữ liệu hiện tại của bạn.</div>`;
  });

  document.getElementById("btnCopyPromptForGemini").addEventListener("click", async () => {
    const text = buildSystemContextPrompt() + "\n\nHãy phân tích tiến độ tuần/tháng này và đề xuất điều chỉnh nếu cần.";
    try {
      await navigator.clipboard.writeText(text);
      showToast("📋 Đã copy báo cáo dữ liệu! Bạn chỉ cần dán trực tiếp vào bất kỳ AI nào.");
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
        showToast("🔔 Đã bật thông báo trình duyệt lúc 21:00 (hạn chót 22:00)!");
        fireBrowserNotification("[SYSTEM] Kích hoạt thành công", "Hệ thống sẽ cảnh báo lúc 21:00 hàng ngày (khóa sổ 22:00).");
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
        if (!state.settings.perSideOverrides || typeof state.settings.perSideOverrides !== "object") state.settings.perSideOverrides = {};
        const resetOnImport = applyResetToYesterday20261221();
        if (!resetOnImport.applied) saveState();
        renderHero();
        renderActiveDay();
        renderStatsTab();
        updateTimers();
        showToast(
          resetOnImport.applied
            ? `⬆ Khôi phục & đã reset XP về mốc chuẩn: ${resetOnImport.oldXp.toLocaleString()} → ${resetOnImport.newXp.toLocaleString()} XP!`
            : "⬆ Khôi phục dữ liệu thành công!"
        );
      } catch (err) {
        showToast("Lỗi đọc file sao lưu: " + err.message, true);
      }
    };
    reader.readAsText(file);
  });

  // One-time v3.6 reset back to end of yesterday (2026-12-20) & clear any today penalty/double-count
  const resetInfo = applyResetToYesterday20261221();

  // Initial Renders
  renderHero();
  renderActiveDay();
  updateTimers();
  setInterval(updateTimers, 1000);

  if (resetInfo.applied) {
    const label = resetInfo.lastDate ? `cuối ngày hôm qua (${resetInfo.lastDate})` : "mốc khởi điểm";
    if (resetInfo.mode === "reset_to_yesterday") {
      showToast(
        `↺ Đã reset XP về ${label}: ${resetInfo.oldXp.toLocaleString()} → ${resetInfo.newXp.toLocaleString()} XP • Streak ${resetInfo.streak} ngày. Chốt sổ lại trước 22:00 nhé!`,
        false,
        true
      );
    } else if (resetInfo.mode === "reconciled_today" || resetInfo.mode === "reconciled_all") {
      showToast(
        `↺ Đã đồng bộ lại XP theo nhật ký thực tế: ${resetInfo.oldXp.toLocaleString()} → ${resetInfo.newXp.toLocaleString()} XP!`,
        false,
        true
      );
    } else {
      showToast(
        `↺ Đã reset XP về ${label}: ${resetInfo.oldXp.toLocaleString()} → ${resetInfo.newXp.toLocaleString()} XP • Streak ${resetInfo.streak} ngày!`,
        false,
        true
      );
    }
  }
}

document.addEventListener("DOMContentLoaded", initApp);
