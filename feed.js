// 자재 디렉터리 (목록·격자·지도 + 상세 서랍) — 시연용 데이터

// 지도 좌표 변환: 경도 126.8~127.5, 위도 36.9~37.5 범위를 620×666 화면에 그림 (약 10px = 1km)
const MAP = { w: 620, h: 666, lng0: 126.8, lng1: 127.5, lat0: 36.9, lat1: 37.5, pxPerKm: 10 };
const px = (lng) => (lng - MAP.lng0) / (MAP.lng1 - MAP.lng0) * MAP.w;
const py = (lat) => (MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * MAP.h;

const GRADE = { A: '미개봉', B: '잔재·절단', C: '사용감' };
const won = (n) => '₩' + n.toLocaleString('ko-KR');
const $ = (s) => document.querySelector(s);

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

const state = { site: 'dongtan', radius: 30, cat: '전체', grades: new Set(['A', 'B', 'C']), sort: 'total', q: '', view: 'list' };
const catIdx = (c) => CATS.indexOf(c);
let sel = null;       // 서랍에서 열려 있는 자재
let lastFocus = null;

// 거리·등급·검색어 조건을 적용한 목록과, 품목별 건수
function compute() {
  const me = SITES[state.site];
  const q = state.q.trim().toLowerCase();
  const base = ITEMS
    .map(it => ({ ...it, km: distKm(me.lat, me.lng, it.lat, it.lng) }))
    .filter(it => it.km <= state.radius)
    .map(it => ({ ...it, ...calc(it, it.km) }));
  // 합짐: 서로 6km 이내에 있는 다른 매물이 있으면 운임 30% 절감
  base.forEach(it => {
    it.mates = base.filter(o => o.id !== it.id && distKm(it.lat, it.lng, o.lat, o.lng) <= 6).length;
    it.mergedTotal = it.goods + it.load + Math.round(it.freight * 0.7 / 1000) * 1000;
  });
  const pool = base.filter(it => state.grades.has(it.grade) &&
    (!q || (it.name + it.spec + it.zone + it.cat).toLowerCase().includes(q)));
  const counts = { 전체: pool.length };
  CATS.forEach(c => counts[c] = pool.filter(it => it.cat === c).length);
  const list = pool.filter(it => state.cat === '전체' || it.cat === state.cat);
  const by = { total: (a, b) => a.total - b.total, km: (a, b) => a.km - b.km, new: (a, b) => a.age - b.age };
  list.sort(by[state.sort]);
  return { list, counts, all: base };
}

// 지도 바탕: 회색조 지도 타일 (© OpenStreetMap contributors). 타일 좌표를 우리 화면 좌표로 환산해 배치
const tx = (lng, z) => (lng + 180) / 360 * 2 ** z;
const ty = (lat, z) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z; };
const lngOf = (x, z) => x / 2 ** z * 360 - 180;
const latOf = (y, z) => 180 / Math.PI * Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / 2 ** z));
// b: 그릴 범위(경위도). 생략하면 지도 전체
function tilesSvg(z, b = MAP) {
  let s = '';
  for (let x = Math.floor(tx(b.lng0, z)); x <= Math.floor(tx(b.lng1, z)); x++) {
    for (let y = Math.floor(ty(b.lat1, z)); y <= Math.floor(ty(b.lat0, z)); y++) {
      const x0 = px(lngOf(x, z)), x1 = px(lngOf(x + 1, z)), y0 = py(latOf(y, z)), y1 = py(latOf(y + 1, z));
      s += `<image href="https://tile.openstreetmap.org/${z}/${x}/${y}.png" x="${x0 - .4}" y="${y0 - .4}" width="${x1 - x0 + .8}" height="${y1 - y0 + .8}" preserveAspectRatio="none"/>`;
    }
  }
  return s;
}
// 강조색 불규칙 다각형 (내 현장·강조 노드용). r은 대략적인 반지름
const blob = (cx, cy, r, k) => {
  const p = [[-1, -.55], [-.25, -1], [.9, -.8], [1, .25], [.3, 1], [-.8, .7]];
  return p.map(([a, b]) => `${(cx + a * r * (1 + (k % 3) * .06)).toFixed(1)},${(cy + b * r).toFixed(1)}`).join(' ');
};

