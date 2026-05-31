Page({
  data: {
    earring: null,
    showToast: false
  },

  onLoad(options) {
    const id = options.id;
    this.loadEarring(id);
  },

  loadEarring(id) {
    wx.cloud.callFunction({
      name: 'getEarrings',
      data: { page: 1, pageSize: 200 }
    }).then(res => {
      const earrings = (res.result && res.result.data) || [];
      const earring = earrings.find(e => e._id === id);
      if (earring) {
        this.setData({ earring });
      }
    }).catch(err => {
      console.error('加载耳钉失败:', err);
    });
  },

  onPreviewImage() {
    wx.previewImage({
      urls: [this.data.earring.image],
      current: this.data.earring.image
    });
  },

  addToCart() {
    const earring = this.data.earring;
    let cart = wx.getStorageSync('cart') || [];

    const exist = cart.find(item => item._id === earring._id);
    if (exist) {
      exist.quantity += 1;
    } else {
      cart.push({
        _id: earring._id,
        name: earring.name,
        price: earring.price,
        image: earring.image,
        scaleRatio: earring.scaleRatio,
        width: earring.width,
        height: earring.height,
        quantity: 1,
        selected: true
      });
    }

    wx.setStorageSync('cart', cart);
    this.setData({ showToast: true });
    setTimeout(() => this.setData({ showToast: false }), 1500);
  },

  goTryOn() {
    const earring = this.data.earring;
    wx.navigateTo({
      url: `/pages/tryon/tryon?earringId=${earring._id}`
    });
  }
});
