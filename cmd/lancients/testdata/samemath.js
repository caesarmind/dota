// The standard leaves the last digit of these functions to each engine, and one digit is enough to send two matches different
// ways. To compare engines, both use these instead.
const { PI } = Math;

const sin = (x) => {
  x -= Math.round(x / (2 * PI)) * 2 * PI;
  if (x > PI / 2) x = PI - x;
  else if (x < -PI / 2) x = -PI - x;
  const q = x * x;
  return x * (1 + q * (-1 / 6 + q * (1 / 120 + q * (-1 / 5040 + q * (1 / 362880 + q * (-1 / 39916800 + q * (1 / 6227020800 - q / 1307674368000)))))));
};
/** For 0 to 1. */
const atan = (x) => {
  for (let i = 0; i < 3; i++) x /= 1 + Math.sqrt(1 + x * x);
  const q = x * x;
  return 8 * x * (1 - q * (1 / 3 - q * (1 / 5 - q * (1 / 7 - q * (1 / 9 - q / 11)))));
};

Math.sin = sin;
Math.cos = (x) => sin(x + PI / 2);
Math.hypot = (x, y) => Math.sqrt(x * x + y * y);
Math.atan2 = (y, x) => {
  const a = Math.abs(x);
  const b = Math.abs(y);
  let r = a + b === 0 ? 0 : b > a ? PI / 2 - atan(a / b) : atan(b / a);
  if (x < 0) r = PI - r;
  return y < 0 ? -r : r;
};
