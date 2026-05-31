const util = require('../../utils/util.js');

Page({
  data: {
    orders: [],
    currentStatus: ''
  },

  onShow() {
    this.loadOrders();
  },

  loadOrders() {
    const params = {
      password: wx.getStorageSync('adminPassword') || 'admin123',
      page: 1,
      pageSize: 100
    };
    if (this.data.currentStatus) {
      params.status = this.data.currentStatus;
    }

    wx.cloud.callFunction({
      name: 'getOrders',
      data: params
    }).then(res => {
      const orders = (res.result && res.result.data) || [];
      orders.forEach(order => {
        order.formattedFinalPrice = util.formatPrice(order.finalPrice);
        order.formattedTime = new Date(order.createTime).toLocaleString('zh-CN', {
          month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
        });
        order.items.forEach(item => {
          item.formattedPrice = util.formatPrice(item.price * item.quantity);
        });
      });
      this.setData({ orders });
    }).catch(() => {});
  },

  onFilterStatus(e) {
    this.setData({ currentStatus: e.currentTarget.dataset.status }, () => {
      this.loadOrders();
    });
  },

  onMarkPaid(e) {
    this.updateOrderStatus(e.currentTarget.dataset.id, 'paid');
  },

  onMarkCompleted(e) {
    this.updateOrderStatus(e.currentTarget.dataset.id, 'completed');
  },

  updateOrderStatus(orderId, status) {
    wx.cloud.callFunction({
      name: 'updateOrderStatus',
      data: {
        orderId,
        status,
        password: wx.getStorageSync('adminPassword') || 'admin123'
      }
    }).then(res => {
      if (res.result && res.result.success) {
        wx.showToast({ title: '状态已更新', icon: 'success' });
        this.loadOrders();
      } else {
        wx.showToast({ title: res.result.message || '更新失败', icon: 'none' });
      }
    }).catch(() => {
      wx.showToast({ title: '网络错误，请重试', icon: 'none' });
    });
  }
});
