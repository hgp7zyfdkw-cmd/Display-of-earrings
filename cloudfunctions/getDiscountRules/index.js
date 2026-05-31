const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async () => {
  try {
    const res = await db.collection('discountRules')
      .where({ isActive: true })
      .orderBy('threshold', 'desc')
      .get();
    return { success: true, data: res.data };
  } catch (err) {
    return { success: true, data: [] };
  }
};
