const { ensureAppState } = require('./utils/storage');

App({
  globalData: {
    appName: 'Hani'
  },

  onLaunch() {
    ensureAppState();
  }
});
