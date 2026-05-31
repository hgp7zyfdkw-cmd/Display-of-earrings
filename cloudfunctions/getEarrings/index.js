const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { page = 1, pageSize = 50 } = event;

  try {
    const countResult = await db.collection('earrings').count();
    const total = countResult.total;

    const res = await db.collection('earrings')
      .orderBy('createTime', 'desc')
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
    return {
      success: false,
      data: [],
      total: 0,
      error: err.message
    };
  }
};
