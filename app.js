/**
 * 역사 감정사: 진품명품 경매 - 핵심 로직 (app.js)
 */

// 1. 역사적 유물 데이터베이스
// 진품과 가품이 임의로 섞여서 플레이어가 설명 속 힌트(감정 포인트)를 토대로 판별해야 합니다.
const ARTIFACT_POOL = [
  {
    id: 1,
    name: "금동미륵보살반가사유상",
    period: "삼국시대 (7세기)",
    startPrice: 400000,
    estimatedValue: 950000,
    isReal: true,
    description: "삼국시대 후기를 대표하는 불상으로, 머리에 잔잔한 왕관을 쓰고 입가에 자비로운 미소를 머금고 있습니다. 신체 각 부분의 유기적인 조화와 옷자락의 자연스러운 흐름이 극치에 달해 있습니다.",
    clue: "뒷면과 내부의 청동 주조 기법 흔적이 매우 정교하며 세월에 따른 자연스러운 금박 탈락 현상이 관찰됩니다.",
    imageText: "🧘‍♂️ [금동 반가사유상]"
  },
  {
    id: 2,
    name: "금동미륵보살반가사유상 (위작)",
    period: "현대 제작 (모작)",
    startPrice: 350000,
    estimatedValue: 0,
    isReal: false,
    description: "삼국시대 국보급 불상을 완벽하게 재현했다고 주장하는 반가사유상입니다. 화려한 외관과 반짝이는 금빛이 눈길을 사로잡지만 어딘가 어색한 차가움이 돕니다.",
    clue: "손가락 끝과 입술 주변의 깎임이 지나치게 예리하고, 청동 표면에서 현대식 기계 사포(그라인더)로 다듬은 미세한 흔적이 발견되었습니다.",
    imageText: "🤖 [의심스러운 청동상]"
  },
  {
    id: 3,
    name: "혜원전신첩: 단오풍정",
    period: "조선시대 (신윤복)",
    startPrice: 500000,
    estimatedValue: 1200000,
    isReal: true,
    description: "혜원 신윤복의 대표작으로, 단오를 맞아 냇가에서 몸을 씻는 여인들과 이를 훔쳐보는 상좌승들을 해학적으로 그렸습니다. 섬세하고 유연한 필선이 살아있습니다.",
    clue: "한지의 섬유 조직이 불규칙하게 살아있으며, 단오풍정 특유의 천연 봉선화 추출 붉은 안료가 종이 깊숙이 스며들어 자연스럽게 변색되어 있습니다.",
    imageText: "🧺 [혜원전신첩 수묵화]"
  },
  {
    id: 4,
    name: "혜원전신첩: 단오풍정 (위작)",
    period: "근대 위작",
    startPrice: 450000,
    estimatedValue: 0,
    isReal: false,
    description: "신윤복의 화풍을 놀랍도록 흡사하게 따라 그린 그림입니다. 여인들의 한복 색감과 구도가 거의 일치하지만 미묘하게 윤곽선이 굵고 투박합니다.",
    clue: "바탕이 되는 한지에 현대적인 화학 표백제 성분이 검출되었으며, 붉은색 의복 표현에 천연 안료가 아닌 현대식 화학 염료의 인공적인 형광빛이 감돕니다.",
    imageText: "🎨 [빛바랜 수묵 채색화]"
  },
  {
    id: 5,
    name: "훈민정음 해례본",
    period: "조선시대 (1446년)",
    startPrice: 600000,
    estimatedValue: 1500000,
    isReal: true,
    description: "한글의 창제 목적과 원리를 밝힌 유일무이한 목판본 서적입니다. 정교하게 새겨진 글자체와 고풍스러운 종이의 질감이 역사적 가치를 대변합니다.",
    clue: "조선 초기에 사용된 전통 닥나무 종이(한지)로, 목판 인쇄 특유의 미세한 칼자국 압력 흔적과 먹물이 자연스럽게 번진 무늬가 깊이 배어 있습니다.",
    imageText: "📖 [훈민정음 한자본]"
  },
  {
    id: 6,
    name: "훈민정음 해례본 (위작)",
    period: "현대 정밀 인쇄작",
    startPrice: 550000,
    estimatedValue: 0,
    isReal: false,
    description: "세월의 흔적을 담은 누런 그을음과 바랜 종이를 갖춘 훈민정음 서적입니다. 겉보기에 매우 고풍스러워 보이나 손끝에 닿는 느낌이 묘합니다.",
    clue: "돋보기로 정밀 관찰한 결과, 글자 테두리에서 정교한 컴퓨터 복사 인쇄기 특유의 미세한 망점(Dot pattern)이 규칙적으로 배열되어 있음이 드러났습니다.",
    imageText: "🖨️ [인위적으로 구운 고서적]"
  },
  {
    id: 7,
    name: "청자 상감운학문 매병",
    period: "고려시대 (12세기)",
    startPrice: 450000,
    estimatedValue: 1100000,
    isReal: true,
    description: "은은한 비색 유약 아래로 구름 속을 날아오르는 학의 모습이 정교하게 상감되어 있는 고려의 명작 매병입니다. 아름다운 곡선미를 자랑합니다.",
    clue: "그릇 바닥의 굽 주변에 모래와 진흙(내화토)을 받쳐 구운 자연스러운 굽 받침 흔적이 존재하며, 청자 표면의 균열(식은태)이 크고 불규칙하게 갈라져 있습니다.",
    imageText: "🏺 [비색 상감 매병]"
  },
  {
    id: 8,
    name: "청자 상감운학문 매병 (위작)",
    period: "현대 공방 모작",
    startPrice: 380000,
    estimatedValue: 0,
    isReal: false,
    description: "고려청자의 매끄러운 곡선과 영롱한 비색을 현대 기술로 재현한 매병입니다. 외관상 결점을 찾기 힘들 정도로 매끈하고 아름답습니다.",
    clue: "유약 표면의 균열이 컴퓨터 패턴처럼 지나치게 촘촘하고 균일하며, 세월을 타서 생겨나야 할 도자기의 광택을 인위적인 산성 약품 처리로 깎아낸 흔적이 확인됩니다.",
    imageText: "🧪 [지나치게 깨끗한 매병]"
  },
  {
    id: 9,
    name: "대동여지도",
    period: "조선 후기 (김정호)",
    startPrice: 400000,
    estimatedValue: 1000000,
    isReal: true,
    description: "고산자 김정호가 직접 전국의 산맥과 물줄기를 정밀하게 묘사하여 목판으로 찍어낸 초대형 지도첩입니다. 분첩식 구조로 접고 펼 수 있습니다.",
    clue: "목판 판각 당시 나뭇결 무늬가 지도 외곽선 배경에 자연스럽게 찍혀 있으며, 여러 장의 한지를 덧붙여 만든 질기고 두꺼운 세월의 감촉이 느껴집니다.",
    imageText: "🗺️ [분첩식 대동여지도]"
  },
  {
    id: 10,
    name: "대동여지도 (위작)",
    period: "현대 모조본",
    startPrice: 300000,
    estimatedValue: 0,
    isReal: false,
    description: "오래된 고지도 특유의 색감과 접힌 자국을 완벽하게 재현한 대동여지도입니다. 희귀한 수집가용 보관함과 함께 출품되었습니다.",
    clue: "지도를 구성하는 한지의 질감이 현대식 기계식 롤러 종이처럼 일정한 두께를 유지하고 있으며, 목판의 천연 옹이나 결 무늬가 전혀 표현되어 있지 않습니다.",
    imageText: "📃 [매끄러운 고지도]"
  }
];

