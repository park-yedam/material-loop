// 정산·ESG 대시보드 (시연용 예시 데이터)

// [날짜, 구분(sell 매출 / buy 매입 / internal 사내 이전), 현장, 품목, 자재, 중량(톤), 거래가, 신품 환산가, 상태]
const RAW = [
  ['2026-07-08', 'sell', '화성 동탄2', '가설재', '유로폼 600×1200 150매', 2.7, 1350000, 4200000, 'done'],
  ['2026-07-21', 'buy', '평택 고덕', '단열재', 'XPS 압출법 특호 50T 120매', 0.2, 780000, 1440000, 'done'],
  ['2026-08-05', 'sell', '평택 고덕', '전선', 'CV 3C 2.5sq 전선 드럼', 0.15, 204000, 480000, 'done'],
  ['2026-08-19', 'internal', '용인 처인', '단열재', '비드법 2종 100T 85매', 0.2, 1190000, 2380000, 'done'],
  ['2026-08-30', 'buy', '화성 동탄2', '타일·석재', '포세린 타일 600×600 20박스', 0.5, 760000, 1500000, 'done'],
  ['2026-09-10', 'sell', '용인 처인', '가설재', '강관비계 파이프 6m 200본', 4.8, 1500000, 3600000, 'done'],
  ['2026-09-17', 'buy', '화성 동탄2', '전선', 'TFR-CV 4C 16sq 잔재 40m', 0.05, 160000, 360000, 'done'],
  ['2026-09-28', 'internal', '화성 동탄2', '가설재', '시스템동바리 수직재 3m 120본', 2.4, 2160000, 5400000, 'done'],
  ['2026-10-06', 'sell', '평택 고덕', '타일·석재', '화강석 판석 30T 55㎡', 2.8, 2310000, 4675000, 'done'],
  ['2026-10-14', 'buy', '용인 처인', '단열재', '글라스울 보온판 24K 120㎡', 0.3, 456000, 840000, 'done'],
  ['2026-10-29', 'internal', '평택 고덕', '전선', 'HI-PVC 전선관 28mm 300본', 0.5, 420000, 840000, 'done'],
  ['2026-11-04', 'sell', '화성 동탄2', '가설재', '알루미늄 안전발판 1.2m 90장', 1.1, 1080000, 2880000, 'done'],
  ['2026-11-18', 'buy', '용인 처인', '가설재', '유로폼 600×1200 100매', 1.8, 900000, 2800000, 'done'],
  ['2026-11-26', 'sell', '용인 처인', '단열재', '비드법 2종 100T 60매', 0.15, 840000, 1680000, 'done'],
  ['2026-12-03', 'buy', '화성 동탄2', '전선', 'CV 3C 2.5sq 잔량 120m', 0.15, 204000, 288000, 'done'],
  ['2026-12-09', 'internal', '평택 고덕', '가설재', '시스템동바리 수직재 3m 80본', 1.6, 1440000, 3600000, 'done'],
  ['2026-12-15', 'sell', '화성 동탄2', '타일·석재', '포세린 타일 600×600 15박스', 0.45, 570000, 1125000, 'escrow'],
  ['2026-12-17', 'buy', '평택 고덕', '단열재', 'XPS 압출법 특호 50T 60매', 0.1, 390000, 720000, 'escrow'],
  ['2026-12-18', 'sell', '용인 처인', '가설재', '강관비계 파이프 6m 150본', 3.6, 1125000, 2700000, 'escrow'],
  ['2026-07-30', 'buy', '평택 고덕', '철근·철물', '이형철근 HD13 6m 300본', 1.6, 1260000, 2760000, 'done'],
  ['2026-08-24', 'sell', '화성 동탄2', '목재·합판', '거푸집용 합판 12T 80장', 1.4, 960000, 2560000, 'done'],
  ['2026-09-22', 'internal', '용인 처인', '마감·내장', '방화 석고보드 9.5T 120장', 1.0, 372000, 744000, 'done'],
  ['2026-10-21', 'buy', '화성 동탄2', '배관·위생', 'PVC 배수관 VG1 100mm 40본', 0.28, 360000, 960000, 'done'],
  ['2026-11-12', 'sell', '평택 고덕', '안전·방호', '안전난간 기둥 세트 60세트', 0.6, 540000, 1140000, 'done'],
  ['2026-12-12', 'sell', '용인 처인', '철근·철물', 'H형강 H-200×100 6m 10본', 1.3, 1100000, 2300000, 'escrow'],
];
const TX = RAW.map(([date, type, site, cat, name, t, goods, newP, status]) => ({ date, type, site, cat, name, t, goods, newP, status }));
const FACTOR = { '가설재': 1.9, '전선': 3.2, '단열재': 3.0, '타일·석재': 0.8, '철근·철물': 1.4, '목재·합판': 0.4, '배관·위생': 2.2, '마감·내장': 0.35, '안전·방호': 1.5 };
const TYPE = { sell: '매출', buy: '매입', internal: '사내 이전' };
const MONTHS = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];

