// 권역 지도 + 즉시 출고 피드

// 지도 좌표 변환: 경도 126.8~127.5, 위도 36.9~37.5 범위를 620×666 화면에 그림 (약 10px = 1km)
const MAP = { w: 620, h: 666, lng0: 126.8, lng1: 127.5, lat0: 36.9, lat1: 37.5, pxPerKm: 10 };
const px = (lng) => (lng - MAP.lng0) / (MAP.lng1 - MAP.lng0) * MAP.w;
const py = (lat) => (MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * MAP.h;

const GRADE = { A: '미개봉', B: '잔재·절단', C: '사용감' };
const won = (n) => '₩' + n.toLocaleString('ko-KR');

// 두 지점 사이 거리(km)
function distKm(lat1, lng1, lat2, lng2) {
  const r = Math.PI / 180, R = 6371;
  const a = Math.sin((lat2 - lat1) * r / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lng2 - lng1) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// 도착 총액 = 자재가 + 상·하차 + 운임 (모두 시연용 추정식)
function calc(item, km) {
  const goods = item.unitPrice * item.qty;
  const load = item.weightT > 2 ? 80000 : item.weightT > 0.5 ? 50000 : 30000;
  const freight = item.weightT <= 1
    ? 70000 + 1800 * km    // 1톤 용달
    : 150000 + 3000 * km;  // 5톤 카고
  const f = Math.round(freight / 1000) * 1000;
  return { goods, load, freight: f, total: goods + load + f };
}

const state = { site: 'dongtan', radius: 30, cat: '전체', grades: new Set(['A', 'B', 'C']), sort: 'total' };
const $ = (s) => document.querySelector(s);

function compute() {
  const me = SITES[state.site];
  const inRadius = ITEMS
    .map(it => ({ ...it, km: distKm(me.lat, me.lng, it.lat, it.lng) }))
    .filter(it => it.km <= state.radius)
    .map(it => ({ ...it, ...calc(it, it.km) }));
  // 합짐: 서로 6km 이내에 있는 다른 매물이 있으면 운임 30% 절감
  inRadius.forEach(it => {
    it.mates = inRadius.filter(o => o.id !== it.id && distKm(it.lat, it.lng, o.lat, o.lng) <= 6).length;
    it.mergedTotal = it.goods + it.load + Math.round(it.freight * 0.7 / 1000) * 1000;
  });
  const list = inRadius.filter(it =>
    (state.cat === '전체' || it.cat === state.cat) && state.grades.has(it.grade));
  list.sort((a, b) => state.sort === 'km' ? a.km - b.km : a.total - b.total);
  return list;
}

function drawMap(list) {
  const me = SITES[state.site];
  let s = '';
  for (let i = 0; i <= 620; i += 100) s += `<line x1="${i}" y1="0" x2="${i}" y2="666" class="m-grid"/>`;
  for (let j = 0; j <= 666; j += 100) s += `<line x1="0" y1="${j}" x2="620" y2="${j}" class="m-grid"/>`;
  PLACES.forEach(p => s += `<text x="${px(p.lng)}" y="${py(p.lat)}" class="m-place">${p.n}</text>`);
  [15, 30].forEach(r => s += `<circle cx="${px(me.lng)}" cy="${py(me.lat)}" r="${r * MAP.pxPerKm}" class="m-ring${r === state.radius ? ' on' : ''}"/>`);
  list.forEach(it => {
    s += `<g class="pin g-${it.grade}" data-id="${it.id}" tabindex="0" role="button" aria-label="${it.name}, ${it.grade}등급, ${it.zone}">
      <circle cx="${px(it.lng)}" cy="${py(it.lat)}" r="13"/><text x="${px(it.lng)}" y="${py(it.lat) + 4}">${it.grade}</text></g>`;
  });
  s += `<g><rect x="${px(me.lng) - 9}" y="${py(me.lat) - 9}" width="18" height="18" class="m-me"/>
    <text x="${px(me.lng)}" y="${py(me.lat) + 26}" class="m-mename">내 현장</text></g>`;
  $('#map').innerHTML = s;
  document.querySelectorAll('.pin').forEach(p => {
    p.addEventListener('click', () => focusItem(p.dataset.id, true));
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focusItem(p.dataset.id); } });
  });
}

