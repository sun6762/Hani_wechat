const DIFFICULTY_META = {
  easy: {
    label: '简单',
    coins: 2
  },
  medium: {
    label: '中等',
    coins: 3
  },
  hard: {
    label: '困难',
    coins: 4
  }
};

const DIMENSIONS = [
  {
    key: 'timeManagement',
    name: '时间管控',
    question: '能否按时作息、高效利用时间、减少拖延？',
    themeColor: '#6c63ff'
  },
  {
    key: 'execution',
    name: '执行落地',
    question: '能否说到做到、按期完成任务、不半途而废？',
    themeColor: '#ff8f5a'
  },
  {
    key: 'emotion',
    name: '情绪自持',
    question: '能否稳定情绪、不冲动行事、不因情绪影响计划？',
    themeColor: '#2fbf9f'
  },
  {
    key: 'health',
    name: '健康自律',
    question: '能否坚持运动、规律饮食、早睡早起、保持健康习惯？',
    themeColor: '#47a7ff'
  },
  {
    key: 'entertainment',
    name: '娱乐节制',
    question: '能否控制刷手机、游戏娱乐时间，不沉迷上瘾？',
    themeColor: '#ff5f8a'
  },
  {
    key: 'growth',
    name: '精进成长',
    question: '能否坚持学习、持续输入、定期复盘、主动提升自我？',
    themeColor: '#f1b93a'
  }
];

const DEFAULT_TASK_LIBRARY = {
  timeManagement: [
    { difficulty: 'easy', content: '按设定时间准时起床不赖床' },
    { difficulty: 'medium', content: '使用番茄钟完成 3 轮专注学习' },
    { difficulty: 'hard', content: '全天按计划执行，无拖延超时' }
  ],
  execution: [
    { difficulty: 'easy', content: '完成当日 1 件核心小任务' },
    { difficulty: 'medium', content: '独立完整完成一项计划任务' },
    { difficulty: 'hard', content: '连续 3 天完成全部计划事项' }
  ],
  emotion: [
    { difficulty: 'easy', content: '情绪波动时冷静 10 秒再回应' },
    { difficulty: 'medium', content: '遇挫折不摆烂，坚持完成基础任务' },
    { difficulty: 'hard', content: '压力状态下保持理性不情绪化' }
  ],
  health: [
    { difficulty: 'easy', content: '当日完成 6000 步步行' },
    { difficulty: 'medium', content: '进行 30 分钟中等强度运动' },
    { difficulty: 'hard', content: '23 点前入睡且三餐规律无暴饮暴食' }
  ],
  entertainment: [
    { difficulty: 'easy', content: '单次刷短视频不超过 15 分钟' },
    { difficulty: 'medium', content: '每日娱乐 APP 总时长不超过 1 小时' },
    { difficulty: 'hard', content: '全天无无效刷手机、不沉迷娱乐' }
  ],
  growth: [
    { difficulty: 'easy', content: '每日坚持阅读学习 10 分钟' },
    { difficulty: 'medium', content: '专注学习 30 分钟并记录要点' },
    { difficulty: 'hard', content: '深度学习 60 分钟并输出学习总结' }
  ]
};

const HOME_SLOGANS = [
  '自律不是压抑，而是把想要的生活一点点赢回来。',
  '今天的稳定执行，会在未来变成更自由的你。',
  '每一枚金币，都是你对拖延的一次漂亮反击。',
  '先完成，再完美，成长总是偏爱持续行动的人。',
  '把小习惯做扎实，人生的节奏就会慢慢站到你这边。'
];

const SCORE_LABELS = [
  { value: 0, label: '0 分，完全做不到' },
  { value: 5, label: '5 分，偶尔做到' },
  { value: 8, label: '8 分，稳定做到' },
  { value: 10, label: '10 分，高度自律' }
];

const STATUS_OPTIONS = [
  { value: 'all', label: '全部状态' },
  { value: 'completed', label: '已完成' },
  { value: 'pending', label: '未完成' }
];

module.exports = {
  DIFFICULTY_META,
  DIMENSIONS,
  DEFAULT_TASK_LIBRARY,
  HOME_SLOGANS,
  SCORE_LABELS,
  STATUS_OPTIONS
};
