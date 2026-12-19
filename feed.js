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

function drawMap(list) {
  const me = SITES[state.site];
  let s = '';
  for (let i = 0; i <= 620; i += 100) s += `<line x1="${i}" y1="0" x2="${i}" y2="666" class="m-grid"/>`;
  for (let j = 0; j <= 666; j += 100) s += `<line x1="0" y1="${j}" x2="620" y2="${j}" class="m-grid"/>`;
  PLACES.forEach(p => s += `<text x="${px(p.lng)}" y="${py(p.lat)}" class="m-place">${p.n}</text>`);
  [15, 30].forEach(r => s += `<circle cx="${px(me.lng)}" cy="${py(me.lat)}" r="${r * MAP.pxPerKm}" class="m-ring${r === state.radius ? ' on' : ''}"/>`);
  list.forEach(it => {
    s += `<g class="pin g-${it.grade}${it.id === sel ? ' sel' : ''}" data-id="${it.id}" tabindex="0" role="button" aria-label="${it.name}, ${it.grade}등급, ${it.zone}">
      <circle cx="${px(it.lng)}" cy="${py(it.lat)}" r="11"/><text x="${px(it.lng)}" y="${py(it.lat) + 4}">${it.grade}</text></g>`;
  });
  s += `<g><rect x="${px(me.lng) - 9}" y="${py(me.lat) - 9}" width="18" height="18" rx="4" class="m-me"/>
    <text x="${px(me.lng)}" y="${py(me.lat) + 26}" class="m-mename">내 현장</text></g>`;
  $('#map').innerHTML = s;
  document.querySelectorAll('.pin').forEach(p => {
    p.addEventListener('click', () => openDrawer(+p.dataset.id, p));
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrawer(+p.dataset.id, p); } });
  });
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
