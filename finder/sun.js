// 해 위치와 폰 자세 계산 (ICF 미터와 같은 식)
const RAD = Math.PI / 180, clamp = (v, a, b) => Math.min(Math.max(v, a), b);
// 해 위치(NOAA 계산식, 대기 굴절 제외)
const wrap = d => ((d % 360) + 360) % 360;
function sunAt(ms, lat, lon) {
  const { sin, cos } = Math, d = ms / 864e5 + 2440587.5 - 2451545, t = d / 36525;
  const a = (357.52911 + t * (35999.05029 - 0.0001537 * t)) * RAD, n = (125.04 - 1934.136 * t) * RAD;
  const c = sin(a) * (1.914602 - t * (0.004817 + 0.000014 * t)) + sin(2 * a) * (0.019993 - 0.000101 * t) + sin(3 * a) * 0.000289;
  const l = (wrap(280.46646 + t * (36000.76983 + t * 0.0003032)) + c - 0.00569 - 0.00478 * sin(n)) * RAD;
  const e = (23.4392911 - 0.0130042 * t + 0.00256 * cos(n)) * RAD, dec = Math.asin(sin(e) * sin(l));
  const ra = Math.atan2(cos(e) * sin(l), cos(l)) / RAD, p = lat * RAD;
  const h = (wrap(280.46061837 + 360.98564736629 * d) + lon - ra) * RAD;
  return { ms, el: Math.asin(clamp(sin(p) * sin(dec) + cos(p) * cos(dec) * cos(h), -1, 1)) / RAD,
    az: wrap(Math.atan2(-cos(dec) * sin(h), cos(p) * sin(dec) - sin(p) * cos(dec) * cos(h)) / RAD) };
}
function sunDay(start, lat, lon) {
  const path = Array.from({ length: 289 }, (_, i) => sunAt(start + i * 3e5, lat, lon));
  const cross = (lv, up) => {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      if (up ? a.el < lv && b.el >= lv : a.el >= lv && b.el < lv) return a.ms + (b.ms - a.ms) * (lv - a.el) / (b.el - a.el);
    }
    return null;
  };
  return { path, rise: cross(-0.833, 1), set: cross(-0.833, 0), mb: cross(-6, 1), mg: cross(-4, 1), mge: cross(6, 1), eg: cross(6, 0), eb: cross(-4, 0), ebe: cross(-6, 0) };
}

// 폰 자세(도) → 폰 좌표축 세 개를 땅 좌표(동, 북, 위)로 나타낸 행렬
function attitude(alpha, beta, gamma) {
  const { sin, cos } = Math, [a, b, g] = [alpha * RAD, beta * RAD, gamma * RAD];
  return [[cos(a) * cos(g) - sin(a) * sin(b) * sin(g), -cos(b) * sin(a), cos(g) * sin(a) * sin(b) + cos(a) * sin(g)],
    [cos(g) * sin(a) + cos(a) * sin(b) * sin(g), cos(a) * cos(b), sin(a) * sin(g) - cos(a) * cos(g) * sin(b)],
    [-cos(b) * sin(g), sin(b), cos(b) * cos(g)]];
}
// 폰 위쪽이 가리키는 방위. 자이로 기준이라 나침반과의 차이(yaw)를 따로 더한다.
const topAzimuth = R => wrap(Math.atan2(R[0][1], R[1][1]) / RAD);
const lensAzimuth = R => wrap(Math.atan2(-R[0][2], -R[1][2]) / RAD);
if (typeof module !== 'undefined') module.exports = { sunAt, sunDay, attitude, topAzimuth, lensAzimuth, wrap };
