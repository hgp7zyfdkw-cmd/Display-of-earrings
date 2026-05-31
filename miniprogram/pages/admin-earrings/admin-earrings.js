const util = require('../../utils/util.js');
const app = getApp();

Page({
  data: {
    earrings: [],
    customerContact: '',
    showEditModal: false,
    editingId: null,
    formData: {
      name: '',
      priceYuan: '',
      image: '',
      width: '',
      height: '',
      scaleRatio: '1.0',
      description: ''
    }
  },

  onLoad() {
    this.setData({ customerContact: app.globalData.customerServiceContact || '' });
    this.loadEarrings();
  },

  loadEarrings() {
    const adminPassword = wx.getStorageSync('adminPassword') || 'admin123';
    wx.cloud.callFunction({
      name: 'getEarrings',
      data: { page: 1, pageSize: 200 }
    }).then(res => {
      const earrings = (res.result && res.result.data) || [];
      earrings.forEach(e => {
        e.formattedPrice = util.formatPrice(e.price);
      });
      this.setData({ earrings });
    }).catch(err => {
      console.error('加载失败:', err);
    });
  },

  // 基础设置
  onContactInput(e) { this.setData({ customerContact: e.detail.value }); },

  onUploadPaymentQR() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      success: (res) => {
        wx.showLoading({ title: '上传中...' });
        const filePath = res.tempFilePaths[0];
        wx.cloud.uploadFile({
          cloudPath: 'settings/payment_qr_' + Date.now() + '.png',
          filePath
        }).then(uploadRes => {
          app.globalData.paymentQRUrl = uploadRes.fileID;
          wx.hideLoading();
          wx.showToast({ title: '收款码已上传', icon: 'success' });
        }).catch(() => {
          wx.hideLoading();
          wx.showToast({ title: '上传失败', icon: 'none' });
        });
      }
    });
  },

  onSaveSettings() {
    app.globalData.customerServiceContact = this.data.customerContact;
    wx.showToast({ title: '设置已保存', icon: 'success' });
  },

  // 耳钉操作
  onAddNew() {
    this.setData({
      showEditModal: true,
      editingId: null,
      formData: {
        name: '',
        priceYuan: '',
        image: '',
        width: '',
        height: '',
        scaleRatio: '1.0',
        description: ''
      }
    });
  },

  onEdit(e) {
    const earring = e.currentTarget.dataset.earring;
    this.setData({
      showEditModal: true,
      editingId: earring._id,
      formData: {
        name: earring.name || '',
        priceYuan: (earring.price / 100).toFixed(2),
        image: earring.image || '',
        width: String(earring.width || ''),
        height: String(earring.height || ''),
        scaleRatio: String(earring.scaleRatio || '1.0'),
        description: earring.description || ''
      }
    });
  },

  onCloseEditModal() {
    this.setData({ showEditModal: false, editingId: null });
  },

  onFormFieldChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    const formData = { ...this.data.formData, [field]: value };
    this.setData({ formData });
  },

  onUploadImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      success: (res) => {
        wx.showLoading({ title: '上传中...' });
        const filePath = res.tempFilePaths[0];
        wx.cloud.uploadFile({
          cloudPath: 'earrings/img_' + Date.now() + '.png',
          filePath
        }).then(uploadRes => {
          const formData = { ...this.data.formData, image: uploadRes.fileID };
          this.setData({ formData });
          wx.hideLoading();
          wx.showToast({ title: '图片已上传', icon: 'success' });
        }).catch(() => {
          wx.hideLoading();
          wx.showToast({ title: '上传失败', icon: 'none' });
        });
      }
    });
  },

  onSaveEarring() {
    const { name, priceYuan, image, width, height, scaleRatio, description } = this.data.formData;
    if (!name || !image) {
      wx.showToast({ title: '名称和图片为必填', icon: 'none' });
      return;
    }

    const price = Math.round(parseFloat(priceYuan || '0') * 100);
    const adminPassword = wx.getStorageSync('adminPassword') || 'admin123';

    const earring = {
      _id: this.data.editingId,
      name,
      price,
      image,
      width: parseFloat(width) || 0,
      height: parseFloat(height) || 0,
      scaleRatio: parseFloat(scaleRatio) || 1.0,
      description
    };

    const action = this.data.editingId ? 'update' : 'add';

    wx.cloud.callFunction({
      name: 'manageEarring',
      data: { action, password: adminPassword, earring }
    }).then(res => {
      if (res.result && res.result.success) {
        wx.showToast({ title: this.data.editingId ? '更新成功' : '添加成功', icon: 'success' });
        this.setData({ showEditModal: false, editingId: null });
        this.loadEarrings();
      } else {
        wx.showToast({ title: res.result.message || '操作失败', icon: 'none' });
      }
    }).catch(() => {
      wx.showToast({ title: '操作失败', icon: 'none' });
    });
  },

  onDelete(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复',
      success: (res) => {
        if (res.confirm) {
          const adminPassword = wx.getStorageSync('adminPassword') || 'admin123';
          wx.cloud.callFunction({
            name: 'manageEarring',
            data: { action: 'delete', password: adminPassword, earring: { _id: id } }
          }).then(res => {
            if (res.result && res.result.success) {
              wx.showToast({ title: '已删除', icon: 'success' });
              this.loadEarrings();
            }
          });
        }
      }
    });
  },

  noop() {}
});