// 2. 게임 상태 객체
let gameState = {
  assets: 1000000, // 초기 자산 100만 원
  realArtifactsCollected: 0, // 수집한 진품 수
  fakeArtifactsCollected: 0, // 수집한 가품 수
  collectedList: [], // 수집한 유물 리스트 저장
  currentArtifact: null, // 현재 입찰 중인 유물
  round: 1,
  availablePool: [], // 현재 게임 회차에서 사용할 셔플된 유물 풀
  gameActive: true,
  // 경매 타이머 & AI 입찰 관련
  auctionTimerInterval: null, // 1초 카운트다운 인터벌
  aiBidInterval: null,        // AI 자동 입찰 인터벌 (3초마다)
  timerSeconds: 30,           // 남은 경매 시간
  currentBidPrice: 0,         // 현재 낙찰 필요 금액 (AI가 올리면 증가)
  hintUsed: false             // 이번 라운드 힌트 사용 여부
};

// 3. 게임 초기화
function initGame() {
  // 기존 타이머 정리
  clearAuctionTimers();

  gameState.assets = 1000000;
  gameState.realArtifactsCollected = 0;
  gameState.fakeArtifactsCollected = 0;
  gameState.collectedList = [];
  gameState.round = 1;
  gameState.gameActive = true;
  gameState.hintUsed = false;

  // 유물 데이터 풀 복사 후 무작위 셔플
  gameState.availablePool = [...ARTIFACT_POOL].sort(() => Math.random() - 0.5);
  
  // 첫 매물 로드
  nextRound();
  updateUI();
  
  // 시스템 메시지 리셋
  const consoleBody = document.getElementById("console-body");
  if (consoleBody) consoleBody.innerHTML = "";
  logMessage("경매장에 입장했습니다. 진품 3개를 수집해 명성을 높이고, 가품을 걸러 자산을 지키십시오.");
}

