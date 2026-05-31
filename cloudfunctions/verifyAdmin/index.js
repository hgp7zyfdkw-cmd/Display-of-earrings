const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async (event) => {
  const { password } = event;

  try {
    const db = cloud.database();
    const res = await db.collection('adminSettings')
      .where({ key: 'adminPassword' })
      .get();

    let adminPassword = 'admin123'; // 默认密码

    if (res.data.length > 0) {
      adminPassword = res.data[0].value;
    }

    if (password === adminPassword) {
      return { success: true, message: '验证成功' };
    } else {
      return { success: false, message: '密码错误' };
    }
  } catch (err) {
    // 如果 adminSettings 集合还不存在，使用默认密码
    if (password === 'admin123') {
      return { success: true, message: '验证成功' };
    }
    return { success: false, message: '密码错误' };
  }
};
