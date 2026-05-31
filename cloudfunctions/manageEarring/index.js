const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { action, password, earring } = event;

  // 验证管理员
  try {
    const adminRes = await db.collection('adminSettings').where({ key: 'adminPassword' }).get();
    const adminPassword = adminRes.data.length > 0 ? adminRes.data[0].value : 'admin123';
    if (password !== adminPassword) {
      return { success: false, message: '管理员密码错误' };
    }
  } catch (err) {
    if (password !== 'admin123') {
      return { success: false, message: '管理员密码错误' };
    }
  }

  try {
    switch (action) {
      case 'add': {
        const data = {
          name: earring.name,
          price: earring.price,           // 单位：分
          image: earring.image,           // 云存储 fileID
          earModelImage: earring.earModelImage || '',
          scaleRatio: earring.scaleRatio || 1.0,  // 耳钉相对耳模的比例
          width: earring.width || 200,    // 展示宽度 (rpx)
          height: earring.height || 200,
          description: earring.description || '',
          createTime: Date.now(),
          isActive: true
        };
        const res = await db.collection('earrings').add({ data });
        return { success: true, data: { _id: res._id, ...data } };
      }

      case 'update': {
        const updateData = {};
        if (earring.name !== undefined) updateData.name = earring.name;
        if (earring.price !== undefined) updateData.price = earring.price;
        if (earring.image !== undefined) updateData.image = earring.image;
        if (earring.earModelImage !== undefined) updateData.earModelImage = earring.earModelImage;
        if (earring.scaleRatio !== undefined) updateData.scaleRatio = earring.scaleRatio;
        if (earring.width !== undefined) updateData.width = earring.width;
        if (earring.height !== undefined) updateData.height = earring.height;
        if (earring.description !== undefined) updateData.description = earring.description;
        if (earring.isActive !== undefined) updateData.isActive = earring.isActive;

        await db.collection('earrings').doc(earring._id).update({ data: updateData });
        return { success: true, message: '更新成功' };
      }

      case 'delete': {
        await db.collection('earrings').doc(earring._id).remove();
        return { success: true, message: '删除成功' };
      }

      default:
        return { success: false, message: '未知操作' };
    }
  } catch (err) {
    return { success: false, message: err.message };
  }
};
