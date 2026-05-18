const { DIFFICULTY_META } = require('../../utils/constants');
const {
  addCustomTask,
  completeTask,
  getDimensionTaskPageData,
  updateTask
} = require('../../utils/storage');

function getDifficultyOptions() {
  return Object.keys(DIFFICULTY_META).map((key) => ({
    value: key,
    label: DIFFICULTY_META[key].label
  }));
}

Page({
  data: {
    dimensionKey: '',
    dimension: null,
    tasks: [],
    coins: 0,
    currentScore: 0,
    progressPercent: 0,
    coinsToUpgrade: 100,
    difficultyOptions: getDifficultyOptions(),
    difficultyRange: Object.keys(DIFFICULTY_META),
    showEditor: false,
    editingTaskId: '',
    editorTitle: '',
    editorContent: '',
    editorDifficultyIndex: 0,
    rewardBurst: ''
  },

  onLoad(options) {
    this.dimensionKey = options.dimensionKey || '';
    this.refreshPage();
  },

  onShow() {
    this.refreshPage();
  },

  refreshPage() {
    if (!this.dimensionKey) {
      return;
    }

    const pageData = getDimensionTaskPageData(this.dimensionKey);
    const difficultyRange = Object.keys(DIFFICULTY_META);

    this.setData({
      dimensionKey: this.dimensionKey,
      dimension: pageData.dimension,
      tasks: pageData.tasks,
      coins: pageData.coins,
      currentScore: pageData.currentScore || pageData.baseScore || 0,
      progressPercent: pageData.progressPercent,
      coinsToUpgrade: pageData.coinsToUpgrade,
      difficultyRange
    });

    wx.setNavigationBarTitle({
      title: pageData.dimension.name
    });
  },

  handleTaskComplete(event) {
    const { taskId } = event.currentTarget.dataset;
    const result = completeTask(this.dimensionKey, taskId);

    if (result.repeated) {
      wx.showToast({
        title: '今日已领取',
        icon: 'none'
      });
      return;
    }

    if (!result.entry) {
      return;
    }

    wx.vibrateShort({
      type: 'medium'
    });

    this.setData({
      rewardBurst: `+${result.entry.coins} 金币`
    });

    setTimeout(() => {
      this.setData({
        rewardBurst: ''
      });
    }, 1200);

    wx.showToast({
      title: `获得 ${result.entry.coins} 金币`,
      icon: 'success'
    });

    this.refreshPage();
  },

  openEditModal(event) {
    const { taskId } = event.currentTarget.dataset;
    const task = this.data.tasks.find((item) => item.id === taskId);

    if (!task) {
      return;
    }

    this.setData({
      showEditor: true,
      editingTaskId: task.id,
      editorTitle: '编辑任务',
      editorContent: task.content,
      editorDifficultyIndex: this.data.difficultyRange.indexOf(task.difficulty)
    });
  },

  openAddModal() {
    this.setData({
      showEditor: true,
      editingTaskId: '',
      editorTitle: '新增任务',
      editorContent: '',
      editorDifficultyIndex: 0
    });
  },

  closeEditor() {
    this.setData({
      showEditor: false
    });
  },

  handleEditorContent(event) {
    this.setData({
      editorContent: event.detail.value
    });
  },

  handleDifficultyChange(event) {
    this.setData({
      editorDifficultyIndex: Number(event.detail.value)
    });
  },

  saveTask() {
    const content = this.data.editorContent.trim();
    const difficulty = this.data.difficultyRange[this.data.editorDifficultyIndex];

    if (!content) {
      wx.showToast({
        title: '请输入任务内容',
        icon: 'none'
      });
      return;
    }

    if (this.data.editingTaskId) {
      updateTask(this.dimensionKey, this.data.editingTaskId, {
        content,
        difficulty
      });
    } else {
      addCustomTask(this.dimensionKey, content, difficulty);
    }

    wx.showToast({
      title: this.data.editingTaskId ? '任务已更新' : '任务已新增',
      icon: 'success'
    });

    this.setData({
      showEditor: false
    });
    this.refreshPage();
  }
});
