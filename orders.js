// 주문·배차 관제판 (시연용: 모든 값은 가상, 새로고침하면 처음 상태로 돌아감)

const STEPS = ['주문확정', '배차완료', '상차완료', '운송중', '하차·검수', '정산'];
const won = (n) => '₩' + Math.round(n).toLocaleString('ko-KR');
const $ = (s) => document.querySelector(s);
const hhmm = () => new Date().toTimeString().slice(0, 5);

// status: 0~5 진행 단계 / 6 반품 / goods: 자재 대금
const ORDERS = [
  { id: 'O-1041', dir: 'in', name: '시스템동바리 수직재 3m', qty: '120본', goods: 2160000, partner: '화성 동탄 일대 현장 (외부)', truck: '5톤 카고', driver: '기사 김 · 010-0000-0001',
    when: '상차 09:30 → 하차 예정 14:20', status: 3, progress: 62, eta: '현재 오산IC 부근 · 도착 예정 14:20', log: ['09:41 상차 완료', '09:48 출발'] },
  { id: 'O-1042', dir: 'in', name: 'CV 3C 2.5sq 전선 드럼', qty: '120m (추정)', goods: 204000, partner: '평택 고덕 일대 현장 (외부)', truck: '1톤 용달', driver: '기사 이 · 010-0000-0002',
    when: '상차 예정 오늘 16:00', status: 1, log: ['08:10 주문 확정', '08:25 배차 완료'] },
  { id: 'O-1043', dir: 'out', name: '비드법 2종 단열재 100T', qty: '85매', goods: 1190000, partner: '우리 회사 용인 현장 (사내 이전)', internal: true, truck: '1톤 용달', driver: '기사 박 · 010-0000-0003',
    when: '하차 완료 오늘 11:05', status: 4, hoursLeft: 21, log: ['11:05 하차 완료', '검수 대기'] },
  { id: 'O-1044', dir: 'out', name: '포세린 타일 600×600', qty: '15박스', goods: 570000, partner: '오산 일대 현장 (외부)', truck: '미배정', driver: '-',
    when: '출고 요청 내일 오전', status: 0, log: ['07:50 주문 확정'] },
  { id: 'O-1039', dir: 'in', name: 'XPS 압출법 단열재 특호 50T', qty: '60매', goods: 390000, partner: '안성 일대 현장 (외부)', truck: '1톤 용달', driver: '기사 최 · 010-0000-0004',
    when: '어제 하차 완료', status: 5, log: ['정산 완료'],
    result: { type: 'ok', goodsFinal: 390000, fee: 23400, payout: 366600, supply: 390000, vat: 39000, note: '이상 없음 확인' } },
];

const state = { dir: 'all' };

// 처음부터 정산 완료 상태인 주문 계산값은 위에 직접 입력해 둠
function settle(o, type, deduct = 0, note = '') {
  if (type === 'return') {
    o.status = 6;
    o.result = { type, goodsFinal: 0, refund: o.goods, note: note || '반품 접수 · 에스크로 전액 환불' };
    o.log.unshift(hhmm() + ' 반품 접수');
    return;
  }
  const g = o.goods - deduct;
  const fee = o.internal ? 0 : Math.round(g * 0.06);
  o.status = 5;
  o.result = { type, goodsFinal: g, fee, payout: g - fee, supply: g, vat: Math.round(g * 0.1),
    note: note || (type === 'partial' ? `일부 파손 ${won(deduct)} 감액 정산` : '이상 없음 확인') };
  o.log.unshift(hhmm() + ' 정산 완료 · 전자세금계산서 발행');
}

function timeline(o) {
  const cur = o.status === 6 ? 4 : o.status;
  return `<ol class="tl">${STEPS.map((s, i) =>
    (() => { const done = i < cur || (o.status >= 5 && i <= 5), now = !done && i === cur;
      return `<li class="${done ? 'done' : now ? 'cur' : ''}"${now ? ' aria-current="step"' : ''}><i></i><span>${s}<span class="sr">${done ? ' 완료' : now ? ' 진행 중' : ' 대기'}</span></span></li>`; })()).join('')}</ol>`;
}

