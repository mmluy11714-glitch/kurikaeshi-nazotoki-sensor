// 型づくりの小さな道具
export const ring = (ans, size, R, K) => { const set = [...new Set(K.chars(ans))]; return R.shuffle(set.concat(R.shuffle(K.G.filter(c => !set.includes(c))).slice(0, size - set.length))); };
export const okLen = (a, b) => (w, { K }) => K.chars(w).length >= a && K.chars(w).length <= b;
export const okDistinct = (w, { K }) => new Set(K.chars(w)).size === K.chars(w).length;