const won = (n) => '₩' + Math.round(n).toLocaleString('ko-KR');
const $ = (s) => document.querySelector(s);

function filtered() {
  const p = $('#period').value, s = $('#site').value;
  const from = p === 'all' ? '2026-07' : p === '3m' ? '2026-10' : '2026-12';
  return TX.filter(x => x.date.slice(0, 7) >= from && (s === 'all' || x.site === s));
}
// 거래 한 건의 절감액·탄소 계산
function metric(x, rate) {
  const disp = x.type !== 'buy' ? x.t * rate : 0;
  const buy = x.type !== 'sell' ? x.newP - x.goods : 0;
  return { disp, buy, co2: x.t * FACTOR[x.cat] };
}

// 간단한 막대 차트 (SVG). series: [{vals:[], color}] 를 쌓아서 그림
function barChart(el, labels, series, fmt) {
  const title = el.dataset.label || '차트';
  const W = 520, H = 230, L = 40, B = 28, T = 12, n = labels.length;
  const totals = labels.map((_, i) => series.reduce((s, x) => s + x.vals[i], 0));
  const max = Math.max(...totals, 1);
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  const top = Math.ceil(max / step) * step;
  const ph = H - B - T, bw = (W - L) / n * 0.55;
  let s = '';
  for (let k = 0; k <= 4; k++) {
    const y = T + ph - ph * k / 4;
    s += `<line x1="${L}" y1="${y}" x2="${W}" y2="${y}" class="c-grid"/><text x="${L - 6}" y="${y + 4}" class="c-ax" text-anchor="end">${fmt(top * k / 4)}</text>`;
  }
  labels.forEach((lb, i) => {
    const cx = L + (W - L) / n * (i + 0.5);
    let y = T + ph;
    series.forEach(sr => {
      const h = ph * sr.vals[i] / top;
      y -= h;
      s += `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${h}" fill="${sr.color}"/>`;
    });
    s += `<text x="${cx}" y="${H - 8}" class="c-ax" text-anchor="middle">${+lb.slice(5)}월</text>`;
    if (totals[i]) s += `<text x="${cx}" y="${y - 5}" class="c-val" text-anchor="middle">${fmt(totals[i])}</text>`;
  });
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}. 월별 합계: ${labels.map((lb, i) => `${+lb.slice(5)}월 ${fmt(totals[i])}`).join(', ')}">${s}</svg>`;
}