function actionHtml(o) {
  const b = (label, act, cls = '') => `<button type="button" class="btn sm ${cls}" data-act="${act}" data-id="${o.id}">${label}</button>`;
  if (o.status === 0) return b('배차 확정 (시연)', 'dispatch');
  if (o.status === 1) return b('상차 확인 (사진 2컷·서명)', 'load');
  if (o.status === 2) return b('운송 출발 (시연)', 'depart');
  if (o.status === 3) return b('하차 완료 처리 (시연)', 'arrive');
  if (o.status === 4) return b('하차 검수 (3컷)', 'inspect') + b('24시간 미응답 경과 (시연)', 'auto', 'ghost-dark');
  return '';
}

function bodyExtra(o) {
  if (o.status === 3) return `<div class="truck"><div class="prog"><i style="width:${o.progress}%"></i></div><p>${o.eta}</p></div>`;
  if (o.status === 4) return `<p class="hint warn-t">하차 후 24시간 미응답 시 자동 구매확정됩니다 (남은 시간 ${o.hoursLeft}시간).</p>`;
  if (o.status === 6) return `<div class="settle ret"><b>반품 접수</b><p>${o.result.note}</p><p>환불 예정 ${won(o.result.refund)}</p></div>`;
  if (o.status === 5 && o.result) {
    const r = o.result;
    return `<div class="settle"><b>정산 완료 · ${r.note}</b>
      <table><tr><td>정산 대상 자재 대금</td><td>${won(r.goodsFinal)}</td></tr>
      <tr><td>${o.internal ? '중개 수수료 (사내 이전은 면제)' : '중개 수수료 6%'}</td><td>- ${won(r.fee)}</td></tr>
      <tr class="sum"><td>판매 현장 지급액</td><td>${won(r.payout)}</td></tr></table>
      <p class="hint">전자세금계산서 자동 발행 · 공급가액 ${won(r.supply)} / 세액 ${won(r.vat)} (운임은 운송사가 별도 발행)</p></div>`;
  }
  return '';
}

function render() {
  const list = ORDERS.filter(o => state.dir === 'all' || o.dir === state.dir);
  $('#ocount').textContent = `주문 ${list.length}건 · 진행 중 ${list.filter(o => o.status < 5).length}건`;
  $('#orders').innerHTML = list.map(o => `
    <article class="item">
      <div class="item-top"><span class="chip ${o.dir === 'in' ? 'ok' : 'mg'}">${o.dir === 'in' ? '들어오는 자재' : '나가는 자재'}</span>
        ${o.internal ? '<span class="chip in">사내 이전</span>' : ''}<span class="cat">${o.id}</span></div>
      <h3>${o.name}</h3>
      <p class="spec">${o.qty} · ${o.partner}</p>
      ${timeline(o)}
      <p class="spec">🚚 ${o.truck} · ${o.driver}<br>🕒 ${o.when}</p>
      ${bodyExtra(o)}
      <div class="price"><div><small>에스크로 보관 금액</small><b>${won(o.goods)}</b></div><div class="acts">${actionHtml(o)}</div></div>
      <details><summary>진행 이력</summary><table>${o.log.map(l => `<tr><td>${l}</td></tr>`).join('')}</table></details>
    </article>`).join('') || '<p class="empty">해당하는 주문이 없습니다.</p>';
}

