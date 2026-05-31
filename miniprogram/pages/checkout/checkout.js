const util = require('../../utils/util.js');
const app = getApp();

Page({
  data: {
    selectedItems: [],
    originalTotal: 0,
    finalTotal: 0,
    discountDesc: '',
    showPaymentModal: false,
    paymentQRUrl: '',
    customerServiceContact: '请添加客服微信：xxxxx',
    orderId: null
  },

  onLoad(options) {
    const cart = wx.getStorageSync('cart') || [];
    const selectedItems = cart.filter(item => item.selected);

    const formattedItems = selectedItems.map(item => ({
      ...item,
      formattedSubtotal: util.formatPrice(item.price * item.quantity)
    }));

    this.setData({
      selectedItems: formattedItems,
      originalTotal: parseInt(options.original) || 0,
      finalTotal: parseInt(options.total) || 0,
      discountDesc: decodeURIComponent(options.desc || ''),
      paymentQRUrl: app.globalData.paymentQRUrl || '',
      customerServiceContact: app.globalData.customerServiceContact || '请添加客服微信：xxxxx'
    });
  },

  onSubmitOrder() {
    const items = this.data.selectedItems.map(item => ({
      _id: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: item.quantity
    }));

    wx.cloud.callFunction({
      name: 'createOrder',
      data: {
        items,
        originalPrice: this.data.originalTotal,
        discountDescription: this.data.discountDesc,
        finalPrice: this.data.finalTotal
      }
    }).then(res => {
      if (res.result && res.result.success) {
        this.setData({
          orderId: res.result.data._id,
          showPaymentModal: true
        });
      } else {
        wx.showToast({ title: '创建订单失败，请重试', icon: 'none' });
      }
    }).catch(() => {
      wx.showToast({ title: '网络错误，请重试', icon: 'none' });
    });
  },

  onCloseModal() {
    this.setData({ showPaymentModal: false });
  },

  onConfirmPaid() {
    // 清除购物车中已选中的商品
    let cart = wx.getStorageSync('cart') || [];
    const selectedIds = new Set(this.data.selectedItems.map(i => i._id));
    cart = cart.filter(item => !selectedIds.has(item._id));
    wx.setStorageSync('cart', cart);

    this.setData({ showPaymentModal: false });
    wx.showToast({ title: '订单已提交，请等待客服确认', icon: 'success' });
    setTimeout(() => {
      wx.switchTab({ url: '/pages/index/index' });
    }, 1500);
  },

  onCopyContact() {
    wx.setClipboardData({
      data: this.data.customerServiceContact.replace('请添加客服微信：', ''),
      success: () => wx.showToast({ title: '已复制', icon: 'none' })
    });
  },

  noop() {}
});
