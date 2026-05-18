const {
  DIFFICULTY_META,
  DIMENSIONS,
  DEFAULT_TASK_LIBRARY
} = require('./constants');

const STORAGE_KEY = 'hani_state';
const UPGRADE_COINS = 100;

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function getTodayKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDimensionMeta(dimensionKey) {
  return DIMENSIONS.find((item) => item.key === dimensionKey);
}

function createTask(dimensionKey, task, index) {
  return {
    id: `${dimensionKey}-${task.difficulty}-${index}`,
    content: task.content,
    difficulty: task.difficulty,
    reward: DIFFICULTY_META[task.difficulty].coins,
    builtIn: true
  };
}

function createDefaultState() {
  const dimensionScores = {};
  const dimensionCoins = {};
  const tasksByDimension = {};

  DIMENSIONS.forEach((dimension) => {
    dimensionScores[dimension.key] = null;
    dimensionCoins[dimension.key] = 0;
    tasksByDimension[dimension.key] = DEFAULT_TASK_LIBRARY[dimension.key].map((task, index) =>
      createTask(dimension.key, task, index)
    );
  });

  return {
    onboardingDismissed: false,
    dimensionScores,
    dimensionCoins,
    tasksByDimension,
    dailyLedger: {}
  };
}

function mergeState(sourceState) {
  const defaultState = createDefaultState();
  const state = sourceState && typeof sourceState === 'object' ? sourceState : {};

  const merged = {
    ...defaultState,
    ...state,
    dimensionScores: {
      ...defaultState.dimensionScores,
      ...(state.dimensionScores || {})
    },
    dimensionCoins: {
      ...defaultState.dimensionCoins,
      ...(state.dimensionCoins || {})
    },
    tasksByDimension: {
      ...defaultState.tasksByDimension,
      ...(state.tasksByDimension || {})
    },
    dailyLedger: state.dailyLedger || {}
  };

  DIMENSIONS.forEach((dimension) => {
    const tasks = merged.tasksByDimension[dimension.key];
    if (!Array.isArray(tasks) || tasks.length === 0) {
      merged.tasksByDimension[dimension.key] = clone(defaultState.tasksByDimension[dimension.key]);
    }
  });

  return merged;
}

function saveState(state) {
  wx.setStorageSync(STORAGE_KEY, state);
  return state;
}

function ensureAppState() {
  const merged = mergeState(wx.getStorageSync(STORAGE_KEY));
  return saveState(merged);
}

function getAppState() {
  return mergeState(wx.getStorageSync(STORAGE_KEY));
}

function setOnboardingDismissed(value) {
  const state = ensureAppState();
  state.onboardingDismissed = value;
  return saveState(state);
}

function getCurrentScore(state, dimensionKey) {
  const baseScore = state.dimensionScores[dimensionKey];
  if (baseScore === null || baseScore === undefined) {
    return null;
  }

  const coins = state.dimensionCoins[dimensionKey] || 0;
  const score = Number(baseScore) + Math.floor(coins / UPGRADE_COINS) * 0.5;
  return Number(Math.min(10, score).toFixed(1));
}

function getProgressPercent(coins) {
  return Number((((coins % UPGRADE_COINS) / UPGRADE_COINS) * 100).toFixed(0));
}

function getCoinsToUpgrade(coins) {
  const remainder = coins % UPGRADE_COINS;
  return remainder === 0 ? UPGRADE_COINS : UPGRADE_COINS - remainder;
}

function getDimensionOverview(dimension, state) {
  const coins = state.dimensionCoins[dimension.key] || 0;
  const currentScore = getCurrentScore(state, dimension.key);

  return {
    ...dimension,
    assessed: state.dimensionScores[dimension.key] !== null,
    baseScore: state.dimensionScores[dimension.key],
    currentScore,
    coins,
    progressPercent: getProgressPercent(coins),
    coinsToUpgrade: getCoinsToUpgrade(coins),
    level: currentScore ? Math.max(1, Math.ceil(currentScore)) : 0
  };
}

function getDimensionsOverview(state) {
  return DIMENSIONS.map((dimension) => getDimensionOverview(dimension, state));
}

function getTotalCoins(state) {
  return Object.values(state.dimensionCoins).reduce((sum, coins) => sum + Number(coins || 0), 0);
}

function getAverageScore(state) {
  const scores = DIMENSIONS.map((dimension) => getCurrentScore(state, dimension.key)).filter(
    (score) => score !== null
  );

  if (scores.length === 0) {
    return 0;
  }

  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  return Number(average.toFixed(1));
}

function saveAssessments(scoreMap) {
  const state = ensureAppState();

  Object.keys(scoreMap).forEach((dimensionKey) => {
    state.dimensionScores[dimensionKey] = Number(scoreMap[dimensionKey]);
  });

  state.onboardingDismissed = true;
  return saveState(state);
}

function saveSingleAssessment(dimensionKey, score) {
  const state = ensureAppState();
  state.dimensionScores[dimensionKey] = Number(score);
  state.onboardingDismissed = true;
  return saveState(state);
}

