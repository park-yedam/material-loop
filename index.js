// 메인 페이지: 사진 교체 자리 처리 + 스크롤 등장 효과

// 사진 파일이 있으면 부드럽게 나타내고, 없으면 빈 프레임(안내 문구)을 그대로 둠
document.querySelectorAll('.frame img.fade').forEach(img => {
  const frame = img.closest('.frame');
  const ok = () => { img.classList.add('loaded'); frame.classList.add('has-img'); };
  const fail = () => img.remove();
  if (img.complete) (img.naturalWidth ? ok() : fail());
  else { img.addEventListener('load', ok); img.addEventListener('error', fail); }
});

// 화면에 들어올 때 한 번만 살짝 올라오며 나타남 (움직임 줄이기 설정이면 CSS에서 바로 표시)
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  items.forEach(el => io.observe(el));
} else items.forEach(el => el.classList.add('in'));
