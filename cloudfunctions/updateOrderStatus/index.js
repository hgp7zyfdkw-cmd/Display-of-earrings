const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { password, orderId, status } = event;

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
    await db.collection('orders').doc(orderId).update({ data: { status } });
    return { success: true, message: '订单状态已更新' };
  } catch (err) {
    return { success: false, message: err.message };
  }
};
