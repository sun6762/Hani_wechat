const { HOME_SLOGANS } = require('../../utils/constants');
const {
  ensureAppState,
  getDimensionsOverview,
  getTotalCoins,
  getAverageScore,
  setOnboardingDismissed
} = require('../../utils/storage');
const { drawRadarChart } = require('../../utils/radar');

function getRandomSlogan() {
  const index = Math.floor(Math.random() * HOME_SLOGANS.length);
  return HOME_SLOGANS[index];
}

Page({
  data: {
    slogan: '',
    dimensions: [],
    assessedCount: 0,
    totalCoins: 0,
    averageScore: 0,
    showOnboarding: false
  },

  onLoad() {
    this.pageReady = false;
    this.refreshHomeData();
  },

  onReady() {
    this.pageReady = true;
    this.drawHomeRadar();
  },

  onShow() {
    this.refreshHomeData();
  },

  refreshHomeData() {
    const state = ensureAppState();
    const dimensions = getDimensionsOverview(state);
    const assessedCount = dimensions.filter((item) => item.assessed).length;

    this.setData(
      {
        slogan: getRandomSlogan(),
        dimensions,
        assessedCount,
        totalCoins: getTotalCoins(state),
        averageScore: getAverageScore(state),
        showOnboarding: !state.onboardingDismissed && assessedCount === 0
      },
      () => {
        this.drawHomeRadar();
      }
    );
  },

  drawHomeRadar() {
    if (!this.pageReady || !this.data.dimensions.length) {
      return;
    }

    drawRadarChart({
      page: this,
      canvasId: 'radarCanvas',
      dimensions: this.data.dimensions
    });
  },

  handleDimensionTap(event) {
    const { key } = event.currentTarget.dataset;
    const target = this.data.dimensions.find((item) => item.key === key);

    if (!target) {
      return;
    }

    if (!target.assessed) {
      wx.navigateTo({
        url: `/pages/assessment/index?mode=single&dimensionKey=${key}`
      });
      return;
    }

    wx.navigateTo({
      url: `/pages/tasks/index?dimensionKey=${key}`
    });
  },

  goToInitialAssessment() {
    wx.navigateTo({
      url: '/pages/assessment/index?mode=initial'
    });
  },

  handleSkipAssessment() {
    setOnboardingDismissed(true);
    this.setData({
      showOnboarding: false
    });
  },

  goToReassessment() {
    wx.navigateTo({
      url: '/pages/assessment/index?mode=reassess'
    });
  },

  goToHistory() {
    wx.navigateTo({
      url: '/pages/history/index'
    });
  },

  noop() {
    return null;
  }
});
