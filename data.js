// 시연용 예시 데이터 (실제 현장·가격이 아님)
// 내 현장 후보
const SITES = {
  dongtan: { name: '화성 동탄2 현장', lat: 37.20, lng: 127.10 },
  godeok:  { name: '평택 고덕 현장',  lat: 37.04, lng: 127.04 },
  cheoin:  { name: '용인 처인 현장',  lat: 37.24, lng: 127.19 },
};

// 품목 분류 (탭 순서)
const CATS = ['가설재', '전선', '단열재', '타일·석재', '철근·철물', '목재·합판', '배관·위생', '마감·내장', '안전·방호'];

// 등급: A 미개봉 / B 잔재·절단 / C 사용감 있음
// weightT: 총 중량(톤), internalHours: 사내 우선 노출 남은 시간(0이면 이미 외부 공개)
// age: 등록 후 경과 일수, note: 등록자 메모(시연용)
const ITEMS = [
  // --- 가설재 ---
  { id: 1,  name: '시스템동바리 수직재 3m', spec: '재사용 가설재', qty: 120, unit: '본', unitPrice: 18000, grade: 'B', cat: '가설재', zone: '화성 동탄 일대', lat: 37.19, lng: 127.12, weightT: 2.4, internalHours: 31, cert: 'KC 인증 확인', age: 1, note: '슬래브 공정 종료로 남은 수량입니다. 핀 홀 변형 없음, 도장 상태 양호.' },
  { id: 6,  name: '강관비계 파이프 6m', spec: '표면 녹·도장 벗겨짐', qty: 200, unit: '본', unitPrice: 7500, grade: 'C', cat: '가설재', zone: '수원 광교 일대', lat: 37.29, lng: 127.05, weightT: 3.4, internalHours: 0, cert: null, age: 6, note: '외벽 해체 후 반출분. 휨 검사 완료, 녹 제거 후 재사용 권장.' },
  { id: 9,  name: '유로폼 600×1200', spec: '사용 횟수 다수', qty: 150, unit: '매', unitPrice: 9000, grade: 'C', cat: '가설재', zone: '화성 봉담 일대', lat: 37.21, lng: 126.96, weightT: 2.7, internalHours: 0, cert: null, age: 9, note: '모서리 찍힘이 있으나 판면 평활도는 유지됩니다. 핀·웨지 별도.' },
  { id: 12, name: '알루미늄 안전발판 1.2m', spec: '재사용 가설재', qty: 90, unit: '장', unitPrice: 12000, grade: 'B', cat: '가설재', zone: '안성 일대', lat: 37.03, lng: 127.22, weightT: 1.1, internalHours: 0, cert: 'KC 인증 확인', age: 4, note: '미끄럼 방지 패턴 마모 적음. 걸이 훅 포함.' },
  { id: 41, name: '시스템 비계 수평재 1.8m', spec: '아연도금, 사용 1회', qty: 200, unit: '본', unitPrice: 9500, grade: 'B', cat: '가설재', zone: '평택 송탄 일대', lat: 37.08, lng: 127.07, weightT: 1.1, internalHours: 0, cert: 'KC 인증 확인', age: 2, note: '1개 동 비계 해체분. 쐐기 핀 포함, 도금 박리 거의 없음.' },
  { id: 42, name: '클램프 직교형 48.6mm', spec: '재사용, 일부 도장 벗겨짐', qty: 500, unit: '개', unitPrice: 1300, grade: 'C', cat: '가설재', zone: '오산 일대', lat: 37.16, lng: 127.05, weightT: 0.35, internalHours: 0, cert: null, age: 11, note: '박스 단위(50개) 출고. 볼트 체결 상태 확인 후 상차합니다.' },
  { id: 43, name: '잭서포트(조절 받침) 600', spec: '나사산 청소 완료', qty: 150, unit: '개', unitPrice: 4500, grade: 'C', cat: '가설재', zone: '용인 처인 일대', lat: 37.23, lng: 127.20, weightT: 0.5, internalHours: 18, cert: null, age: 1, note: '동바리 하부용. 나사산 변형 없는 것만 선별했습니다.' },

  // --- 전선 ---
  { id: 2,  name: 'CV 3C 2.5sq 전선 드럼', spec: '잔량 약 120m (추정)', qty: 1, unit: '드럼', unitPrice: 180000, grade: 'A', cat: '전선', zone: '평택 고덕 일대', lat: 37.05, lng: 127.06, weightT: 0.15, internalHours: 0, cert: '제조사 성적서 있음', age: 3, note: '층별 배선 후 남은 드럼. 피복 손상 없음, 절연저항 확인 가능.' },
  { id: 7,  name: 'HI-PVC 전선관 28mm 4m', spec: '미개봉 묶음', qty: 300, unit: '본', unitPrice: 1400, grade: 'A', cat: '전선', zone: '화성 동탄 일대', lat: 37.22, lng: 127.08, weightT: 0.5, internalHours: 0, cert: 'KS 성적서 있음', age: 5, note: '발주 수량 변경으로 남은 미개봉 묶음입니다.' },
  { id: 11, name: 'TFR-CV 4C 16sq 전선 절단 잔재', spec: '잔량 약 40m (추정)', qty: 1, unit: '롤', unitPrice: 160000, grade: 'B', cat: '전선', zone: '용인 기흥 일대', lat: 37.27, lng: 127.12, weightT: 0.06, internalHours: 0, cert: '제조사 성적서 있음', age: 7, note: '절단 이력 1회. 단자 처리 끝단 상태는 현장 확인 바랍니다.' },
  { id: 44, name: 'HFIX 2.5sq 전선 300m 롤', spec: '미개봉, 색상 혼합', qty: 4, unit: '롤', unitPrice: 96000, grade: 'A', cat: '전선', zone: '화성 향남 일대', lat: 37.10, lng: 126.91, weightT: 0.12, internalHours: 0, cert: 'KS 성적서 있음', age: 2, note: '사용 중단된 공정분. 포장 라벨 그대로 보관 중입니다.' },
  { id: 45, name: '케이블 트레이 300W 3m', spec: '아연도금, 설치 취소분', qty: 25, unit: '본', unitPrice: 45000, grade: 'B', cat: '전선', zone: '수원 영통 일대', lat: 37.25, lng: 127.07, weightT: 0.6, internalHours: 0, cert: null, age: 8, note: '체결 부속(커플러·행거)은 일부만 있습니다.' },
  { id: 46, name: '분전반용 차단기 모음 (MCCB 3P 100A)', spec: '미사용, 정격 혼합', qty: 14, unit: '개', unitPrice: 38000, grade: 'A', cat: '전선', zone: '평택 포승 일대', lat: 36.99, lng: 126.95, weightT: 0.05, internalHours: 0, cert: 'KC 인증 확인', age: 3, note: '설계 변경으로 미사용. 제조사·정격 목록은 문의 시 전달합니다.' },

  // --- 단열재 ---
  { id: 3,  name: '비드법 2종 단열재 100T', spec: '1200×600', qty: 85, unit: '매', unitPrice: 14000, grade: 'A', cat: '단열재', zone: '용인 처인 일대', lat: 37.22, lng: 127.21, weightT: 0.2, internalHours: 0, cert: 'KS 성적서 있음', age: 2, note: '비닐 포장 상태로 보관, 습기·파손 없음.' },
  { id: 5,  name: 'XPS 압출법 단열재 특호 50T', spec: '1800×600', qty: 60, unit: '매', unitPrice: 6500, grade: 'A', cat: '단열재', zone: '안성 일대', lat: 37.01, lng: 127.27, weightT: 0.1, internalHours: 0, cert: 'KS 성적서 있음', age: 5, note: '지붕 공정 변경으로 미사용. 팔레트 단위 출고.' },
  { id: 10, name: '글라스울 보온판 24K 50T', spec: '절단 잔재 포함', qty: 120, unit: '㎡', unitPrice: 3800, grade: 'B', cat: '단열재', zone: '이천 일대', lat: 37.27, lng: 127.43, weightT: 0.3, internalHours: 0, cert: 'KS 성적서 있음', age: 10, note: '절단 잔재가 섞여 있습니다. 소폭 보완용으로 적합합니다.' },
  { id: 47, name: '암면 보온판 80K 50T', spec: '1000×600, 미개봉', qty: 90, unit: '매', unitPrice: 5500, grade: 'A', cat: '단열재', zone: '평택 일대', lat: 36.99, lng: 127.10, weightT: 0.45, internalHours: 0, cert: 'KS 성적서 있음', age: 4, note: '외단열 공정 취소분. 방화 성능 시험성적서 첨부 가능.' },
  { id: 48, name: 'PIR 단열 보드 50T', spec: '1200×2400, 알루미늄 마감', qty: 30, unit: '장', unitPrice: 38000, grade: 'A', cat: '단열재', zone: '화성 동탄 일대', lat: 37.20, lng: 127.14, weightT: 0.25, internalHours: 22, cert: 'KS 성적서 있음', age: 1, note: '샘플 시공 후 남은 수량. 모서리 보호재 상태로 보관.' },
  { id: 49, name: '열반사 단열재 (알루미늄 폼) 20m 롤', spec: '개봉 후 일부 사용', qty: 18, unit: '롤', unitPrice: 26000, grade: 'B', cat: '단열재', zone: '오산 일대', lat: 37.14, lng: 127.09, weightT: 0.06, internalHours: 0, cert: null, age: 6, note: '롤 외피 손상만 있고 본체는 양호합니다.' },

  // --- 타일·석재 ---
  { id: 4,  name: '포세린 타일 600×600', spec: '박스 단위, 일부 개봉', qty: 15, unit: '박스', unitPrice: 38000, grade: 'B', cat: '타일·석재', zone: '오산 일대', lat: 37.15, lng: 127.08, weightT: 0.45, internalHours: 12, cert: null, age: 1, note: '동일 로트 12박스 + 개봉 3박스. 색상 편차 최소.' },
  { id: 8,  name: '화강석 판석 버너구이 30T', spec: '600×300', qty: 55, unit: '㎡', unitPrice: 42000, grade: 'A', cat: '타일·석재', zone: '평택 일대', lat: 36.99, lng: 127.11, weightT: 2.8, internalHours: 0, cert: null, age: 12, note: '외부 계단·조경용으로 반입했다가 설계 변경으로 남았습니다.' },
  { id: 50, name: '벽타일 300×600 (압착붙임)', spec: '무광 화이트, 동일 로트', qty: 12, unit: '박스', unitPrice: 29000, grade: 'B', cat: '타일·석재', zone: '용인 기흥 일대', lat: 37.28, lng: 127.10, weightT: 0.28, internalHours: 0, cert: null, age: 3, note: '화장실 마감 후 잔량. 박스당 8매입.' },
  { id: 51, name: '화강석 경계석 150×150×1000', spec: '거피 마감', qty: 40, unit: '본', unitPrice: 12000, grade: 'B', cat: '타일·석재', zone: '안성 일대', lat: 37.00, lng: 127.25, weightT: 2.4, internalHours: 0, cert: null, age: 15, note: '조경 공정 후 남은 경계석. 일부 모서리 파손.' },
  { id: 52, name: 'LVT 데코타일 3T', spec: '우드 패턴, 미개봉', qty: 40, unit: '박스', unitPrice: 38000, grade: 'A', cat: '타일·석재', zone: '수원 광교 일대', lat: 37.28, lng: 127.04, weightT: 0.8, internalHours: 0, cert: null, age: 2, note: '모델하우스 철거 후 미개봉 박스입니다.' },

  // --- 철근·철물 ---
  { id: 13, name: '이형철근 HD13 (SD400) 6m', spec: '녹 경미, 묶음', qty: 600, unit: '본', unitPrice: 5800, grade: 'B', cat: '철근·철물', zone: '평택 포승 일대', lat: 36.98, lng: 126.94, weightT: 3.2, internalHours: 0, cert: 'KS 성적서 있음', age: 3, note: '골조 공정 정산 후 잔량. 밀시트 사본 제공 가능.' },
  { id: 14, name: 'H형강 H-200×100×5.5×8 6m', spec: '도장 없음, 절단 없음', qty: 14, unit: '본', unitPrice: 140000, grade: 'B', cat: '철근·철물', zone: '오산 일대', lat: 37.12, lng: 127.04, weightT: 1.8, internalHours: 0, cert: 'KS 성적서 있음', age: 5, note: '가시설용으로 반입했다가 미사용. 표면 녹 경미.' },
  { id: 15, name: '앵글 L-50×50×5 6m', spec: '정척', qty: 40, unit: '본', unitPrice: 22000, grade: 'B', cat: '철근·철물', zone: '수원 영통 일대', lat: 37.24, lng: 127.06, weightT: 0.9, internalHours: 0, cert: null, age: 7, note: '철골 보강재 잔량. 일부 끝단 절단.' },
  { id: 16, name: '와이어메시 Ø6 150×150 (2×5m)', spec: '미개봉', qty: 80, unit: '장', unitPrice: 14000, grade: 'A', cat: '철근·철물', zone: '화성 향남 일대', lat: 37.10, lng: 126.92, weightT: 1.0, internalHours: 0, cert: 'KS 성적서 있음', age: 2, note: '바닥 슬래브 철근 변경으로 남은 수량.' },
  { id: 17, name: '고장력 볼트 M20 세트 (F10T)', spec: '박스 단위, 미개봉', qty: 12, unit: '박스', unitPrice: 85000, grade: 'A', cat: '철근·철물', zone: '안성 일대', lat: 37.02, lng: 127.21, weightT: 0.3, internalHours: 0, cert: 'KS 성적서 있음', age: 4, note: '박스당 약 50세트. 제조사 로트 표기 그대로입니다.' },
  { id: 18, name: '스테인리스 앵커볼트 M12×110', spec: '박스 단위', qty: 40, unit: '박스', unitPrice: 32000, grade: 'A', cat: '철근·철물', zone: '용인 기흥 일대', lat: 37.26, lng: 127.13, weightT: 0.2, internalHours: 0, cert: null, age: 6, note: '외장 패널 공사 후 남은 볼트. 박스당 50개입.' },

  // --- 목재·합판 ---
  { id: 19, name: '거푸집용 합판 12T 1220×2440', spec: '코팅 합판, 3회 사용', qty: 70, unit: '장', unitPrice: 21000, grade: 'C', cat: '목재·합판', zone: '이천 일대', lat: 37.26, lng: 127.40, weightT: 1.2, internalHours: 0, cert: null, age: 8, note: '벽체 거푸집 해체분. 판면 박리가 적은 것만 선별했습니다.' },
  { id: 20, name: 'SPF 각재 38×89 3.6m', spec: '건조목, 일부 절단', qty: 200, unit: '본', unitPrice: 7500, grade: 'B', cat: '목재·합판', zone: '용인 처인 일대', lat: 37.20, lng: 127.17, weightT: 0.8, internalHours: 0, cert: null, age: 4, note: '가설 칸막이 해체재. 못 제거 작업을 마쳤습니다.' },
  { id: 21, name: 'OSB 합판 11T 1220×2440', spec: '미개봉', qty: 40, unit: '장', unitPrice: 14000, grade: 'A', cat: '목재·합판', zone: '화성 동탄 일대', lat: 37.18, lng: 127.09, weightT: 0.6, internalHours: 14, cert: null, age: 1, note: '현장 사무소 시공 후 남은 팔레트 1개 분량입니다.' },
  { id: 22, name: '방부목 데크재 28×140 3.6m', spec: 'ACQ 방부, 절단 없음', qty: 60, unit: '본', unitPrice: 16000, grade: 'B', cat: '목재·합판', zone: '오산 일대', lat: 37.17, lng: 127.11, weightT: 0.35, internalHours: 0, cert: null, age: 9, note: '조경 데크 설계 변경분. 표면 햇빛 변색만 있습니다.' },

  // --- 배관·위생 ---
  { id: 23, name: 'PVC 배수관 VG1 100mm 4m', spec: '미개봉 묶음', qty: 50, unit: '본', unitPrice: 15000, grade: 'A', cat: '배관·위생', zone: '화성 동탄 일대', lat: 37.21, lng: 127.11, weightT: 0.35, internalHours: 0, cert: 'KS 성적서 있음', age: 3, note: '오배수 입상관 공정 후 남은 자재입니다.' },
  { id: 24, name: '이중벽 하수관 PE 200mm 6m', spec: '일부 흙 오염', qty: 12, unit: '본', unitPrice: 38000, grade: 'B', cat: '배관·위생', zone: '평택 고덕 일대', lat: 37.03, lng: 127.03, weightT: 0.5, internalHours: 0, cert: 'KS 성적서 있음', age: 6, note: '관로 변경으로 매설 취소분. 세척 후 사용 가능.' },
  { id: 25, name: '스테인리스 배관 KS 32A 6m', spec: '미개봉', qty: 20, unit: '본', unitPrice: 70000, grade: 'A', cat: '배관·위생', zone: '수원 광교 일대', lat: 37.30, lng: 127.03, weightT: 0.34, internalHours: 0, cert: 'KS 성적서 있음', age: 2, note: '급수·급탕 입상관 설계 변경분.' },
  { id: 26, name: '양변기·세면기 위생도기 세트', spec: '모델하우스 철거 후 미사용', qty: 18, unit: '세트', unitPrice: 120000, grade: 'A', cat: '배관·위생', zone: '평택 고덕 일대', lat: 37.06, lng: 127.02, weightT: 0.55, internalHours: 20, cert: null, age: 1, note: '박스 개봉 전 상태입니다. 부속품(시트·핸들) 포함.' },
  { id: 27, name: '황동 볼밸브 50A', spec: '미개봉', qty: 24, unit: '개', unitPrice: 28000, grade: 'A', cat: '배관·위생', zone: '용인 기흥 일대', lat: 37.29, lng: 127.09, weightT: 0.1, internalHours: 0, cert: 'KS 성적서 있음', age: 5, note: '기계실 공정 후 남은 수량. 박스 단위 출고.' },
  { id: 28, name: '엑셀(XL) 파이프 16A 100m 롤', spec: '개봉 롤 포함', qty: 6, unit: '롤', unitPrice: 60000, grade: 'B', cat: '배관·위생', zone: '화성 봉담 일대', lat: 37.22, lng: 126.98, weightT: 0.1, internalHours: 0, cert: null, age: 7, note: '난방 배관 후 남은 롤. 개봉 롤은 잔량 약 60~80m.' },

  // --- 마감·내장 ---
  { id: 29, name: '방화 석고보드 9.5T 900×1800', spec: '미개봉 팔레트', qty: 150, unit: '장', unitPrice: 3800, grade: 'A', cat: '마감·내장', zone: '화성 동탄 일대', lat: 37.23, lng: 127.13, weightT: 1.3, internalHours: 0, cert: 'KS 성적서 있음', age: 2, note: '실내 공정 순서 변경으로 재반입된 자재입니다. 습기 없음.' },
  { id: 30, name: '경량철골 스터드 65형 3.6m', spec: '미개봉 묶음', qty: 120, unit: '본', unitPrice: 4500, grade: 'A', cat: '마감·내장', zone: '용인 처인 일대', lat: 37.25, lng: 127.16, weightT: 0.6, internalHours: 0, cert: 'KS 성적서 있음', age: 4, note: '칸막이 공정 후 남은 스터드. 런너는 별도 문의.' },
  { id: 31, name: 'T-BAR 천장 텍스 600×600', spec: '박스, 일부 모서리 손상', qty: 30, unit: '박스', unitPrice: 45000, grade: 'B', cat: '마감·내장', zone: '수원 영통 일대', lat: 37.23, lng: 127.08, weightT: 0.5, internalHours: 0, cert: null, age: 8, note: '박스당 12장. 일부 박스 하단 눌림 있음.' },
  { id: 32, name: 'PVC 이중창 1500×1200', spec: '로이유리, 시공 취소분', qty: 6, unit: '조', unitPrice: 180000, grade: 'A', cat: '마감·내장', zone: '안성 일대', lat: 36.98, lng: 127.30, weightT: 0.3, internalHours: 0, cert: '제조사 성적서 있음', age: 10, note: '규격 오발주분. 포장 그대로, 제작 연월 확인 가능.' },
  { id: 33, name: '갑종 방화문 900×2100', spec: '프레임 포함, 미설치', qty: 5, unit: '개', unitPrice: 350000, grade: 'A', cat: '마감·내장', zone: '평택 송탄 일대', lat: 37.09, lng: 127.06, weightT: 0.4, internalHours: 0, cert: '제조사 성적서 있음', age: 3, note: '방화문 인증서 사본 제공 가능. 문 열림 방향 확인 필요.' },
  { id: 34, name: '아크릴 도장 외벽 페인트 18L', spec: '미개봉 말통, 화이트', qty: 30, unit: '통', unitPrice: 68000, grade: 'A', cat: '마감·내장', zone: '오산 일대', lat: 37.13, lng: 127.02, weightT: 0.65, internalHours: 0, cert: 'KS 성적서 있음', age: 5, note: '제조 일자 6개월 이내. 개봉하지 않은 통만 출고합니다.' },

  // --- 안전·방호 ---
  { id: 35, name: '안전난간 기둥 세트 (클램프형)', spec: '재사용, 도장 양호', qty: 80, unit: '세트', unitPrice: 12000, grade: 'B', cat: '안전·방호', zone: '화성 동탄 일대', lat: 37.17, lng: 127.10, weightT: 0.8, internalHours: 9, cert: 'KC 인증 확인', age: 1, note: '골조 상층부 해체 후 반납분. 난간대 포함.' },
  { id: 36, name: '방진망 3×6m', spec: '사용 1회', qty: 40, unit: '장', unitPrice: 9000, grade: 'B', cat: '안전·방호', zone: '용인 기흥 일대', lat: 37.24, lng: 127.14, weightT: 0.1, internalHours: 0, cert: null, age: 7, note: '외벽 공사 완료 후 철거. 구멍·찢김 없는 것만 포함.' },
  { id: 37, name: 'EGI 가설울타리 패널 1×2m', spec: '재사용, 도색 벗겨짐', qty: 60, unit: '장', unitPrice: 22000, grade: 'C', cat: '안전·방호', zone: '이천 일대', lat: 37.30, lng: 127.38, weightT: 1.3, internalHours: 0, cert: null, age: 13, note: '현장 경계 변경으로 철거. 기둥·클램프는 별도.' },
  { id: 38, name: '추락방지망 5×10m', spec: '미개봉', qty: 15, unit: '장', unitPrice: 60000, grade: 'A', cat: '안전·방호', zone: '수원 광교 일대', lat: 37.27, lng: 127.02, weightT: 0.2, internalHours: 0, cert: 'KC 인증 확인', age: 4, note: '시험성적서 사본 보유. 발주 수량 초과분입니다.' },
  { id: 39, name: 'LED 투광기 150W', spec: '야간 공정용, 정상 작동', qty: 12, unit: '대', unitPrice: 55000, grade: 'B', cat: '안전·방호', zone: '평택 포승 일대', lat: 37.01, lng: 126.97, weightT: 0.08, internalHours: 0, cert: 'KC 인증 확인', age: 6, note: '공정 종료로 불필요. 전원 케이블 포함.' },
  { id: 40, name: 'ABC 분말소화기 3.3kg', spec: '제조 1년 이내', qty: 30, unit: '개', unitPrice: 14000, grade: 'A', cat: '안전·방호', zone: '화성 동탄 일대', lat: 37.19, lng: 127.06, weightT: 0.12, internalHours: 0, cert: 'KC 인증 확인', age: 2, note: '현장 비치 수량 초과분. 압력 게이지 정상.' },
];

// 지도에 표시할 지명 (장식용)
const PLACES = [
  { n: '수원', lat: 37.263, lng: 127.029 }, { n: '용인', lat: 37.241, lng: 127.178 },
  { n: '화성', lat: 37.20, lng: 126.90 }, { n: '오산', lat: 37.13, lng: 127.06 },
  { n: '평택', lat: 36.96, lng: 127.09 }, { n: '안성', lat: 36.95, lng: 127.28 },
  { n: '이천', lat: 37.34, lng: 127.38 },
];
