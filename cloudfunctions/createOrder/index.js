const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { items, originalPrice, discountDescription, finalPrice } = event;

  if (!items || items.length === 0) {
    return { success: false, message: '订单不能为空' };
  }

  try {
    const order = {
      items,
      originalPrice,
      discountDescription: discountDescription || '',
      finalPrice,
      status: 'pending',  // pending | paid | shipped | completed
      createTime: Date.now(),
      orderNo: 'ED' + Date.now().toString(36).toUpperCase()
    };

    const res = await db.collection('orders').add({ data: order });
    return {
      success: true,
      data: { _id: res._id, ...order }
    };
  } catch (err) {
    return { success: false, message: err.message };
  }
};