function render() {
  const rate = +$('#rate').value || 0, list = filtered();
  const rows = list.map(x => ({ x, m: metric(x, rate) }));
  const sum = (f) => rows.reduce((s, r) => s + f(r), 0);
  const disp = sum(r => r.m.disp), buy = sum(r => r.m.buy), co2 = sum(r => r.m.co2), ton = sum(r => r.x.t);
  const held = list.filter(x => x.status === 'escrow').reduce((s, x) => s + x.goods, 0);

  $('#kpis').innerHTML = [
    ['총 절감액', won(disp + buy), '폐기비 + 구매 절감'],
    ['폐기 처리비 절감', won(disp), `${ton.toFixed(1)}톤 폐기 회피`],
    ['신품 구매 절감', won(buy), '신품 환산가 대비'],
    ['탄소 감축(추정)', co2.toFixed(1) + '<em>tCO₂e</em>', `거래 ${list.length}건`],
    ['에스크로 보관 중', won(held), '검수 후 정산 예정'],
  ].map(k => `<div class="kpi"><small>${k[0]}</small><b>${k[1]}</b><span>${k[2]}</span></div>`).join('');

  const mv = (f) => MONTHS.map(mo => rows.filter(r => r.x.date.startsWith(mo)).reduce((s, r) => s + f(r), 0));
  barChart($('#chartSave'), MONTHS, [{ vals: mv(r => r.m.buy), color: 'var(--accent)' }, { vals: mv(r => r.m.disp), color: 'var(--ink)' }],
    v => Math.round(v / 10000).toLocaleString());
  barChart($('#chartCo2'), MONTHS, [{ vals: mv(r => r.m.co2), color: 'var(--green)' }], v => (+v.toFixed(1)).toString());

  // 품목별 중량
  const cats = Object.keys(FACTOR).map(c => [c, rows.filter(r => r.x.cat === c).reduce((s, r) => s + r.x.t, 0)]);
  const cm = Math.max(...cats.map(c => c[1]), 0.1);
  $('#catBars').innerHTML = cats.map(([c, t]) =>
    `<div class="hb"><span>${c}</span><div><i style="width:${t / cm * 100}%"></i></div><b>${t.toFixed(1)}톤</b></div>`).join('');

  // 에스크로
  const esc = list.filter(x => x.status === 'escrow');
  $('#escrow').innerHTML = esc.length
    ? `<p class="esc-sum">보관 잔액 <b>${won(held)}</b></p><table class="rp-t">${esc.map(x =>
      `<tr><td>${x.name}<br><small>${x.site} · ${TYPE[x.type]}</small></td><td>${won(x.goods)}</td></tr>`).join('')}</table>
      <p class="hint">하차 검수 완료(또는 24시간 미응답) 시 자동 정산됩니다.</p>`
    : '<p class="hint">선택한 조건에 에스크로 보관 건이 없습니다.</p>';

  // 거래 표
  $('#txTable').innerHTML = `<tr><th>일자</th><th>구분</th><th>현장</th><th>자재</th><th>공급가액</th><th>세액</th><th>계산서</th></tr>` +
    [...list].reverse().map(x => {
      const vat = x.type === 'internal' ? null : Math.round(x.goods * 0.1);
      const inv = x.type === 'internal' ? '이전 전표' : x.status === 'escrow' ? '정산 후 발행' : '발행완료';
      return `<tr><td>${x.date}</td><td><span class="chip ${x.type === 'sell' ? 'mg' : x.type === 'buy' ? 'ok' : 'in'}">${TYPE[x.type]}</span></td>
        <td>${x.site}</td><td>${x.name}</td><td class="r">${won(x.goods)}</td><td class="r">${vat === null ? '-' : won(vat)}</td><td>${inv}</td></tr>`;
    }).join('');

  const per = { all: '2026.07 ~ 2026.12', '3m': '2026.10 ~ 2026.12', m1: '2026.12' }[$('#period').value];
  $('#printMeta').textContent = `기간 ${per} · ${$('#site').value === 'all' ? '전체 현장' : $('#site').value} · 작성일 2026-12-19`;
  window.__rows = rows;
}

// 엑셀용 CSV 내려받기 (한글이 깨지지 않도록 BOM 포함)
function downloadCsv() {
  const rate = +$('#rate').value || 0;
  const head = ['일자', '구분', '현장', '품목', '자재', '중량(톤)', '거래가', '공급가액', '세액', '폐기비 절감', '구매 절감', '탄소 감축(tCO2e)', '상태'];
  const lines = [head].concat(filtered().map(x => {
    const m = metric(x, rate), internal = x.type === 'internal';
    return [x.date, TYPE[x.type], x.site, x.cat, x.name, x.t, x.goods, internal ? '' : x.goods, internal ? '' : Math.round(x.goods * 0.1),
      Math.round(m.disp), Math.round(m.buy), m.co2.toFixed(2), x.status === 'escrow' ? '에스크로 보관' : '정산 완료'];
  }));
  const csv = '\ufeff' + lines.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = '자재순환_성과리포트.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

['period', 'site'].forEach(id => $('#' + id).addEventListener('change', render));
$('#rate').addEventListener('input', render);
$('#btnPrint').addEventListener('click', () => window.print());
$('#btnCsv').addEventListener('click', downloadCsv);
render();
