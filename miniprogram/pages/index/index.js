const util = require('../../utils/util.js');

Page({
  data: {
    earrings: [],
    keyword: '',
    loading: true
  },

  onLoad() {
    this.loadEarrings();
  },

  onShow() {
    // 每次回到首页刷新列表
    if (!this.data.loading) {
      this.loadEarrings();
    }
  },

  onPullDownRefresh() {
    this.loadEarrings().then(() => wx.stopPullDownRefresh());
  },

  loadEarrings() {
    this.setData({ loading: true });
    return wx.cloud.callFunction({
      name: 'getEarrings',
      data: { page: 1, pageSize: 100 }
    }).then(res => {
      const earrings = (res.result && res.result.data) || [];
      this.setData({
        earrings: earrings.filter(e => e.isActive !== false),
        loading: false
      });
    }).catch(err => {
      console.error('加载耳钉失败:', err);
      this.setData({ loading: false });
    });
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value });
  },

  onClearSearch() {
    this.setData({ keyword: '' });
  },

  onEarringTap(e) {
    const earring = e.detail.earring;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${earring._id}`
    });
  },

  goAdmin() {
    wx.navigateTo({ url: '/pages/admin/admin' });
  }
});