function cardHtml(it) {
  const internal = it.internalHours > 0
    ? `<span class="chip in">사내 우선 · ${it.internalHours}시간 후 외부 공개</span>` : '';
  const cert = it.cert ? `<span class="chip ok">${it.cert}</span>` : `<span class="chip warn">성적서 미확인</span>`;
  const merge = it.mates > 0 ? `<span class="chip mg">합짐 가능 ${it.mates}곳 · 합짐 시 ${won(it.mergedTotal)}</span>` : '';
  return `<article class="item" id="item-${it.id}" data-id="${it.id}">
    <div class="item-top"><span class="grade g-${it.grade}">${it.grade} ${GRADE[it.grade]}</span>
      <span class="cat">${it.cat}</span>${internal}</div>
    <h3>${it.name}</h3>
    <p class="spec">${it.spec} · ${it.qty.toLocaleString()}${it.unit} · ${it.zone} · <b>${it.km.toFixed(1)}km</b></p>
    <div class="chips"><span class="chip ok">소유권 확인</span>${cert}${merge}</div>
    <div class="price"><div><small>내 현장 도착 총액 (추정)</small><b>${won(it.total)}</b></div>
      <button class="btn sm" type="button" data-order="${it.id}">주문 요청</button></div>
    <details><summary>총액 내역 보기</summary>
      <table><tr><td>자재가 (${won(it.unitPrice)} × ${it.qty.toLocaleString()}${it.unit})</td><td>${won(it.goods)}</td></tr>
      <tr><td>상·하차</td><td>${won(it.load)}</td></tr>
      <tr><td>운임 (${it.weightT <= 1 ? '1톤' : '5톤'} · ${it.km.toFixed(1)}km)</td><td>${won(it.freight)}</td></tr>
      <tr class="sum"><td>도착 총액</td><td>${won(it.total)}</td></tr></table></details>
  </article>`;
}

function render() {
  const list = compute();
  drawMap(list);
  $('#count').textContent = `${SITES[state.site].name} 반경 ${state.radius}km · ${list.length}건`;
  $('#feed').innerHTML = list.length ? list.map(cardHtml).join('')
    : '<p class="empty">조건에 맞는 자재가 없습니다. 반경을 넓히거나 필터를 풀어 보세요.</p>';
  document.querySelectorAll('.item').forEach(el => {
    el.addEventListener('mouseenter', () => markPin(el.dataset.id, true));
    el.addEventListener('mouseleave', () => markPin(el.dataset.id, false));
  });
  document.querySelectorAll('[data-order]').forEach(b => b.addEventListener('click', toast));
}

function markPin(id, on) {
  const p = document.querySelector(`.pin[data-id="${id}"]`);
  if (p) p.classList.toggle('hot', on);
}
function focusItem(id) {
  const el = document.getElementById('item-' + id);
  if (!el) return;
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 1500);
}
function toast() {
  const t = $('#toast');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// 필터 연결
$('#site').addEventListener('change', e => { state.site = e.target.value; render(); });
$('#radius').addEventListener('change', e => { state.radius = +e.target.value; render(); });
$('#sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
document.querySelectorAll('#cats button').forEach(b => b.addEventListener('click', () => {
  state.cat = b.dataset.cat;
  document.querySelectorAll('#cats button').forEach(x => x.classList.toggle('on', x === b));
  render();
}));
document.querySelectorAll('#grades input').forEach(c => c.addEventListener('change', () => {
  c.checked ? state.grades.add(c.value) : state.grades.delete(c.value);
  render();
}));


render();
