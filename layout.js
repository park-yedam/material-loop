// 모든 페이지 공통: 상단 바 + 마키 띠 + 슬라이드 메뉴
(function () {
  document.documentElement.classList.add('js');
  const PAGES = [
    ['index.html', '소개', '서비스 한눈에 보기'],
    ['feed.html', '자재 찾기', '반경 내 남는 자재를 도착 총액으로 비교'],
    ['register.html', '자재 등록', '30초, 사진 3컷으로 올리기'],
    ['orders.html', '주문·배차', '상·하차 검수와 정산 흐름'],
    ['report.html', '정산·ESG', '절감액·탄소 감축 리포트'],
  ];
  const file = location.pathname.split('/').pop() || 'index.html';
  const phrase = '남는 자재. 도착 총액. 3컷 검수. 자동 정산.';
  const group = Array(4).fill(`<span>${phrase}</span>`).join('');

  const root = document.getElementById('site-header');
  root.innerHTML = `
    <a class="skip" href="#main">본문 바로가기</a>
    <div class="bar"><div class="wrap">
      <a class="logo" href="index.html"><i></i>자재순환</a>
      <nav class="bar-nav" aria-label="주요 메뉴">${PAGES.map(p => `<a href="${p[0]}"${p[0] === file ? ' aria-current="page"' : ''}>${p[1]}</a>`).join('')}</nav>
      <div class="bar-actions">
        <a class="btn sm bar-cta" href="index.html#contact">문의하기</a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="drawer">메뉴</button>
      </div>
    </div></div>
    <div class="marquee-wrap">
      <div class="marquee" aria-hidden="true"><div class="track">${group}${group}</div></div>
      <button class="marquee-pause" type="button" aria-pressed="false" aria-label="상단 띠 움직임 멈추기">❚❚</button>
    </div>
    <div class="drawer-bg"></div>
    <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="메뉴" inert>
      <div class="drawer-top"><span>메뉴</span><button class="drawer-close" type="button">닫기</button></div>
      <nav><ol>${PAGES.map((p, i) => `
        <li><a href="${p[0]}"${p[0] === file ? ' aria-current="page"' : ''}><em>0${i + 1}</em><b>${p[1]}</b><small>${p[2]}</small></a></li>`).join('')}
      </ol></nav>
      <p class="drawer-foot">화면 시연용 초안 · 표시되는 데이터는 모두 예시입니다.</p>
    </aside>`;

  // 본문 바로가기 대상 지정
  document.addEventListener('DOMContentLoaded', () => {
    const m = document.querySelector('main');
    if (m) { m.id = 'main'; m.tabIndex = -1; }
  });

  // 마키 멈춤/재생
  const pause = root.querySelector('.marquee-pause'), wrap = root.querySelector('.marquee-wrap');
  pause.addEventListener('click', () => {
    const on = wrap.classList.toggle('paused');
    pause.setAttribute('aria-pressed', on);
    pause.setAttribute('aria-label', on ? '상단 띠 움직임 다시 재생' : '상단 띠 움직임 멈추기');
    pause.textContent = on ? '▶' : '❚❚';
  });

  const btn = root.querySelector('.menu-btn'), drawer = root.querySelector('.drawer');
  const closeBtn = root.querySelector('.drawer-close');

  function setOpen(open) {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    drawer.inert = !open;
    if (open) closeBtn.focus(); else btn.focus();
  }
  btn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  root.querySelector('.drawer-bg').addEventListener('click', () => setOpen(false));
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    // 같은 페이지로 이동하는 링크는 메뉴만 닫음
    if (a.getAttribute('href') === file) setOpen(false);
  }));

  // Esc로 닫기, Tab 키가 메뉴 밖으로 나가지 않게 가둠
  document.addEventListener('keydown', e => {
    if (!document.body.classList.contains('menu-open')) return;
    if (e.key === 'Escape') return setOpen(false);
    if (e.key !== 'Tab') return;
    const f = [...drawer.querySelectorAll('a, button')];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
