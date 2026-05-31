const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { action, password, rule } = event;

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
          type: rule.type,               // 'discount' | 'free_shipping'
          threshold: rule.threshold,     // 门槛金额（分）
          discountAmount: rule.discountAmount || 0,
          description: rule.description || '',
          isActive: rule.isActive !== undefined ? rule.isActive : true,
          createTime: Date.now()
        };
        const res = await db.collection('discountRules').add({ data });
        return { success: true, data: { _id: res._id, ...data } };
      }
      case 'update': {
        const updateData = {};
        if (rule.type !== undefined) updateData.type = rule.type;
        if (rule.threshold !== undefined) updateData.threshold = rule.threshold;
        if (rule.discountAmount !== undefined) updateData.discountAmount = rule.discountAmount;
        if (rule.description !== undefined) updateData.description = rule.description;
        if (rule.isActive !== undefined) updateData.isActive = rule.isActive;
        await db.collection('discountRules').doc(rule._id).update({ data: updateData });
        return { success: true, message: '更新成功' };
      }
      case 'delete': {
        await db.collection('discountRules').doc(rule._id).remove();
        return { success: true, message: '删除成功' };
      }
      case 'list': {
        const res = await db.collection('discountRules').orderBy('threshold', 'desc').get();
        return { success: true, data: res.data };
      }
      default:
        return { success: false, message: '未知操作' };
    }
  } catch (err) {
    return { success: false, message: err.message };
  }
};