// ---- 상차·검수 팝업 ----
const dlg = $('#dlg');
function shotSlots(names) {
  return `<div class="shots">${names.map((n, i) =>
    `<label class="shot"><input type="file" accept="image/*" capture="environment" data-slot><span>${i + 1}. ${n}</span></label>`).join('')}</div>`;
}
function bindShots() {
  dlg.querySelectorAll('[data-slot]').forEach(inp => inp.addEventListener('change', e => {
    const label = e.target.closest('.shot'), f = e.target.files[0];
    label.querySelector('img')?.remove();
    label.classList.toggle('has', !!f);
    if (f) { const img = document.createElement('img'); img.src = URL.createObjectURL(f); label.prepend(img); }
  }));
}
function openDialog(html, onOk) {
  dlg.innerHTML = html + '<ul class="errors" id="derr" role="alert" hidden></ul><div class="dlg-btns"><button class="btn ghost-dark" type="button" id="dcancel">취소</button><button class="btn" type="button" id="dok">확인</button></div>';
  bindShots();
  $('#dcancel').onclick = () => dlg.close();
  $('#dok').onclick = () => {
    const errs = onOk();
    if (errs && errs.length) { $('#derr').innerHTML = errs.map(t => `<li>${t}</li>`).join(''); $('#derr').hidden = false; return; }
    dlg.close(); render();
  };
  dlg.showModal();
}
const allShots = () => [...dlg.querySelectorAll('[data-slot]')].every(i => i.files.length);

function loadDialog(o) {
  openDialog(`<h3>상차 확인 · ${o.name}</h3><p class="hint">기사 도착 후 상차가 끝나면 사진 2컷과 수량 서명을 남깁니다.</p>
    ${shotSlots(['상차 전체', '수량·라벨'])}
    <label class="rate" style="margin-top:12px">수량 확인 서명 (이름 입력)<input id="sign" type="text" placeholder="예: 홍길동"></label>`, () => {
    const e = [];
    if (!allShots()) e.push('사진 2컷을 모두 올려 주세요.');
    if (!$('#sign').value.trim()) e.push('서명(이름)을 입력하세요.');
    if (!e.length) { o.status = 2; o.log.unshift(hhmm() + ` 상차 완료 · ${$('#sign').value.trim()} 서명`); }
    return e;
  });
}
function inspectDialog(o) {
  openDialog(`<h3>하차 검수 · ${o.name}</h3><p class="hint">하차 후 3컷을 찍고 결과를 선택하세요. 이상 없음이면 자동 정산됩니다.</p>
    ${shotSlots(['외관', '규격 라벨', '수량'])}
    <div class="grade-pick res-pick" style="margin-top:12px">
      <label><input type="radio" name="res" value="ok" checked><span><b>이상 없음</b>자동 정산</span></label>
      <label><input type="radio" name="res" value="partial"><span><b>일부 파손</b>감액 정산</span></label>
      <label><input type="radio" name="res" value="return"><span><b>반품</b>전액 환불</span></label>
    </div>
    <label id="dedWrap" class="rate" style="margin-top:12px" hidden>감액 금액(원)<input id="deduct" type="number" min="0" inputmode="numeric" value="${Math.round(o.goods * 0.1 / 1000) * 1000}"></label>`, () => {
    const e = [], res = dlg.querySelector('input[name=res]:checked').value, ded = +$('#deduct').value;
    if (!allShots()) e.push('사진 3컷을 모두 올려 주세요.');
    if (res === 'partial' && !(ded > 0 && ded < o.goods)) e.push('감액 금액은 0원보다 크고 자재 대금보다 작아야 합니다.');
    if (!e.length) settle(o, res, res === 'partial' ? ded : 0);
    return e;
  });
  dlg.querySelectorAll('input[name=res]').forEach(r => r.addEventListener('change', () => {
    $('#dedWrap').hidden = dlg.querySelector('input[name=res]:checked').value !== 'partial';
  }));
}

$('#orders').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const o = ORDERS.find(x => x.id === b.dataset.id);
  switch (b.dataset.act) {
    case 'dispatch': o.status = 1; o.truck = o.truck === '미배정' ? '1톤 용달' : o.truck; o.driver = '기사 정 · 010-0000-0005'; o.when = '상차 예정 내일 09:00'; o.log.unshift(hhmm() + ' 배차 완료'); break;
    case 'depart': o.status = 3; o.progress = 15; o.eta = '출발 직후 · 도착 예정 약 1시간 30분 후'; o.log.unshift(hhmm() + ' 출발'); break;
    case 'arrive': o.status = 4; o.hoursLeft = 24; o.log.unshift(hhmm() + ' 하차 완료 · 검수 대기'); break;
    case 'auto': settle(o, 'ok', 0, '하차 후 24시간 미응답 · 자동 구매확정'); break;
    case 'load': return loadDialog(o);
    case 'inspect': return inspectDialog(o);
  }
  render();
});
document.querySelectorAll('#otabs button').forEach(b => b.addEventListener('click', () => {
  state.dir = b.dataset.dir;
  document.querySelectorAll('#otabs button').forEach(x => x.classList.toggle('on', x === b));
  render();
}));