function ensureDailyLedgerForDimension(dimensionKey, dateKey = getTodayKey()) {
  const state = ensureAppState();
  const tasks = state.tasksByDimension[dimensionKey] || [];
  const dimensionMeta = getDimensionMeta(dimensionKey);

  if (!state.dailyLedger[dateKey]) {
    state.dailyLedger[dateKey] = {};
  }

  if (!state.dailyLedger[dateKey][dimensionKey]) {
    state.dailyLedger[dateKey][dimensionKey] = {};
  }

  tasks.forEach((task) => {
    const current = state.dailyLedger[dateKey][dimensionKey][task.id] || {};
    state.dailyLedger[dateKey][dimensionKey][task.id] = {
      taskId: task.id,
      dimensionKey,
      dimensionName: dimensionMeta.name,
      content: task.content,
      difficulty: task.difficulty,
      coins: task.reward,
      status: current.status || 'pending',
      dateKey,
      updatedAt: current.updatedAt || '',
      completedAt: current.completedAt || ''
    };
  });

  return saveState(state);
}

function decorateTasks(dimensionKey, state, dateKey = getTodayKey()) {
  const ledger =
    (((state.dailyLedger || {})[dateKey] || {})[dimensionKey] || {});

  return (state.tasksByDimension[dimensionKey] || []).map((task) => ({
    ...task,
    difficultyLabel: DIFFICULTY_META[task.difficulty].label,
    todayStatus: ledger[task.id] ? ledger[task.id].status : 'pending'
  }));
}

function getDimensionTaskPageData(dimensionKey) {
  const state = ensureDailyLedgerForDimension(dimensionKey);
  const dimension = getDimensionMeta(dimensionKey);
  const tasks = decorateTasks(dimensionKey, state);
  const coins = state.dimensionCoins[dimensionKey] || 0;

  return {
    dimension,
    tasks,
    baseScore: state.dimensionScores[dimensionKey],
    currentScore: getCurrentScore(state, dimensionKey),
    coins,
    progressPercent: getProgressPercent(coins),
    coinsToUpgrade: getCoinsToUpgrade(coins)
  };
}

function updateTask(dimensionKey, taskId, patch) {
  const state = ensureAppState();
  const tasks = state.tasksByDimension[dimensionKey] || [];
  const targetIndex = tasks.findIndex((item) => item.id === taskId);

  if (targetIndex === -1) {
    return state;
  }

  const nextTask = {
    ...tasks[targetIndex],
    ...patch
  };

  nextTask.reward = DIFFICULTY_META[nextTask.difficulty].coins;
  tasks[targetIndex] = nextTask;
  state.tasksByDimension[dimensionKey] = tasks;
  saveState(state);
  return ensureDailyLedgerForDimension(dimensionKey);
}

function addCustomTask(dimensionKey, content, difficulty) {
  const state = ensureAppState();
  const tasks = state.tasksByDimension[dimensionKey] || [];

  tasks.push({
    id: `custom-${dimensionKey}-${Date.now()}`,
    content,
    difficulty,
    reward: DIFFICULTY_META[difficulty].coins,
    builtIn: false
  });

  state.tasksByDimension[dimensionKey] = tasks;
  saveState(state);
  return ensureDailyLedgerForDimension(dimensionKey);
}

function completeTask(dimensionKey, taskId) {
  const state = ensureDailyLedgerForDimension(dimensionKey);
  const dateKey = getTodayKey();
  const entry = state.dailyLedger[dateKey][dimensionKey][taskId];

  if (!entry) {
    return {
      state,
      repeated: false,
      entry: null
    };
  }

  if (entry.status === 'completed') {
    return {
      state,
      repeated: true,
      entry
    };
  }

  const completedAt = new Date().toISOString();

  entry.status = 'completed';
  entry.completedAt = completedAt;
  entry.updatedAt = completedAt;
  state.dimensionCoins[dimensionKey] = (state.dimensionCoins[dimensionKey] || 0) + entry.coins;

  saveState(state);

  return {
    state,
    repeated: false,
    entry
  };
}

function getHistoryRecords(state) {
  const history = [];
  const dailyLedger = state.dailyLedger || {};

  Object.keys(dailyLedger).forEach((dateKey) => {
    const dateDimensions = dailyLedger[dateKey];

    Object.keys(dateDimensions).forEach((dimensionKey) => {
      const taskMap = dateDimensions[dimensionKey];

      Object.keys(taskMap).forEach((taskId) => {
        history.push({
          ...taskMap[taskId],
          id: `${dateKey}-${dimensionKey}-${taskId}`
        });
      });
    });
  });

  history.sort((prev, next) => {
    const nextTime = next.completedAt || next.updatedAt || next.dateKey;
    const prevTime = prev.completedAt || prev.updatedAt || prev.dateKey;
    if (nextTime === prevTime) {
      return 0;
    }
    return nextTime > prevTime ? 1 : -1;
  });

  return history;
}

module.exports = {
  ensureAppState,
  getAppState,
  getAverageScore,
  getCoinsToUpgrade,
  getCurrentScore,
  getDimensionMeta,
  getDimensionTaskPageData,
  getDimensionsOverview,
  getHistoryRecords,
  getTodayKey,
  getTotalCoins,
  saveAssessments,
  saveSingleAssessment,
  setOnboardingDismissed,
  updateTask,
  addCustomTask,
  completeTask
};
