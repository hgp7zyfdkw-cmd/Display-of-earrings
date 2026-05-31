const app = getApp();

Page({
  data: {
    isLoggedIn: false,
    password: '',
    errorMsg: ''
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value, errorMsg: '' });
  },

  onLogin() {
    const password = this.data.password;
    if (!password) {
      this.setData({ errorMsg: '请输入密码' });
      return;
    }

    wx.cloud.callFunction({
      name: 'verifyAdmin',
      data: { password }
    }).then(res => {
      if (res.result && res.result.success) {
        this.setData({ isLoggedIn: true, errorMsg: '' });
        wx.setStorageSync('adminPassword', password);
      } else {
        this.setData({ errorMsg: '密码错误' });
      }
    }).catch(() => {
      // 离线模式：使用默认密码
      if (password === 'admin123') {
        this.setData({ isLoggedIn: true, errorMsg: '' });
        wx.setStorageSync('adminPassword', password);
      } else {
        this.setData({ errorMsg: '验证失败，请重试' });
      }
    });
  },

  onLogout() {
    this.setData({ isLoggedIn: false, password: '' });
    wx.removeStorageSync('adminPassword');
  },

  goManageEarrings() {
    wx.navigateTo({ url: '/pages/admin-earrings/admin-earrings' });
  },
  goManageDiscounts() {
    wx.navigateTo({ url: '/pages/admin-discounts/admin-discounts' });
  },
  goManageOrders() {
    wx.navigateTo({ url: '/pages/admin-orders/admin-orders' });
  },
  goSettings() {
    wx.navigateTo({ url: '/pages/admin-earrings/admin-earrings' });
    wx.showToast({ title: '基础设置在耳钉管理页顶部', icon: 'none' });
  }
});
