const util = require('../../utils/util.js');

Page({
  data: {
    rules: [],
    ruleType: 'discount',
    thresholdYuan: '',
    discountYuan: ''
  },

  onShow() {
    this.loadRules();
  },

  loadRules() {
    wx.cloud.callFunction({
      name: 'manageDiscountRules',
      data: { action: 'list', password: wx.getStorageSync('adminPassword') || 'admin123' }
    }).then(res => {
      const rules = (res.result && res.result.data) || [];
      rules.forEach(r => {
        r.formattedThreshold = util.formatPrice(r.threshold);
        r.formattedDiscount = util.formatPrice(r.discountAmount || 0);
      });
      this.setData({ rules });
    }).catch(() => {});
  },

  onSwitchType(e) {
    this.setData({ ruleType: e.currentTarget.dataset.type });
  },

  onThresholdInput(e) { this.setData({ thresholdYuan: e.detail.value }); },
  onDiscountInput(e) { this.setData({ discountYuan: e.detail.value }); },

  onSaveRule() {
    const threshold = parseFloat(this.data.thresholdYuan);
    const discountAmount = parseFloat(this.data.discountYuan || '0');

    if (!threshold || threshold <= 0) {
      wx.showToast({ title: '请输入有效的金额', icon: 'none' });
      return;
    }

    const rule = {
      type: this.data.ruleType,
      threshold: Math.round(threshold * 100),
      discountAmount: Math.round(discountAmount * 100),
      isActive: true
    };

    wx.cloud.callFunction({
      name: 'manageDiscountRules',
      data: {
        action: 'add',
        password: wx.getStorageSync('adminPassword') || 'admin123',
        rule
      }
    }).then(res => {
      if (res.result && res.result.success) {
        wx.showToast({ title: '规则已保存', icon: 'success' });
        this.setData({ thresholdYuan: '', discountYuan: '' });
        this.loadRules();
      } else {
        wx.showToast({ title: res.result.message || '保存失败', icon: 'none' });
      }
    }).catch(() => {
      wx.showToast({ title: '网络错误', icon: 'none' });
    });
  },

  onToggleActive(e) {
    const id = e.currentTarget.dataset.id;
    const rule = this.data.rules.find(r => r._id === id);
    if (!rule) return;

    wx.cloud.callFunction({
      name: 'manageDiscountRules',
      data: {
        action: 'update',
        password: wx.getStorageSync('adminPassword') || 'admin123',
        rule: { _id: id, isActive: !rule.isActive }
      }
    }).then(res => {
      if (res.result && res.result.success) {
        this.loadRules();
      }
    });
  },

  onDelete(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复',
      success: (res) => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'manageDiscountRules',
            data: {
              action: 'delete',
              password: wx.getStorageSync('adminPassword') || 'admin123',
              rule: { _id: id }
            }
          }).then(res => {
            if (res.result && res.result.success) {
              wx.showToast({ title: '已删除', icon: 'success' });
              this.loadRules();
            }
          });
        }
      }
    });
  }
});
