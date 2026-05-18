const { DIMENSIONS, STATUS_OPTIONS } = require('../../utils/constants');
const { ensureAppState, getHistoryRecords } = require('../../utils/storage');

function formatDisplayTime(record) {
  if (!record.completedAt) {
    return `${record.dateKey} 未完成`;
  }

  const date = new Date(record.completedAt);
  const hours = `${date.getHours()}`.padStart(2, '0');
  const minutes = `${date.getMinutes()}`.padStart(2, '0');
  return `${record.dateKey} ${hours}:${minutes}`;
}

Page({
  data: {
    dimensionOptions: [{ key: 'all', name: '全部维度' }].concat(DIMENSIONS),
    statusOptions: STATUS_OPTIONS,
    dimensionIndex: 0,
    statusIndex: 0,
    filterDate: '',
    history: [],
    filteredHistory: []
  },

  onLoad() {
    this.refreshHistory();
  },

  onShow() {
    this.refreshHistory();
  },

  refreshHistory() {
    const state = ensureAppState();
    const history = getHistoryRecords(state).map((record) => ({
      ...record,
      displayTime: formatDisplayTime(record)
    }));

    this.setData({ history }, () => {
      this.applyFilters();
    });
  },

  handleDimensionFilter(event) {
    this.setData(
      {
        dimensionIndex: Number(event.detail.value)
      },
      () => {
        this.applyFilters();
      }
    );
  },

  handleStatusFilter(event) {
    this.setData(
      {
        statusIndex: Number(event.detail.value)
      },
      () => {
        this.applyFilters();
      }
    );
  },

  handleDateFilter(event) {
    this.setData(
      {
        filterDate: event.detail.value
      },
      () => {
        this.applyFilters();
      }
    );
  },

  clearDateFilter() {
    this.setData(
      {
        filterDate: ''
      },
      () => {
        this.applyFilters();
      }
    );
  },

  applyFilters() {
    const dimensionKey = this.data.dimensionOptions[this.data.dimensionIndex].key;
    const status = this.data.statusOptions[this.data.statusIndex].value;
    const filteredHistory = this.data.history.filter((record) => {
      const matchDimension = dimensionKey === 'all' || record.dimensionKey === dimensionKey;
      const matchStatus = status === 'all' || record.status === status;
      const matchDate = !this.data.filterDate || record.dateKey === this.data.filterDate;
      return matchDimension && matchStatus && matchDate;
    });

    this.setData({
      filteredHistory
    });
  }
});