// ---- 합짐 운임 계산기 ----
function distKm(a, b) {
  const r = Math.PI / 180, R = 6371;
  const h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const single = (t, km) => Math.round((t <= 1 ? 70000 + 1800 * km : 150000 + 3000 * km) / 1000) * 1000;
const POOL = ITEMS.filter(i => [1, 7, 4, 2, 11, 3].includes(i.id));
const picked = new Set([1, 7, 4]);

function drawPool() {
  $('#pickList').innerHTML = POOL.map(i => `<label class="check"><input type="checkbox" value="${i.id}" ${picked.has(i.id) ? 'checked' : ''}>
    <span>${i.name} <small>${i.zone} · ${i.weightT}톤</small></span></label>`).join('');
  $('#pickList').querySelectorAll('input').forEach(c => c.addEventListener('change', () => {
    c.checked ? picked.add(+c.value) : picked.delete(+c.value);
    calcPool();
  }));
  calcPool();
}
function calcPool() {
  const me = SITES[$('#psite').value];
  const pts = POOL.filter(i => picked.has(i.id));
  if (pts.length < 2) { $('#poolOut').innerHTML = '<p class="hint">2곳 이상 선택하면 합짐 운임을 비교합니다.</p>'; return; }
  const totalT = pts.reduce((s, i) => s + i.weightT, 0);
  if (totalT > 5) { $('#poolOut').innerHTML = `<p class="errors" style="padding:10px">합계 ${totalT.toFixed(1)}톤으로 5톤 카고 1대에 실을 수 없습니다. 매물을 줄여 주세요.</p>`; return; }
  // 가장 먼 곳에서 출발해 가까운 곳 순으로 들르고 내 현장에서 끝나는 경로
  const left = [...pts];
  let cur = left.splice(left.indexOf(left.reduce((a, b) => distKm(me, a) > distKm(me, b) ? a : b)), 1)[0];
  const order = [cur]; let route = 0;
  while (left.length) {
    const nx = left.reduce((a, b) => distKm(cur, a) < distKm(cur, b) ? a : b);
    route += distKm(cur, nx); left.splice(left.indexOf(nx), 1); order.push(nx); cur = nx;
  }
  route += distKm(cur, me);
  const merged = Math.round((150000 + 3000 * route) / 1000) * 1000;
  const indiv = pts.map(i => ({ i, f: single(i.weightT, distKm(me, i)) }));
  const sumIndiv = indiv.reduce((s, x) => s + x.f, 0);
  const diff = sumIndiv - merged;
  $('#poolOut').innerHTML = `
    <p class="route">경로: ${order.map(i => i.zone.replace(' 일대', '')).join(' → ')} → 내 현장 <small>(${route.toFixed(1)}km)</small></p>
    <table class="pool-t"><tr><th>자재</th><th>따로 배송</th><th>합짐 분담</th></tr>
      ${indiv.map(x => `<tr><td>${x.i.name}</td><td>${won(x.f)}</td><td>${won(merged * x.i.weightT / totalT)}</td></tr>`).join('')}
      <tr class="sum"><td>합계 (${totalT.toFixed(1)}톤)</td><td>${won(sumIndiv)}</td><td>${won(merged)}</td></tr></table>
    <p class="${diff > 0 ? 'save' : 'lose'}">${diff > 0 ? `합짐하면 운임 ${won(diff)} 절감 (${Math.round(diff / sumIndiv * 100)}%)` : `이 조합은 따로 보내는 편이 ${won(-diff)} 저렴합니다.`}</p>
    <p class="hint">5톤 카고 1대 순회 기준 추정값입니다. 분담액은 중량 비율로 나눕니다.</p>`;
}
$('#psite').addEventListener('change', calcPool);

render();
drawPool();
