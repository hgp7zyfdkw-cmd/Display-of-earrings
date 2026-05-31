Page({
  data: {
    earModelUrl: '',
    availableEarrings: [],
    placedEarrings: [],
    selectedId: null,
    selectedRotation: 0,
    selectedScale: '1.0',
    showReference: false,
    addingId: null
  },

  onLoad(options) {
    // 获取系统信息，计算耳模区域大小
    const sysInfo = wx.getSystemInfoSync();
    const areaWidth = sysInfo.windowWidth;
    const areaHeight = sysInfo.windowHeight * 0.55;
    this.areaWidth = areaWidth;
    this.areaHeight = areaHeight;

    this.loadEarrings();

    // 如果有传参，自动添加该耳钉
    if (options && options.earringId) {
      this.pendingEarringId = options.earringId;
    }
  },

  loadEarrings() {
    wx.cloud.callFunction({
      name: 'getEarrings',
      data: { page: 1, pageSize: 200 }
    }).then(res => {
      const earrings = (res.result && res.result.data) || [];
      const activeEarrings = earrings.filter(e => e.isActive !== false);
      this.setData({ availableEarrings: activeEarrings });

      // 自动添加指定耳钉
      if (this.pendingEarringId) {
        const target = activeEarrings.find(e => e._id === this.pendingEarringId);
        if (target) {
          this.addEarringToCanvas(target);
        }
        this.pendingEarringId = null;
      }
    }).catch(err => {
      console.error('加载耳钉失败:', err);
    });
  },

  // 添加耳钉到画布
  addEarringToCanvas(earring) {
    const baseScale = parseFloat(earring.scaleRatio) || 1.0;
    const placed = this.data.placedEarrings;

    // 默认位置：耳模中心偏下（模拟耳垂位置）
    const defaultX = this.areaWidth * 0.25;
    const defaultY = this.areaHeight * 0.45;

    // 计算偏移，避免重叠
    const offsetX = (placed.length % 3) * 40;
    const offsetY = (placed.length % 3) * 40;

    const newItem = {
      id: 'ep_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      _id: earring._id,
      name: earring.name,
      image: earring.image,
      price: earring.price,
      x: defaultX + offsetX,
      y: defaultY + offsetY,
      rotation: 0,
      scale: baseScale,
      width: earring.width || 30,
      height: earring.height || 30
    };

    placed.push(newItem);
    this.setData({
      placedEarrings: placed,
      selectedId: newItem.id,
      selectedRotation: 0,
      selectedScale: baseScale.toFixed(1),
      addingId: earring._id
    });

    setTimeout(() => this.setData({ addingId: null }), 300);
  },

  // 从底部面板添加
  onAddToCanvas(e) {
    const earring = e.currentTarget.dataset.earring;
    this.addEarringToCanvas(earring);
  },

  // 选中耳钉
  onSelectEarring(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.placedEarrings.find(p => p.id === id);
    if (item) {
      this.setData({
        selectedId: id,
        selectedRotation: item.rotation,
        selectedScale: item.scale.toFixed(1)
      });
    }
  },

  // 拖动结束
  onEarringMove(e) {
    const id = e.currentTarget.dataset.id;
    const { x, y } = e.detail;
    const placed = this.data.placedEarrings;
    const idx = placed.findIndex(p => p.id === id);
    if (idx >= 0) {
      placed[idx].x = x;
      placed[idx].y = y;
      this.setData({ placedEarrings: placed });
    }
  },

  // 旋转
  onRotateLeft() {
    this.adjustSelected('rotation', -15);
  },
  onRotateRight() {
    this.adjustSelected('rotation', 15);
  },

  // 缩放
  onScaleUp() {
    this.adjustSelected('scale', 0.1);
  },
  onScaleDown() {
    this.adjustSelected('scale', -0.1);
  },

  adjustSelected(field, delta) {
    const placed = this.data.placedEarrings;
    const idx = placed.findIndex(p => p.id === this.data.selectedId);
    if (idx < 0) return;

    placed[idx][field] = Math.round((placed[idx][field] + delta) * 10) / 10;

    // 限制范围
    if (field === 'scale') {
      placed[idx].scale = Math.max(0.3, Math.min(3.0, placed[idx].scale));
    }
    if (field === 'rotation') {
      placed[idx].rotation = ((placed[idx].rotation % 360) + 360) % 360;
    }

    this.setData({
      placedEarrings: placed,
      selectedRotation: placed[idx].rotation,
      selectedScale: placed[idx].scale.toFixed(1)
    });
  },

  // 删除
  onDeleteEarring(e) {
    const id = e.currentTarget.dataset.id;
    const placed = this.data.placedEarrings.filter(p => p.id !== id);
    this.setData({
      placedEarrings: placed,
      selectedId: placed.length > 0 ? placed[placed.length - 1].id : null,
      selectedRotation: placed.length > 0 ? placed[placed.length - 1].rotation : 0,
      selectedScale: placed.length > 0 ? placed[placed.length - 1].scale.toFixed(1) : '1.0'
    });
  },

  // 参照物切换
  onToggleReference() {
    this.setData({ showReference: !this.data.showReference });
  },

  // 清空所有
  onClearAll() {
    wx.showModal({
      title: '确认',
      content: '确定要清空所有耳钉吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            placedEarrings: [],
            selectedId: null
          });
        }
      }
    });
  },

  // 全部加入购物车
  onAddAllToCart() {
    if (this.data.placedEarrings.length === 0) {
      wx.showToast({ title: '请先添加耳钉', icon: 'none' });
      return;
    }

    let cart = wx.getStorageSync('cart') || [];
    this.data.placedEarrings.forEach(p => {
      const exist = cart.find(c => c._id === p._id);
      if (exist) {
        exist.quantity += 1;
      } else {
        cart.push({
          _id: p._id,
          name: p.name,
          price: p.price,
          image: p.image,
          scaleRatio: p.scale,
          width: p.width,
          height: p.height,
          quantity: 1,
          selected: true
        });
      }
    });

    wx.setStorageSync('cart', cart);
    wx.showToast({ title: `已添加 ${this.data.placedEarrings.length} 款到购物车`, icon: 'success' });
    wx.setTabBarBadge({ index: 2, text: String(cart.length) });
  }
});
