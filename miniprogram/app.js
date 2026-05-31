App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: '你的云开发环境ID',
        traceUser: true
      });
    }

    // 初始化购物车
    const cart = wx.getStorageSync('cart');
    if (!cart) {
      wx.setStorageSync('cart', []);
    }
  },

  globalData: {
    adminPassword: 'admin123',
    earModelUrl: '',
    paymentQRUrl: '',
    customerServiceContact: '请添加客服微信：xxxxx'
  }
});
