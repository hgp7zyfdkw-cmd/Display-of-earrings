const util = require('../../utils/util.js');

Page({
  data: {
    cart: [],
    discountRules: [],
    discountDescription: '',
    allSelected: false,
    selectedCount: 0,
    originalTotal: 0,
    finalTotal: 0
  },

  onShow() {
    this.loadCart();
    this.loadDiscountRules();
  },

  loadCart() {
    const cart = wx.getStorageSync('cart') || [];
    this.setData({ cart });
    this.calcTotal();
    this.updateBadge();
  },

  loadDiscountRules() {
    wx.cloud.callFunction({
      name: 'getDiscountRules'
    }).then(res => {
      const rules = (res.result && res.result.data) || [];
      this.setData({ discountRules: rules });
      this.calcTotal();
    }).catch(() => {});
  },

  calcTotal() {
    const cart = this.data.cart;
    const selected = cart.filter(item => item.selected);
    const originalTotal = selected.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const result = util.calcDiscount(originalTotal, this.data.discountRules);
    const allSelected = cart.length > 0 && cart.every(item => item.selected);

    this.setData({
      selectedCount: selected.length,
      originalTotal: originalTotal,
      finalTotal: result.finalPrice,
      discountDescription: result.description,
      allSelected
    });
  },

  onToggleSelect(e) {
    const id = e.detail.id;
    const cart = this.data.cart;
    const item = cart.find(i => i._id === id);
    if (item) {
      item.selected = !item.selected;
      wx.setStorageSync('cart', cart);
      this.setData({ cart });
      this.calcTotal();
    }
  },

  onChangeQty(e) {
    const { id, delta } = e.detail;
    const cart = this.data.cart;
    const item = cart.find(i => i._id === id);
    if (!item) return;

    item.quantity = Math.max(1, item.quantity + delta);
    wx.setStorageSync('cart', cart);
    this.setData({ cart });
    this.calcTotal();
  },

  onToggleAll() {
    const cart = this.data.cart;
    const newState = !this.data.allSelected;
    cart.forEach(item => { item.selected = newState; });
    wx.setStorageSync('cart', cart);
    this.setData({ cart });
    this.calcTotal();
  },

  onCheckout() {
    if (this.data.selectedCount === 0) return;

    wx.navigateTo({
      url: `/pages/checkout/checkout?total=${this.data.finalTotal}&original=${this.data.originalTotal}&desc=${encodeURIComponent(this.data.discountDescription)}`
    });
  },

  goShop() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  updateBadge() {
    const cart = wx.getStorageSync('cart') || [];
    const count = cart.length;
    if (count > 0) {
      wx.setTabBarBadge({ index: 2, text: String(count) });
    } else {
      wx.removeTabBarBadge({ index: 2 });
    }
  }
});