// 4. 다음 라운드 진행
function nextRound() {
  // 이전 타이머 정리
  clearAuctionTimers();

  if (gameState.availablePool.length === 0) {
    gameState.availablePool = [...ARTIFACT_POOL].sort(() => Math.random() - 0.5);
  }
  
  // 풀에서 유물 하나 꺼내기
  gameState.currentArtifact = gameState.availablePool.pop();
  // 현재 낙찰 필요가 = 시작가로 초기화
  gameState.currentBidPrice = gameState.currentArtifact.startPrice;
  gameState.hintUsed = false;
  
  // 버튼 상태 활성화
  const bidBtn = document.getElementById("bid-btn");
  const passBtn = document.getElementById("pass-btn");
  const nextBtn = document.getElementById("next-btn");
  const hintBtn = document.getElementById("hint-btn");
  
  if (bidBtn && passBtn && nextBtn) {
    bidBtn.disabled = false;
    passBtn.disabled = false;
    nextBtn.style.display = "none";
  }
  if (hintBtn) {
    hintBtn.disabled = false;
  }

  // 힌트 결과 박스 숨기기
  const hintAuthEl = document.getElementById("hint-authenticity");
  if (hintAuthEl) {
    hintAuthEl.style.display = "none";
    hintAuthEl.className = "hint-authenticity";
    hintAuthEl.textContent = "";
  }

  // 감정 모드 해제
  const artifactCard = document.getElementById("artifact-card");
  if (artifactCard) {
    artifactCard.className = "artifact-card";
  }
  
  updateUI();

  // 경매 타이머 시작
  if (gameState.gameActive) {
    startAuctionTimer();
  }
}

// 5. 입찰하기 (Bid) 버튼 핸들러
function handleBid() {
  if (!gameState.gameActive || !gameState.currentArtifact) return;

  const item = gameState.currentArtifact;
  const finalPrice = gameState.currentBidPrice; // AI가 올린 현재가

  // 자산 부족 체크 (현재 낙찰 필요가 기준)
  if (gameState.assets < finalPrice) {
    logMessage(`자산이 부족하여 입찰에 참여할 수 없습니다! (현재 필요: ${formatMoney(finalPrice)})`, "error");
    return;
  }

  // 타이머 중지
  clearAuctionTimers();

  // 버튼 비활성화로 연속 클릭 방지
  document.getElementById("bid-btn").disabled = true;
  document.getElementById("pass-btn").disabled = true;
  document.getElementById("hint-btn").disabled = true;

  // 감정 중 모션 시작
  const artifactCard = document.getElementById("artifact-card");
  artifactCard.classList.add("scanning");
  logMessage(`[입찰 성공] "${item.name}"을(를) ${formatMoney(finalPrice)}에 낙찰받았습니다! 정밀 감정을 진행 중입니다...`, "info");

  // 낙찰 경쟁 및 스캐닝 딜레이 연출 (1.5초)
  setTimeout(() => {
    artifactCard.classList.remove("scanning");
    
    // 자산 차감 (AI가 올린 최종 낙찰가 기준)
    gameState.assets -= finalPrice;
    
    // 진위 여부에 따른 분기 처리
    if (item.isReal) {
      gameState.realArtifactsCollected += 1;
      gameState.assets += item.estimatedValue;
      gameState.collectedList.push({ ...item, actualStatus: "진품" });
      
      artifactCard.classList.add("success");
      logMessage(`✨ [진품 판정!] "${item.name}"은(는) 역사적 명작이 맞습니다! 감정가 ${formatMoney(item.estimatedValue)}가 자산으로 환원되었습니다.`, "success");
    } else {
      gameState.fakeArtifactsCollected += 1;
      gameState.collectedList.push({ ...item, actualStatus: "위작" });
      
      artifactCard.classList.add("danger");
      logMessage(`🚨 [위작 판정!] "${item.name}"은(는) 정밀 복제된 가짜 유물이었습니다! 낙찰 자금 ${formatMoney(finalPrice)}이 손실되었습니다.`, "error");
    }

    checkGameEndConditions();
    updateUI();
    
    if (gameState.gameActive) {
      document.getElementById("next-btn").style.display = "inline-block";
    }
  }, 1500);
}