// ----- 지도 확대·이동 -----
const view = { k: 1, x: 0, y: 0 };
let mapItems = new Map();
let tileTimer = null, dragged = false;
const mapSvg = $('#map'), tip = $('#tip');

function applyView() {
  const w = MAP.w / view.k, h = MAP.h / view.k;
  view.x = Math.min(Math.max(view.x, 0), MAP.w - w);
  view.y = Math.min(Math.max(view.y, 0), MAP.h - h);
  mapSvg.setAttribute('viewBox', `${view.x.toFixed(1)} ${view.y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  // 핀·라벨은 확대해도 같은 크기로 보이게 역배율 적용
  mapSvg.querySelectorAll('[data-at]').forEach(el => {
    const [x, y] = el.dataset.at.split(',');
    el.setAttribute('transform', `translate(${x} ${y}) scale(${(1 / view.k).toFixed(3)})`);
  });
  $('#zin').disabled = view.k >= 12; $('#zout').disabled = view.k <= 1; $('#zrst').disabled = view.k === 1;
  clearTimeout(tileTimer); tileTimer = setTimeout(drawDetailTiles, 150);
}
// 확대하면 보이는 영역만 더 자세한 타일로 덧그림
function drawDetailTiles() {
  const g = $('#tdet'); if (!g) return;
  if (view.k < 1.5) { g.innerHTML = ''; return; }
  const z = Math.min(15, 11 + Math.ceil(Math.log2(view.k)));
  const w = MAP.w / view.k, h = MAP.h / view.k;
  const lngAt = (x) => MAP.lng0 + x / MAP.w * (MAP.lng1 - MAP.lng0);
  const latAt = (y) => MAP.lat1 - y / MAP.h * (MAP.lat1 - MAP.lat0);
  g.innerHTML = tilesSvg(z, { lng0: lngAt(view.x), lng1: lngAt(view.x + w), lat1: latAt(view.y), lat0: latAt(view.y + h) });
}
function toSvg(cx, cy) {
  const p = mapSvg.createSVGPoint(); p.x = cx; p.y = cy;
  return p.matrixTransform(mapSvg.getScreenCTM().inverse());
}
function zoomAt(cx, cy, f) {
  const nk = Math.min(12, Math.max(1, view.k * f));
  if (nk === view.k) return;
  const p = toSvg(cx, cy);
  view.x = p.x - (p.x - view.x) * view.k / nk;
  view.y = p.y - (p.y - view.y) * view.k / nk;
  view.k = nk; hideTip(); applyView();
}
const centerZoom = (f) => { const r = mapSvg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, f); };
mapSvg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.3 : 1 / 1.3); }, { passive: false });
$('#zin').addEventListener('click', () => centerZoom(1.6));
$('#zout').addEventListener('click', () => centerZoom(1 / 1.6));
$('#zrst').addEventListener('click', () => { view.k = 1; view.x = 0; view.y = 0; applyView(); });
mapSvg.addEventListener('pointerdown', e => {
  if (e.button !== 0 || view.k === 1) return;
  const sx = e.clientX, sy = e.clientY, vx = view.x, vy = view.y;
  const unit = (MAP.w / view.k) / mapSvg.clientWidth;
  dragged = false;
  const move = ev => {
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    dragged = true; hideTip(); mapSvg.classList.add('drag');
    view.x = vx - dx * unit; view.y = vy - dy * unit; applyView();
  };
  const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); mapSvg.classList.remove('drag'); setTimeout(() => { dragged = false; }); };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
});
mapSvg.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); } }, true);

// ----- 자재 안내창 (마우스를 올리거나 키보드로 핀에 이동하면 표시) -----
function tipHtml(it) {
  return `<b>${it.name}</b>${it.cat} · ${it.spec}<br>${it.qty.toLocaleString()}${it.unit} · ${it.zone}<br>
    <span class="tg">${it.grade} ${GRADE[it.grade]}</span>${it.mates > 0 ? '<span class="tg">합짐 가능</span>' : ''}${it.internalHours > 0 ? '<span class="tg">사내 우선</span>' : ''}
    <span class="tp">${won(it.total)} <small style="font-weight:500">도착 총액 · ${it.km.toFixed(1)}km</small></span>`;
}
function showTip(it, cx, cy) {
  tip.innerHTML = tipHtml(it); tip.hidden = false; placeTip(cx, cy);
}
function placeTip(cx, cy) {
  const r = tip.parentElement.getBoundingClientRect();
  let x = cx - r.left + 14, y = cy - r.top + 14;
  if (x + tip.offsetWidth > r.width - 6) x = cx - r.left - tip.offsetWidth - 14;
  if (y + tip.offsetHeight > r.height - 6) y = cy - r.top - tip.offsetHeight - 14;
  tip.style.left = Math.max(4, x) + 'px'; tip.style.top = Math.max(4, y) + 'px';
}
function hideTip() { tip.hidden = true; }

function drawMap(list) {
  const me = SITES[state.site];
  const mx = px(me.lng), my = py(me.lat);
  mapItems = new Map(list.map(it => [it.id, it]));
  let s = `<g class="m-tiles"><g>${tilesSvg(11)}</g><g id="tdet"></g></g>`;
  PLACES.forEach(p => s += `<text data-at="${px(p.lng).toFixed(1)},${py(p.lat).toFixed(1)}" class="m-place">${p.n}</text>`);
  // 동심원: 5km·15km·30km
  [5, 15, 30].forEach(r => s += `<circle cx="${mx}" cy="${my}" r="${r * MAP.pxPerKm}" class="m-ring${r === state.radius ? ' on' : ''}"/>`);
  // 합짐 연결선: 각 자재를 6km 이내 가장 가까운 자재와 연결
  const done = new Set();
  list.forEach(a => {
    let best = null, bd = 6;
    list.forEach(b => { if (b.id === a.id) return; const d = distKm(a.lat, a.lng, b.lat, b.lng); if (d < bd) { bd = d; best = b; } });
    const key = best && [a.id, best.id].sort().join('-');
    if (best && !done.has(key)) { done.add(key); s += `<line x1="${px(a.lng)}" y1="${py(a.lat)}" x2="${px(best.lng)}" y2="${py(best.lat)}" class="m-link"/>`; }
  });
  // 내 현장 → 자재 강조선 (마우스를 올리거나 선택한 자재만 보임)
  list.forEach(it => s += `<line x1="${mx}" y1="${my}" x2="${px(it.lng)}" y2="${py(it.lat)}" class="m-to${it.id === sel ? ' on' : ''}" data-to="${it.id}"/>`);
  // 자재 핀: 검정 별표, 올리거나 선택하면 강조색 면이 뜸
  list.forEach(it => {
    s += `<g class="pin g-${it.grade}${it.id === sel ? ' sel' : ''}" data-id="${it.id}" data-at="${px(it.lng).toFixed(1)},${py(it.lat).toFixed(1)}" tabindex="0" role="button" aria-label="${it.name}, ${it.grade}등급, ${it.zone}">
      <polygon class="m-blob" points="${blob(0, 1, 12, it.id)}"/><circle class="m-hit" cx="0" cy="0" r="11"/>
      <text class="m-star sm" x="0" y="7">*</text><text class="m-g" x="7" y="-2">${it.grade}</text></g>`;
  });
  s += `<g class="m-me" data-at="${mx.toFixed(1)},${my.toFixed(1)}"><polygon points="${blob(0, 0, 30, 1)}"/><text class="m-star lg" x="0" y="20">*</text>
    <text x="0" y="50" class="m-mename">내 현장</text></g>`;
  mapSvg.innerHTML = s;
  hideTip();
  document.querySelectorAll('.pin').forEach(p => {
    const it = mapItems.get(+p.dataset.id);
    p.addEventListener('click', () => openDrawer(+p.dataset.id, p));
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrawer(+p.dataset.id, p); } });
    p.addEventListener('mouseenter', e => { markPin(p.dataset.id, true); if (!dragged) showTip(it, e.clientX, e.clientY); });
    p.addEventListener('mousemove', e => { if (!tip.hidden) placeTip(e.clientX, e.clientY); });
    p.addEventListener('mouseleave', () => { markPin(p.dataset.id, false); hideTip(); });
    p.addEventListener('focus', () => { const r = p.getBoundingClientRect(); showTip(it, r.right, r.top); });
    p.addEventListener('blur', hideTip);
  });
  applyView();
}

const thumb = (it, big) => `<span class="thumb c${catIdx(it.cat)}${big ? ' lg' : ''}" aria-hidden="true">${it.cat.slice(0, 2)}<b class="g-${it.grade}">${it.grade}</b></span>`;
const flags = (it) => (it.internalHours > 0 ? '<span class="dot in">사내 우선</span>' : '') + (it.mates > 0 ? '<span class="dot mg">합짐 가능</span>' : '');

function rowHtml(it) {
  return `<li><button type="button" class="drow" id="item-${it.id}" data-id="${it.id}">
    ${thumb(it)}
    <span class="row-main"><span class="row-name">${it.name}</span>
      <span class="row-meta">${it.cat} · ${it.spec} · ${it.qty.toLocaleString()}${it.unit} · ${it.zone} ${flags(it)}</span></span>
    <span class="row-side"><b>${won(it.total)}</b><small>${it.km.toFixed(1)}km · 도착 총액</small></span></button></li>`;
}
function tileHtml(it) {
  return `<li><button type="button" class="tile" id="item-${it.id}" data-id="${it.id}">
    ${thumb(it, true)}
    <span class="tile-name">${it.name}</span>
    <span class="tile-meta">${it.cat} · ${it.zone} · ${it.km.toFixed(1)}km ${flags(it)}</span>
    <span class="tile-price">${won(it.total)}<small>도착 총액</small></span></button></li>`;
}

function render() {
  const { list, counts } = compute();
  $('#cats').innerHTML = ['전체', ...CATS].map(c =>
    `<button type="button" data-cat="${c}" class="${c === state.cat ? 'on' : ''}" aria-pressed="${c === state.cat}">${c}<span>${counts[c]}</span></button>`).join('');
  document.querySelectorAll('#cats button').forEach(b => b.addEventListener('click', () => { state.cat = b.dataset.cat; render(); }));

  drawMap(list);
  $('#count').textContent = `${SITES[state.site].name} 반경 ${state.radius}km · ${list.length}건` + (state.cat === '전체' ? '' : ` · ${state.cat}`);
  const grid = state.view === 'grid';
  const feed = $('#feed');
  feed.className = 'feed ' + (grid ? 'grid' : 'list');
  feed.innerHTML = list.length
    ? `<ul>${list.map(grid ? tileHtml : rowHtml).join('')}</ul>`
    : '<p class="empty">조건에 맞는 자재가 없습니다. 반경을 넓히거나 필터·검색어를 바꿔 보세요.</p>';
  feed.querySelectorAll('[data-id]').forEach(el => {
    el.addEventListener('click', () => openDrawer(+el.dataset.id, el));
    el.addEventListener('mouseenter', () => markPin(el.dataset.id, true));
    el.addEventListener('mouseleave', () => markPin(el.dataset.id, false));
  });
  $('#body').dataset.view = state.view;
  document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === state.view));
}

function markPin(id, on) {
  const p = document.querySelector(`.pin[data-id="${id}"]`);
  if (p) p.classList.toggle('hot', on);
  const l = document.querySelector(`.m-to[data-to="${id}"]`);
  if (l) l.classList.toggle('hot', on);
}

// ----- 상세 서랍 -----
const drawer = $('#pdrawer'), bg = $('#pbg'), pclose = $('#pclose');
function drawerHtml(it) {
  const cert = it.cert ? `<span class="chip ok">${it.cert}</span>` : '<span class="chip warn">성적서 미확인</span>';
  const merge = it.mates > 0 ? `<span class="chip mg">합짐 가능 ${it.mates}곳 · 합짐 시 ${won(it.mergedTotal)}</span>` : '';
  const internal = it.internalHours > 0 ? `<span class="chip in">사내 우선 · ${it.internalHours}시간 후 외부 공개</span>` : '';
  const dir = `https://map.kakao.com/link/to/${encodeURIComponent(it.zone)},${it.lat},${it.lng}`;
  return `<div class="pd-head">${thumb(it, true)}
      <div><span class="grade g-${it.grade}">${it.grade} ${GRADE[it.grade]}</span> <span class="cat">${it.cat}</span></div></div>
    <h2 id="pd-title">${it.name}</h2>
    <p class="spec">${it.spec} · ${it.qty.toLocaleString()}${it.unit} · 등록 ${it.age === 0 ? '오늘' : it.age + '일 전'}</p>
    <dl class="pd-meta">
      <div><dt>권역</dt><dd>${it.zone}</dd></div>
      <div><dt>내 현장까지</dt><dd>${it.km.toFixed(1)}km</dd></div>
      <div><dt>총 중량</dt><dd>${it.weightT}톤</dd></div>
      <div><dt>단가</dt><dd>${won(it.unitPrice)}/${it.unit}</dd></div>
    </dl>
    <div class="chips"><span class="chip ok">소유권 확인</span>${cert}${internal}${merge}</div>
    <p class="pd-note"><small>등록자 메모</small>${it.note}</p>
    <div class="price"><div><small>내 현장 도착 총액 (추정)</small><b>${won(it.total)}</b></div></div>
    <table class="pd-table"><tr><td>자재가 (${won(it.unitPrice)} × ${it.qty.toLocaleString()}${it.unit})</td><td>${won(it.goods)}</td></tr>
      <tr><td>상·하차</td><td>${won(it.load)}</td></tr>
      <tr><td>운임 (${it.weightT <= 1 ? '1톤' : '5톤'} · ${it.km.toFixed(1)}km)</td><td>${won(it.freight)}</td></tr>
      <tr class="sum"><td>도착 총액</td><td>${won(it.total)}</td></tr></table>
    <div class="pd-actions"><button class="btn" type="button" id="porder">주문 요청</button>
      <a class="btn ghost-dark" href="${dir}" target="_blank" rel="noopener">길찾기</a></div>
    <p class="hint">길찾기는 권역 중심 기준입니다. 정확한 상차 위치는 주문 확정 후 공개됩니다.</p>`;
}
function openDrawer(id, opener) {
  const it = compute().all.find(x => x.id === id);
  if (!it) return;
  sel = id; lastFocus = opener || document.activeElement;
  $('#pbody').innerHTML = drawerHtml(it);
  $('#porder').addEventListener('click', toast);
  document.querySelectorAll('.pin').forEach(p => p.classList.toggle('sel', +p.dataset.id === id));
  document.querySelectorAll('.m-to').forEach(l => l.classList.toggle('on', +l.dataset.to === id));
  document.body.classList.add('pd-open');
  drawer.inert = false;
  pclose.focus();
}
function closeDrawer() {
  if (!document.body.classList.contains('pd-open')) return;
  document.body.classList.remove('pd-open');
  drawer.inert = true;
  sel = null;
  document.querySelectorAll('.pin.sel').forEach(p => p.classList.remove('sel'));
  document.querySelectorAll('.m-to.on').forEach(l => l.classList.remove('on'));
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
}
pclose.addEventListener('click', closeDrawer);
bg.addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => {
  if (!document.body.classList.contains('pd-open')) return;
  if (e.key === 'Escape') { closeDrawer(); return; }
  if (e.key === 'Tab') {
    const f = [...drawer.querySelectorAll('button, a[href]')];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

function toast() {
  const t = $('#toast');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ----- 컨트롤 연결 -----
$('#site').addEventListener('change', e => { state.site = e.target.value; render(); });
$('#radius').addEventListener('change', e => { state.radius = +e.target.value; render(); });
$('#sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
$('#q').addEventListener('input', e => { state.q = e.target.value; render(); });
document.querySelectorAll('#views button').forEach(b => b.addEventListener('click', () => { state.view = b.dataset.view; render(); }));
document.querySelectorAll('#grades input').forEach(c => c.addEventListener('change', () => {
  c.checked ? state.grades.add(c.value) : state.grades.delete(c.value);
  render();
}));
$('#filterBtn').addEventListener('click', e => {
  const open = $('#filters').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
});

render();
