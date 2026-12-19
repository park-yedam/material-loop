// 자재 등록 화면 (시연용: 입력값은 저장·전송되지 않음)

// 규격 목록 (신품 단가·단위중량은 예시값)
const CATALOG = {
  '가설재': [
    { n: '시스템동바리 수직재 3m', u: '본', p: 45000, kg: 14 },
    { n: '강관비계 파이프 6m', u: '본', p: 18000, kg: 24 },
    { n: '유로폼 600×1200', u: '매', p: 28000, kg: 18 },
    { n: '알루미늄 안전발판 1.2m', u: '장', p: 32000, kg: 12 },
  ],
  '전선': [
    { n: 'CV 3C 2.5sq 전선', u: 'm', p: 2400, kg: 0.12, len: true },
    { n: 'TFR-CV 4C 16sq 전선', u: 'm', p: 9000, kg: 0.8, len: true },
    { n: 'HI-PVC 전선관 28mm 4m', u: '본', p: 2800, kg: 1.6 },
  ],
  '단열재': [
    { n: '비드법 2종 단열재 100T', u: '매', p: 28000, kg: 2.5 },
    { n: 'XPS 압출법 단열재 특호 50T', u: '매', p: 12000, kg: 1.7 },
    { n: '글라스울 보온판 24K 50T', u: '㎡', p: 7000, kg: 1.2 },
  ],
  '타일·석재': [
    { n: '포세린 타일 600×600', u: '박스', p: 75000, kg: 25 },
    { n: '화강석 판석 버너구이 30T', u: '㎡', p: 85000, kg: 80 },
    { n: '벽타일 300×600 (압착붙임)', u: '박스', p: 52000, kg: 23 },
    { n: 'LVT 데코타일 3T', u: '박스', p: 62000, kg: 20 },
  ],
  '철근·철물': [
    { n: '이형철근 HD13 (SD400) 6m', u: '본', p: 9200, kg: 5.3 },
    { n: 'H형강 H-200×100 6m', u: '본', p: 230000, kg: 128 },
    { n: '앵글 L-50×50×5 6m', u: '본', p: 36000, kg: 22.6 },
    { n: '와이어메시 Ø6 150×150 (2×5m)', u: '장', p: 23000, kg: 12.5 },
    { n: '고장력 볼트 M20 세트 (F10T)', u: '박스', p: 140000, kg: 25 },
  ],
  '목재·합판': [
    { n: '거푸집용 합판 12T 1220×2440', u: '장', p: 32000, kg: 17 },
    { n: 'SPF 각재 38×89 3.6m', u: '본', p: 11000, kg: 4 },
    { n: 'OSB 합판 11T 1220×2440', u: '장', p: 22000, kg: 15 },
    { n: '방부목 데크재 28×140 3.6m', u: '본', p: 24000, kg: 6 },
  ],
  '배관·위생': [
    { n: 'PVC 배수관 VG1 100mm 4m', u: '본', p: 24000, kg: 7 },
    { n: '스테인리스 배관 KS 32A 6m', u: '본', p: 110000, kg: 17 },
    { n: '양변기·세면기 위생도기 세트', u: '세트', p: 190000, kg: 30 },
    { n: '황동 볼밸브 50A', u: '개', p: 45000, kg: 4 },
  ],
  '마감·내장': [
    { n: '방화 석고보드 9.5T 900×1800', u: '장', p: 6200, kg: 8.7 },
    { n: '경량철골 스터드 65형 3.6m', u: '본', p: 7200, kg: 5 },
    { n: 'T-BAR 천장 텍스 600×600', u: '박스', p: 72000, kg: 17 },
    { n: '갑종 방화문 900×2100', u: '개', p: 560000, kg: 80 },
  ],
  '안전·방호': [
    { n: '안전난간 기둥 세트 (클램프형)', u: '세트', p: 19000, kg: 10 },
    { n: '방진망 3×6m', u: '장', p: 15000, kg: 2.5 },
    { n: '추락방지망 5×10m', u: '장', p: 95000, kg: 13 },
    { n: 'ABC 분말소화기 3.3kg', u: '개', p: 22000, kg: 4 },
  ],
};
const KC_CATS = ['가설재', '안전·방호'];
const RATE = { A: 0.7, B: 0.5, C: 0.3 };
const MODES = {
  now: '지금 현장에 남아 있는 자재를 올립니다. 사진 3컷이 필요합니다.',
  soon: '공정이 끝나면 남을 자재를 미리 올려 구매 현장이 먼저 예약하게 합니다. 사진은 나중에 추가합니다.',
  want: '급히 필요한 자재를 올리면 반경 내 현장에 알림이 갑니다. 사진·가격 입력은 필요 없습니다.',
};
const won = (n) => '₩' + Math.round(n).toLocaleString('ko-KR');
const $ = (s) => document.querySelector(s);
const st = { mode: 'now', priceTouched: false };

