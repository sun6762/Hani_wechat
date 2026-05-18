const { DIMENSIONS, SCORE_LABELS } = require('../../utils/constants');
const {
  getAppState,
  getCurrentScore,
  saveAssessments,
  saveSingleAssessment
} = require('../../utils/storage');

function getModeConfig(mode, dimension) {
  if (mode === 'single' && dimension) {
    return {
      title: `评估「${dimension.name}」`,
      subtitle: '完成当前维度评分后，会直接进入任务页面。'
    };
  }

  if (mode === 'reassess') {
    return {
      title: '重新评估',
      subtitle: '重新评分会覆盖旧分数，但会保留你已经累计的金币进度。'
    };
  }

  return {
    title: '初始评估',
    subtitle: '给自己一个真实起点，后续成长会基于这个分数继续累计。'
  };
}

Page({
  data: {
    mode: 'initial',
    title: '',
    subtitle: '',
    dimensions: [],
    scoreLabels: SCORE_LABELS,
    dimensionKey: ''
  },

  onLoad(options) {
    const mode = options.mode || 'initial';
    const dimensionKey = options.dimensionKey || '';
    const state = getAppState();
    const singleDimension = DIMENSIONS.find((item) => item.key === dimensionKey);
    const modeConfig = getModeConfig(mode, singleDimension);
    const targetDimensions =
      mode === 'single' && singleDimension ? [singleDimension] : DIMENSIONS;

    const dimensions = targetDimensions.map((dimension) => {
      const baseScore = state.dimensionScores[dimension.key];

      return {
        ...dimension,
        score: baseScore === null ? 5 : Number(baseScore),
        currentScore: getCurrentScore(state, dimension.key)
      };
    });

    this.setData({
      mode,
      title: modeConfig.title,
      subtitle: modeConfig.subtitle,
      dimensions,
      dimensionKey
    });
  },

  handleScoreChange(event) {
    const { key } = event.currentTarget.dataset;
    const score = Number(event.detail.value);

    const dimensions = this.data.dimensions.map((dimension) =>
      dimension.key === key
        ? {
            ...dimension,
            score
          }
        : dimension
    );

    this.setData({ dimensions });
  },

  handleSubmit() {
    const { mode, dimensions, dimensionKey } = this.data;

    if (mode === 'single') {
      saveSingleAssessment(dimensionKey, dimensions[0].score);
      wx.showToast({
        title: '评估已保存',
        icon: 'success'
      });
      wx.redirectTo({
        url: `/pages/tasks/index?dimensionKey=${dimensionKey}`
      });
      return;
    }

    const scoreMap = {};
    dimensions.forEach((dimension) => {
      scoreMap[dimension.key] = dimension.score;
    });

    saveAssessments(scoreMap);
    wx.showToast({
      title: mode === 'reassess' ? '已重新评估' : '评估完成',
      icon: 'success'
    });

    if (mode === 'reassess') {
      wx.navigateBack({
        delta: 1,
        fail: () => {
          wx.reLaunch({
            url: '/pages/index/index'
          });
        }
      });
      return;
    }

    wx.reLaunch({
      url: '/pages/index/index'
    });
  }
});
