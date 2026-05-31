/**
 * 格式化价格显示
 */
function formatPrice(cents) {
  return (cents / 100).toFixed(2);
}

/**
 * 获取当前时间戳
 */
function now() {
  return Date.now();
}

/**
 * 生成唯一 ID
 */
function generateId() {
  return 'id_' + now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * 防抖
 */
function debounce(fn, delay) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * 节流
 */
function throttle(fn, interval) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    }
  };
}

/**
 * 计算优惠后价格
 */
function calcDiscount(originalPrice, discountRules) {
  let finalPrice = originalPrice;
  let description = '';

  if (!discountRules || discountRules.length === 0) {
    return { finalPrice, description: '' };
  }

  // 按 threshold 从高到低排序，优先匹配最高门槛
  const sorted = [...discountRules].sort((a, b) => b.threshold - a.threshold);

  for (const rule of sorted) {
    if (!rule.isActive) continue;
    if (originalPrice >= rule.threshold) {
      if (rule.type === 'discount') {
        finalPrice = originalPrice - rule.discountAmount;
        description = `满${formatPrice(rule.threshold)}减${formatPrice(rule.discountAmount)}`;
      } else if (rule.type === 'free_shipping') {
        description = `满${formatPrice(rule.threshold)}包邮`;
      }
      break;
    }
  }

  return {
    finalPrice: Math.max(0, finalPrice),
    description
  };
}

module.exports = {
  formatPrice,
  now,
  generateId,
  debounce,
  throttle,
  calcDiscount
};
