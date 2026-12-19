// 시연용 예시 데이터 (실제 현장·가격이 아님)
// 내 현장 후보
const SITES = {
  dongtan: { name: '화성 동탄2 현장', lat: 37.20, lng: 127.10 },
  godeok:  { name: '평택 고덕 현장',  lat: 37.04, lng: 127.04 },
  cheoin:  { name: '용인 처인 현장',  lat: 37.24, lng: 127.19 },
};

// 등급: A 미개봉 / B 잔재·절단 / C 사용감 있음
// weightT: 총 중량(톤), internalHours: 사내 우선 노출 남은 시간(0이면 이미 외부 공개)
const ITEMS = [
  { id: 1,  name: '시스템동바리 수직재 3m', spec: '재사용 가설재', qty: 120, unit: '본', unitPrice: 18000, grade: 'B', cat: '가설재', zone: '화성 동탄 일대', lat: 37.19, lng: 127.12, weightT: 2.4, internalHours: 31, cert: 'KC 인증 확인' },
  { id: 2,  name: 'CV 3C 2.5sq 전선 드럼', spec: '잔량 약 120m (추정)', qty: 1, unit: '드럼', unitPrice: 180000, grade: 'A', cat: '전선', zone: '평택 고덕 일대', lat: 37.05, lng: 127.06, weightT: 0.15, internalHours: 0, cert: '제조사 성적서 있음' },
  { id: 3,  name: '비드법 2종 단열재 100T', spec: '1200×600', qty: 85, unit: '매', unitPrice: 14000, grade: 'A', cat: '단열재', zone: '용인 처인 일대', lat: 37.22, lng: 127.21, weightT: 0.2, internalHours: 0, cert: 'KS 성적서 있음' },
  { id: 4,  name: '포세린 타일 600×600', spec: '박스 단위, 일부 개봉', qty: 15, unit: '박스', unitPrice: 38000, grade: 'B', cat: '타일·석재', zone: '오산 일대', lat: 37.15, lng: 127.08, weightT: 0.45, internalHours: 12, cert: null },
  { id: 5,  name: 'XPS 압출법 단열재 특호 50T', spec: '1800×600', qty: 60, unit: '매', unitPrice: 6500, grade: 'A', cat: '단열재', zone: '안성 일대', lat: 37.01, lng: 127.27, weightT: 0.1, internalHours: 0, cert: 'KS 성적서 있음' },
  { id: 6,  name: '강관비계 파이프 6m', spec: '표면 녹·도장 벗겨짐', qty: 200, unit: '본', unitPrice: 7500, grade: 'C', cat: '가설재', zone: '수원 광교 일대', lat: 37.29, lng: 127.05, weightT: 3.4, internalHours: 0, cert: null },
  { id: 7,  name: 'HI-PVC 전선관 28mm 4m', spec: '미개봉 묶음', qty: 300, unit: '본', unitPrice: 1400, grade: 'A', cat: '전선', zone: '화성 동탄 일대', lat: 37.22, lng: 127.08, weightT: 0.5, internalHours: 0, cert: 'KS 성적서 있음' },
  { id: 8,  name: '화강석 판석 버너구이 30T', spec: '600×300', qty: 55, unit: '㎡', unitPrice: 42000, grade: 'A', cat: '타일·석재', zone: '평택 일대', lat: 36.99, lng: 127.11, weightT: 2.8, internalHours: 0, cert: null },
  { id: 9,  name: '유로폼 600×1200', spec: '사용 횟수 다수', qty: 150, unit: '매', unitPrice: 9000, grade: 'C', cat: '가설재', zone: '화성 봉담 일대', lat: 37.21, lng: 126.96, weightT: 2.7, internalHours: 0, cert: null },
  { id: 10, name: '글라스울 보온판 24K 50T', spec: '절단 잔재 포함', qty: 120, unit: '㎡', unitPrice: 3800, grade: 'B', cat: '단열재', zone: '이천 일대', lat: 37.27, lng: 127.43, weightT: 0.3, internalHours: 0, cert: 'KS 성적서 있음' },
  { id: 11, name: 'TFR-CV 4C 16sq 전선 절단 잔재', spec: '잔량 약 40m (추정)', qty: 1, unit: '롤', unitPrice: 160000, grade: 'B', cat: '전선', zone: '용인 기흥 일대', lat: 37.27, lng: 127.12, weightT: 0.06, internalHours: 0, cert: '제조사 성적서 있음' },
  { id: 12, name: '알루미늄 안전발판 1.2m', spec: '재사용 가설재', qty: 90, unit: '장', unitPrice: 12000, grade: 'B', cat: '가설재', zone: '안성 일대', lat: 37.03, lng: 127.22, weightT: 1.1, internalHours: 0, cert: 'KC 인증 확인' },
];

// 지도에 표시할 지명 (장식용)
const PLACES = [
  { n: '수원', lat: 37.263, lng: 127.029 }, { n: '용인', lat: 37.241, lng: 127.178 },
  { n: '화성', lat: 37.20, lng: 126.90 }, { n: '오산', lat: 37.13, lng: 127.06 },
  { n: '평택', lat: 36.96, lng: 127.09 }, { n: '안성', lat: 36.95, lng: 127.28 },
  { n: '이천', lat: 37.34, lng: 127.38 },
];