// 6. 패스하기 (Pass) 버튼 핸들러
function handlePass() {
  if (!gameState.gameActive || !gameState.currentArtifact) return;

  // 타이머 중지
  clearAuctionTimers();

  const item = gameState.currentArtifact;
  logMessage(`"${item.name}" 경매를 패스했습니다. 안전하게 자산을 지키며 다음 기회를 기다립니다.`, "info");
  
  gameState.round += 1;
  nextRound();
}

// 6-A. 힌트 구매 핸들러 (20만 원 차감 후 진품 여부 공개)
function handleHint() {
  if (!gameState.gameActive || !gameState.currentArtifact) return;

  const HINT_COST = 200000;

  if (gameState.assets < HINT_COST) {
    logMessage(`힌트 구매 불가! 보유 자산이 ${formatMoney(HINT_COST)} 미만입니다.`, "error");
    return;
  }

  // 이미 사용한 경우 방지
  if (gameState.hintUsed) {
    logMessage("이미 이번 라운드에 힌트를 사용했습니다.", "info");
    return;
  }

  // 자산 차감
  gameState.assets -= HINT_COST;
  gameState.hintUsed = true;

  // 힌트 버튼 비활성화
  document.getElementById("hint-btn").disabled = true;

  const item = gameState.currentArtifact;
  const hintAuthEl = document.getElementById("hint-authenticity");

  if (hintAuthEl) {
    hintAuthEl.style.display = "block";
    if (item.isReal) {
      hintAuthEl.className = "hint-authenticity real";
      hintAuthEl.textContent = "✅ 감정 결과: 진품 가능성 매우 높음 (내부 주조 기법 정밀 일치)";
      logMessage(`🔍 [힌트 구매] ${formatMoney(HINT_COST)} 차감. 전문 분석 결과 → 이 유물은 진품입니다.`, "success");
    } else {
      hintAuthEl.className = "hint-authenticity fake";
      hintAuthEl.textContent = "❌ 감정 결과: 위작 의심 (현대 가공 흔적 다수 검출)";
      logMessage(`🔍 [힌트 구매] ${formatMoney(HINT_COST)} 차감. 전문 분석 결과 → 이 유물은 위작입니다!`, "error");
    }
  }

  updateUI();
}

// 7. 게임 승패 판정 조건
function checkGameEndConditions() {
  // 승리 조건: 진품 3개 수집 완료 (자산 100만 원 이상 유지)
  if (gameState.realArtifactsCollected >= 3 && gameState.assets >= 1000000) {
    triggerGameEnd(true, "축하합니다! 위작의 홍수 속에서 명확한 안목으로 진품 3개를 무사히 엄선하여 명문 경매 집안의 역사 감정사로 등극하셨습니다.");
    return;
  }

  // 패배 조건 1: 가품 2개 수집 시 즉시 파멸
  if (gameState.fakeArtifactsCollected >= 2) {
    triggerGameEnd(false, "패배했습니다! 위작을 연달아 2회 이상 낙찰받으면서 역사 감정사로서의 명성과 신용도가 영구 퇴출 수준으로 파탄 났습니다.");
    return;
  }

  // 패배 조건 2: 자산 100만 원 미만으로 하락 시 자격 박탈
  if (gameState.assets < 1000000) {
    triggerGameEnd(false, "패배했습니다! 보유한 현금 자산이 최소 참가 금액인 100만 원 선 아래로 떨어져 경매장 출입 자격을 잃었습니다.");
    return;
  }
}