const cat = $('#cat'), spec = $('#spec');
Object.keys(CATALOG).forEach(c => cat.add(new Option(c, c)));

const curSpec = () => CATALOG[cat.value][+spec.value];
const grade = () => (document.querySelector('input[name=grade]:checked') || {}).value;

function fillSpecs() {
  spec.innerHTML = '';
  CATALOG[cat.value].forEach((s, i) => spec.add(new Option(s.n, i)));
  onSpec();
}
function onSpec() {
  const s = curSpec();
  $('#unit').textContent = s.u;
  $('#newPrice').value = s.p;
  $('#lenBox').hidden = !(s.len && st.mode !== 'want');
  $('#kcRow').hidden = !KC_CATS.includes(cat.value);
  st.priceTouched = false;
  update();
}

// 길이 자재: 잔량 추정 → 수량 자동 입력
function onLen() {
  const t = +$('#totalLen').value, r = +$('#remainPct').value;
  if (t > 0 && r >= 0) {
    const m = Math.round(t * r / 100);
    $('#qty').value = m;
    $('#lenOut').textContent = `잔량 약 ${m}m (±10% 오차 가능)로 표시됩니다.`;
  } else $('#lenOut').textContent = '';
  update();
}

// 제안가·폐기비 비교 계산
function update() {
  const s = curSpec(), q = +$('#qty').value || 0, g = grade();
  if (!st.priceTouched && g) $('#price').value = Math.round($('#newPrice').value * RATE[g] / 100) * 100 || '';
  $('#priceHint').textContent = g ? `(${g}등급 기준 자동 제안)` : '(등급 선택 시 자동 제안)';
  const price = +$('#price').value || 0, rate = +$('#rate').value || 0;
  const weightT = q * s.kg / 1000, sale = price * q, disp = weightT * rate;
  $('#sWeight').textContent = q ? weightT.toFixed(2) + '톤' : '-';
  $('#sSale').textContent = q && price ? won(sale) : '-';
  $('#sDisp').textContent = q ? won(disp) : '-';
  $('#sGain').textContent = q && price ? won(sale + disp) : '-';
  const np = +$('#newPrice').value || 0;
  $('#sBuyer').textContent = price && np ? `구매 현장은 신품 대비 약 ${Math.round((1 - price / np) * 100)}% 절감합니다.` : '';
}

// 탭 전환 (지금 / 예정 / 구해요)
function setMode(m) {
  st.mode = m;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  $('#mode-desc').textContent = MODES[m];
  document.querySelectorAll('[data-modes]').forEach(el => {
    el.hidden = !el.dataset.modes.split(' ').includes(m);
  });
  $('#sumBox').hidden = m === 'want';
  $('#qtyLabel').textContent = m === 'want' ? '필요 수량' : '수량';
  $('#submitBtn').textContent = m === 'want' ? '구해요 올리기' : '등록하기';
  // 항목 번호는 모드마다 달라서 다시 매김
  $('.n-own').textContent = m === 'now' ? 4 : 3;
  $('.n-price').textContent = m === 'now' ? 5 : 4;
  $('.n-vis').textContent = m === 'now' ? 6 : 5;
  $('#lenBox').hidden = !(curSpec().len && m !== 'want');
  hideErrors();
}

