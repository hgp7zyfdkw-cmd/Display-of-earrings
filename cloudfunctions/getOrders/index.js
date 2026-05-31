const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { password, page = 1, pageSize = 20, status } = event;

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
    let query = db.collection('orders').orderBy('createTime', 'desc');

    if (status) {
      query = query.where({ status });
    }

    const countResult = await query.count();
    const total = countResult.total;

    const res = await query
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get();

    return {
      success: true,
      data: res.data,
      total,
      page,
      pageSize
    };
  } catch (err) {
    return { success: false, message: err.message, data: [], total: 0 };
  }
};