// 8. 게임 종료 연출
function triggerGameEnd(isVictory, reasonMessage) {
  gameState.gameActive = false;
  
  // 버튼들 비활성화
  document.getElementById("bid-btn").disabled = true;
  document.getElementById("pass-btn").disabled = true;
  document.getElementById("next-btn").style.display = "none";
  
  // 결과 오버레이 팝업 노출
  const overlay = document.getElementById("game-over-overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayReason = document.getElementById("overlay-reason");
  
  if (overlay && overlayTitle && overlayReason) {
    overlayTitle.textContent = isVictory ? "🏆 감정 대성공 (승리)" : "💀 감정 실패 (게임 오버)";
    overlayReason.textContent = reasonMessage;
    
    if (isVictory) {
      overlay.className = "overlay show victory";
    } else {
      overlay.className = "overlay show defeat";
    }
  }
}

// 9. UI 렌더링 동기화
function updateUI() {
  // 자산 표시
  const assetsEl = document.getElementById("player-assets");
  if (assetsEl) {
    animateValue(assetsEl, parseInt(assetsEl.dataset.value || 1000000), gameState.assets, 1000);
    assetsEl.dataset.value = gameState.assets;
  }
  
  // 수집 스택
  const realCountEl = document.getElementById("real-count");
  const fakeCountEl = document.getElementById("fake-count");
  if (realCountEl) realCountEl.textContent = `${gameState.realArtifactsCollected} / 3`;
  if (fakeCountEl) fakeCountEl.textContent = `${gameState.fakeArtifactsCollected} / 2`;
  
  // 현재 매물 카드 내용 바인딩
  const item = gameState.currentArtifact;
  if (item) {
    document.getElementById("art-image").textContent = item.imageText;
    document.getElementById("art-name").textContent = item.name;
    document.getElementById("art-period").textContent = item.period;
    document.getElementById("art-price").textContent = `${formatMoney(item.startPrice)}`;
    document.getElementById("art-desc").textContent = item.description;
    document.getElementById("art-clue").textContent = item.clue;

    // 현재 낙찰 필요가 업데이트
    const currentBidEl = document.getElementById("current-bid-price");
    if (currentBidEl) {
      currentBidEl.textContent = formatMoney(gameState.currentBidPrice);
    }
  }

  // 힌트 버튼 비활성화 조건: 자산 20만 원 미만이거나 이미 사용함
  const hintBtn = document.getElementById("hint-btn");
  if (hintBtn) {
    if (gameState.assets < 200000 || gameState.hintUsed) {
      hintBtn.disabled = true;
    } else {
      // 입찰/패스 버튼이 비활성화된 상태(낙찰 처리 중)가 아닐 때만 활성화
      const bidBtn = document.getElementById("bid-btn");
      if (bidBtn && !bidBtn.disabled) {
        hintBtn.disabled = false;
      }
    }
  }
  
  // 수집한 유물 리스트 전시장 렌더링
  const galleryEl = document.getElementById("collection-gallery");
  if (galleryEl) {
    galleryEl.innerHTML = "";
    if (gameState.collectedList.length === 0) {
      galleryEl.innerHTML = `<div class="empty-gallery">현재 전시장관에 낙찰된 작품이 없습니다.</div>`;
    } else {
      gameState.collectedList.forEach(collectedItem => {
        const div = document.createElement("div");
        div.className = `gallery-item ${collectedItem.actualStatus === "진품" ? "real" : "fake"}`;
        div.innerHTML = `
          <div class="gallery-item-icon">${collectedItem.imageText.split(" ")[0]}</div>
          <div class="gallery-item-name">${collectedItem.name}</div>
          <div class="gallery-item-badge">${collectedItem.actualStatus}</div>
        `;
        galleryEl.appendChild(div);
      });
    }
  }
}

// 10. 유틸리티 함수들
function formatMoney(value) {
  return value.toLocaleString('ko-KR') + "원";
}

// 10-A. 경매 타이머 시작 (30초 카운트다운 + AI 3초마다 입찰 상승)
function startAuctionTimer() {
  const TOTAL_SECONDS = 30;
  const AI_BID_INTERVAL_SEC = 3; // 3초마다 AI 입찰 상승
  gameState.timerSeconds = TOTAL_SECONDS;

  const timerCountEl = document.getElementById("timer-count");
  const timerBarEl = document.getElementById("timer-bar");
  const aiPriceEl = document.getElementById("ai-price");

  // AI 초기 입찰가 표시
  if (aiPriceEl) aiPriceEl.textContent = formatMoney(gameState.currentBidPrice);

  // 1초 카운트다운 인터벌
  gameState.auctionTimerInterval = setInterval(() => {
    gameState.timerSeconds -= 1;

    const pct = (gameState.timerSeconds / TOTAL_SECONDS) * 100;

    // 타이머 숫자 업데이트
    if (timerCountEl) {
      timerCountEl.textContent = gameState.timerSeconds;
      if (gameState.timerSeconds <= 10) {
        timerCountEl.classList.add("urgent");
      } else {
        timerCountEl.classList.remove("urgent");
      }
    }

    // 타이머 바 업데이트
    if (timerBarEl) {
      timerBarEl.style.width = `${pct}%`;
      timerBarEl.classList.remove("warning", "danger");
      if (pct <= 30) timerBarEl.classList.add("danger");
      else if (pct <= 60) timerBarEl.classList.add("warning");
    }

    // 시간 초과 시 자동 패스
    if (gameState.timerSeconds <= 0) {
      clearAuctionTimers();
      logMessage("⏰ [시간 초과] 경매 시간이 종료되어 자동으로 패스 처리되었습니다.", "error");
      gameState.round += 1;
      nextRound();
    }
  }, 1000);

  // AI 자동 입찰 인터벌 (매 3초마다 입찰가 상승)
  gameState.aiBidInterval = setInterval(() => {
    if (!gameState.gameActive) return;

    // 5만~10만 원 사이 랜덤 증가
    const increase = (Math.floor(Math.random() * 6) + 5) * 10000;
    gameState.currentBidPrice += increase;

    // AI 가격 애니메이션
    if (aiPriceEl) {
      aiPriceEl.textContent = formatMoney(gameState.currentBidPrice);
      aiPriceEl.classList.remove("rising");
      void aiPriceEl.offsetWidth; // reflow 트릭으로 애니메이션 재시작
      aiPriceEl.classList.add("rising");
    }

    // 현재 낙찰 필요가 업데이트
    const currentBidEl = document.getElementById("current-bid-price");
    if (currentBidEl) currentBidEl.textContent = formatMoney(gameState.currentBidPrice);

    logMessage(`🤖 경쟁자가 ${formatMoney(increase)} 올려 현재 입찰가 → ${formatMoney(gameState.currentBidPrice)}`, "info");
  }, AI_BID_INTERVAL_SEC * 1000);
}

// 10-B. 타이머 및 AI 인터벌 정리
function clearAuctionTimers() {
  if (gameState.auctionTimerInterval) {
    clearInterval(gameState.auctionTimerInterval);
    gameState.auctionTimerInterval = null;
  }
  if (gameState.aiBidInterval) {
    clearInterval(gameState.aiBidInterval);
    gameState.aiBidInterval = null;
  }
}

// 로그 메시지 출력
function logMessage(text, type = "info") {
  const consoleBody = document.getElementById("console-body");
  if (!consoleBody) return;
  
  const p = document.createElement("p");
  p.className = `log-line ${type}`;
  p.innerHTML = `<span>[${new Date().toLocaleTimeString()}]</span> ${text}`;
  
  consoleBody.appendChild(p);
  consoleBody.scrollTop = consoleBody.scrollHeight;
}

// 자산 카운트 업/다운 애니메이션
function animateValue(obj, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    obj.innerHTML = formatMoney(Math.floor(progress * (end - start) + start));
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// DOM 준비 시 이벤트 리스너 결합
document.addEventListener("DOMContentLoaded", () => {
  const bidBtn = document.getElementById("bid-btn");
  const passBtn = document.getElementById("pass-btn");
  const nextBtn = document.getElementById("next-btn");
  const hintBtn = document.getElementById("hint-btn");
  const restartBtn = document.getElementById("restart-btn");
  const overlayRestartBtn = document.getElementById("overlay-restart-btn");
  
  if (bidBtn) bidBtn.addEventListener("click", handleBid);
  if (passBtn) passBtn.addEventListener("click", handlePass);
  if (hintBtn) hintBtn.addEventListener("click", handleHint);
  if (nextBtn) nextBtn.addEventListener("click", () => {
    gameState.round += 1;
    nextRound();
  });
  
  if (restartBtn) restartBtn.addEventListener("click", () => {
    if(confirm("정말로 경매를 처음부터 다시 시작하시겠습니까?")) {
      initGame();
    }
  });
  
  if (overlayRestartBtn) {
    overlayRestartBtn.addEventListener("click", () => {
      document.getElementById("game-over-overlay").className = "overlay";
      initGame();
    });
  }
  
  // 게임 초기 구동
  initGame();
});