// 사진 미리보기
['p1', 'p2', 'p3'].forEach(id => $('#' + id).addEventListener('change', e => {
  const label = e.target.closest('.shot'), f = e.target.files[0];
  label.querySelector('img')?.remove();
  label.classList.toggle('has', !!f);
  if (f) {
    const img = document.createElement('img');
    img.src = URL.createObjectURL(f);
    label.prepend(img);
  }
}));

function hideErrors() { $('#errors').hidden = true; }

// 입력 확인 후 완료 화면 표시
function submit(e) {
  e.preventDefault();
  const m = st.mode, errs = [];
  if (!(+$('#qty').value > 0)) errs.push('수량을 입력하세요.');
  if (m === 'now') {
    if (!grade()) errs.push('상태 등급을 선택하세요.');
    if (!['p1', 'p2', 'p3'].every(id => $('#' + id).files.length)) errs.push('사진 3컷을 모두 올려 주세요.');
  }
  if (m !== 'want') {
    if (!$('#own').checked) errs.push('처분 가능 여부(소유권)를 확인해 주세요.');
    if (!(+$('#price').value > 0)) errs.push('제안 단가를 입력하세요.');
    if (KC_CATS.includes(cat.value) && !$('#kc').checked) errs.push(cat.value + '은(는) 안전인증(KC) 확인이 필요합니다.');
  }
  if (m === 'soon' && !$('#soonDate').value) errs.push('예상 발생일을 입력하세요.');
  if (m === 'want' && !$('#needDate').value) errs.push('필요일을 입력하세요.');
  const box = $('#errors');
  if (errs.length) {
    box.innerHTML = errs.map(t => `<li>${t}</li>`).join('');
    box.hidden = false;
    box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    return;
  }
  showDone();
}

function showDone() {
  const m = st.mode, s = curSpec(), q = $('#qty').value;
  const lenNote = s.len && $('#totalLen').value ? ' (잔량 추정)' : '';
  const label = { now: '지금 남은 자재', soon: '예정 잉여', want: '구해요' }[m];
  let line = `${q}${s.u}${lenNote}`;
  if (m === 'now') line += ` · ${grade()}등급 · 제안 ${won($('#price').value)}/${s.u}`;
  if (m === 'soon') line += ` · ${$('#soonDate').value} 발생 예정 · 제안 ${won($('#price').value)}/${s.u}`;
  if (m === 'want') line += ` · ${$('#needDate').value}까지${$('#urgent').checked ? ' (긴급)' : ''}${+$('#budget').value ? ` · 예산 ${won($('#budget').value)}` : ''}`;
  const vis = m === 'want' ? '반경 30km 내 현장에 알림을 보냅니다.' :
    $('#internal').checked ? '처음 48시간은 우리 회사·협력사 현장에만 노출하고, 이후 반경 30km 외부 현장에 공개합니다.' : '바로 반경 30km 외부 현장에 공개합니다.';
  $('#doneText').textContent = vis;
  $('#doneCard').innerHTML = `<div class="item-top"><span class="chip in">${label}</span><span class="cat">${cat.value}</span></div>
    <h3>${s.n}</h3><p class="spec">${line}</p>`;
  $('#form').hidden = true; $('#sumBox').hidden = true; $('#tabs').hidden = true; $('#mode-desc').hidden = true;
  $('#done').hidden = false;
  $('#done').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function reset() {
  $('#form').reset();
  document.querySelectorAll('.shot').forEach(l => { l.classList.remove('has'); l.querySelector('img')?.remove(); });
  $('#form').hidden = false; $('#tabs').hidden = false; $('#mode-desc').hidden = false; $('#done').hidden = true;
  fillSpecs(); setMode(st.mode);
}

cat.addEventListener('change', fillSpecs);
spec.addEventListener('change', onSpec);
['totalLen', 'remainPct'].forEach(id => $('#' + id).addEventListener('input', onLen));
['qty', 'newPrice', 'rate'].forEach(id => $('#' + id).addEventListener('input', update));
$('#price').addEventListener('input', () => { st.priceTouched = true; update(); });
document.querySelectorAll('input[name=grade]').forEach(r => r.addEventListener('change', () => { st.priceTouched = false; update(); }));
document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
$('#form').addEventListener('submit', submit);
$('#again').addEventListener('click', reset);

fillSpecs();
setMode('now');
