/* ==========================================================================
   HYUNDAI IT (현대아이티) - LANDING PAGE INTERACTIVE JAVASCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initWhiteboardCanvas();
  initThemeToggle();
  initNavigation();
  initProductTabs();
  initConfigurator();
  initReferenceFilters();
  initFaqAccordion();
});

/* --------------------------------------------------------------------------
   1. INTERACTIVE WHITEBOARD CANVAS SIMULATOR
   -------------------------------------------------------------------------- */
let isDrawing = false;
let currentTool = 'pen';
let currentColor = '#ffffff';
let currentLineWidth = 4;
let canvas, ctx;

function initWhiteboardCanvas() {
  canvas = document.getElementById('whiteboardCanvas');
  if (!canvas) return;

  ctx = canvas.getContext('2d');

  // Adjust canvas size to match container width
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Drawing event listeners for Mouse & Touch
  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDrawing);
  canvas.addEventListener('mouseleave', stopDrawing);

  canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
  canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
  canvas.addEventListener('touchend', stopDrawing);

  // Tool Selectors
  document.getElementById('toolPen')?.addEventListener('click', (e) => setTool('pen', e.currentTarget));
  document.getElementById('toolHighlighter')?.addEventListener('click', (e) => setTool('highlighter', e.currentTarget));
  document.getElementById('toolEraser')?.addEventListener('click', (e) => setTool('eraser', e.currentTarget));

  // Color Pickers
  document.querySelectorAll('.color-picker-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.color-picker-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      currentColor = e.currentTarget.getAttribute('data-color');
      if (currentTool === 'eraser') setTool('pen', document.getElementById('toolPen'));
    });
  });

  // Pen Width Slider
  const slider = document.getElementById('penWidthSlider');
  const widthDisplay = document.getElementById('widthValueDisplay');
  if (slider) {
    slider.addEventListener('input', (e) => {
      currentLineWidth = e.target.value;
      if (widthDisplay) widthDisplay.textContent = `${currentLineWidth}px`;
    });
  }

  // Clear Canvas
  document.getElementById('clearCanvas')?.addEventListener('click', clearCanvas);

  // Background Templates
  document.getElementById('bgBlank')?.addEventListener('click', () => setBackground('blank'));
  document.getElementById('bgGrid')?.addEventListener('click', () => setBackground('grid'));

  // Draw initial demo content
  drawDemoPresetContent();
}

function resizeCanvas() {
  const container = canvas.parentElement;
  if (!container) return;

  // Save drawing before resize
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  const tempCtx = tempCanvas.getContext('2d');
  tempCtx.drawImage(canvas, 0, 0);

  canvas.width = container.clientWidth;
  canvas.height = Math.min(500, Math.max(380, window.innerHeight * 0.45));

  // Fill background
  const isLightMode = document.body.classList.contains('theme-light');
  ctx.fillStyle = isLightMode ? '#f4f4f5' : '#18181b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Restore drawing
  ctx.drawImage(tempCanvas, 0, 0);
}

function setBackground(type) {
  const isLightMode = document.body.classList.contains('theme-light');
  const bgColor = isLightMode ? '#f4f4f5' : '#18181b';
  
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (type === 'grid') {
    ctx.strokeStyle = isLightMode ? '#e4e4e7' : '#27272a';
    ctx.lineWidth = 1;

    const gridSize = 40;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  triggerHotKey('배경 템플릿 변경', `${type === 'grid' ? '모눈종이' : '단색'} 템플릿으로 변경되었습니다.`);
}

function drawDemoPresetContent() {
  const isLight = document.body.classList.contains('theme-light');
  ctx.fillStyle = isLight ? '#f4f4f5' : '#18181b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Title Text
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.fillStyle = isLight ? '#09090b' : '#ffffff';
  ctx.fillText('HYUNDAI IT Smart Board Alpha 3.0', 40, 60);

  ctx.font = '16px "Noto Sans KR", sans-serif';
  ctx.fillStyle = isLight ? '#52525b' : '#a1a1aa';
  ctx.fillText('마우스 또는 손가락으로 자유롭게 판서를 시작해보세요!', 40, 95);

  // Draw Sample Diagram
  ctx.strokeStyle = isLight ? '#000000' : '#ffffff';
  ctx.lineWidth = 3;
  
  // Box 1: Meeting
  ctx.strokeRect(40, 140, 180, 80);
  ctx.font = 'bold 16px "Noto Sans KR"';
  ctx.fillStyle = isLight ? '#000' : '#fff';
  ctx.fillText('4K UHD 화면', 65, 185);

  // Arrow
  ctx.beginPath();
  ctx.moveTo(230, 180);
  ctx.lineTo(310, 180);
  ctx.lineTo(300, 170);
  ctx.moveTo(310, 180);
  ctx.lineTo(300, 190);
  ctx.stroke();

  // Box 2: HotKey
  ctx.strokeRect(320, 140, 180, 80);
  ctx.fillText('전면 핫키 터치', 345, 185);

  // Arrow
  ctx.beginPath();
  ctx.moveTo(510, 180);
  ctx.lineTo(590, 180);
  ctx.lineTo(580, 170);
  ctx.moveTo(590, 180);
  ctx.lineTo(580, 190);
  ctx.stroke();

  // Box 3: PDF Share
  ctx.strokeRect(600, 140, 200, 80);
  ctx.fillText('미팅메이트 PDF 공유', 615, 185);

  // Highlight stroke
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.4)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(600, 240);
  ctx.lineTo(800, 240);
  ctx.stroke();
}

function startDrawing(e) {
  isDrawing = true;
  ctx.beginPath();
  const rect = canvas.getBoundingClientRect();
  ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
}

function draw(e) {
  if (!isDrawing) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  ctx.lineTo(x, y);

  if (currentTool === 'eraser') {
    const isLight = document.body.classList.contains('theme-light');
    ctx.strokeStyle = isLight ? '#f4f4f5' : '#18181b';
    ctx.lineWidth = 24;
  } else if (currentTool === 'highlighter') {
    ctx.strokeStyle = hexToRgba(currentColor, 0.35);
    ctx.lineWidth = 18;
  } else {
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = currentLineWidth;
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function stopDrawing() {
  if (isDrawing) {
    ctx.closePath();
    isDrawing = false;
  }
}

function handleTouchStart(e) {
  e.preventDefault();
  if (e.touches.length === 1) {
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
  }
}

function handleTouchMove(e) {
  e.preventDefault();
  if (e.touches.length === 1) {
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
  }
}

function setTool(tool, element) {
  currentTool = tool;
  document.querySelectorAll('.tool-btn').forEach(btn => {
    if (btn.id === 'toolPen' || btn.id === 'toolHighlighter' || btn.id === 'toolEraser') {
      btn.classList.remove('active');
    }
  });
  element?.classList.add('active');
}

function clearCanvas() {
  const isLight = document.body.classList.contains('theme-light');
  ctx.fillStyle = isLight ? '#f4f4f5' : '#18181b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  triggerHotKey('전체 지우기', '화면의 모든 필기가 초기화되었습니다.');
}

function hexToRgba(hex, alpha) {
  let c;
  if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
    c = hex.substring(1).split('');
    if (c.length === 3) {
      c = [c[0], c[0], c[1], c[1], c[2], c[2]];
    }
    c = '0x' + c.join('');
    return `rgba(${(c >> 16) & 255}, ${(c >> 8) & 255}, ${c & 255}, ${alpha})`;
  }
  return hex;
}

// HOTKEY TOAST SIMULATION
window.triggerHotKey = function(title, description) {
  const toast = document.getElementById('hotkeyToast');
  const toastText = document.getElementById('hotkeyToastText');
  if (!toast || !toastText) return;

  toastText.textContent = `${title}: ${description}`;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
};

/* --------------------------------------------------------------------------
   2. WHITE / BLACK THEME TOGGLE
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const themeBtn = document.getElementById('themeToggle');
  if (!themeBtn) return;

  themeBtn.addEventListener('click', () => {
    const isDark = document.body.classList.contains('theme-dark');
    if (isDark) {
      document.body.classList.remove('theme-dark');
      document.body.classList.add('theme-light');
      themeBtn.querySelector('i').className = 'fa-solid fa-sun';
      themeBtn.querySelector('.theme-label').textContent = 'LIGHT';
    } else {
      document.body.classList.remove('theme-light');
      document.body.classList.add('theme-dark');
      themeBtn.querySelector('i').className = 'fa-solid fa-moon';
      themeBtn.querySelector('.theme-label').textContent = 'DARK';
    }

    // Refresh Canvas background colors on theme change
    if (canvas && ctx) {
      resizeCanvas();
    }
  });
}

/* --------------------------------------------------------------------------
   3. NAVIGATION & MOBILE MENU
   -------------------------------------------------------------------------- */
function initNavigation() {
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  mobileToggle?.addEventListener('click', () => {
    navMenu?.classList.toggle('mobile-open');
  });

  // Close mobile menu on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu?.classList.remove('mobile-open');
    });
  });

  // Active section highlighting on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100;
      const sectionId = current.getAttribute('id');
      const link = document.querySelector(`.nav-menu a[href*=${sectionId}]`);

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        link?.classList.add('active');
      } else {
        link?.classList.remove('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   4. PRODUCT SHOWCASE TABS
   -------------------------------------------------------------------------- */
function initProductTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');

      document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

      tab.classList.add('active');
      document.getElementById(target)?.classList.add('active');
    });
  });
}

/* --------------------------------------------------------------------------
   5. SMART SPACE SPEC CONFIGURATOR
   -------------------------------------------------------------------------- */
function initConfigurator() {
  const tileOptions = document.querySelectorAll('.tile-option');
  const capacitySelect = document.getElementById('capacitySelect');

  tileOptions.forEach(tile => {
    tile.addEventListener('click', () => {
      tileOptions.forEach(t => t.classList.remove('active'));
      tile.classList.add('active');
      const radio = tile.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
      updateRecommendation();
    });
  });

  capacitySelect?.addEventListener('change', updateRecommendation);
}

function updateRecommendation() {
  const selectedSpace = document.querySelector('input[name="spaceType"]:checked')?.value || 'corporate';
  const selectedCapacity = document.getElementById('capacitySelect')?.value || 'medium';

  const recTitle = document.getElementById('recTitle');
  const recDesc = document.getElementById('recDesc');
  const recSpec1 = document.getElementById('recSpec1');
  const recSpec2 = document.getElementById('recSpec2');
  const recSpec3 = document.getElementById('recSpec3');

  if (selectedSpace === 'outdoor') {
    recTitle.textContent = '올웨더 아웃도어 사이니지 (Outdoor Signage)';
    recDesc.textContent = '직사광선과 우천 환경에서도 최고 5,000 Nits 초고휘도와 IP65 완벽 방수·방진으로 또렷하게 작동하는 옥외 전용 디스플레이입니다.';
    recSpec1.innerHTML = '<i class="fa-solid fa-sun"></i> 밝기: 2,000 ~ 5,000 Nits 초고휘도';
    recSpec2.innerHTML = '<i class="fa-solid fa-shield-halved"></i> 등급: IP65 방수·방진 & Anti-Vandal 강화유리';
    recSpec3.innerHTML = '<i class="fa-solid fa-temperature-arrow-down"></i> 냉각: 특허 지능형 온도 제어 시스템';
    return;
  }

  if (selectedSpace === 'lobby') {
    recTitle.textContent = '초슬림 베젤 비디오월 (Video Wall Array)';
    recDesc.textContent = '기업 로비 및 관제 센터에서 압도적인 대화면 비주얼을 선보이는 멀티 패널 비디오월 솔루션입니다.';
    recSpec1.innerHTML = '<i class="fa-solid fa-border-all"></i> 베젤: Ultra-Narrow 패널 간격';
    recSpec2.innerHTML = '<i class="fa-solid fa-clock"></i> 운용: 24시간 365일 상시 연속 운용';
    recSpec3.innerHTML = '<i class="fa-solid fa-sliders"></i> 보정: 통합 자동 색감 calibration 지원';
    return;
  }

  // Smart Board recommendations based on capacity
  switch (selectedCapacity) {
    case 'small':
      recTitle.textContent = '스마트보드 알파 3.0 - 65인치';
      recDesc.textContent = '1~8인 소형 회의실 및 소그룹 학습공간에 최적화된 콤팩트 4K 스마트보드입니다.';
      recSpec1.innerHTML = '<i class="fa-solid fa-expand"></i> 화면 규격: 65인치 4K UHD';
      recSpec2.innerHTML = '<i class="fa-solid fa-video"></i> 내장 화상회의: 4K CAM & 8-MIC';
      recSpec3.innerHTML = '<i class="fa-solid fa-file-signature"></i> 전용 프로그램: 미팅메이트 내장';
      break;

    case 'medium':
      recTitle.textContent = '스마트보드 알파 3.0 - 75인치 (베스트셀러)';
      recDesc.textContent = '9~20인 중형 회의실에 가장 인기가 높은 표준 모델로 시인성이 뛰어납니다.';
      recSpec1.innerHTML = '<i class="fa-solid fa-expand"></i> 화면 규격: 75인치 4K UHD';
      recSpec2.innerHTML = '<i class="fa-solid fa-video"></i> 내장 화상회의: 4K CAM & 8-MIC';
      recSpec3.innerHTML = '<i class="fa-solid fa-file-signature"></i> 전용 프로그램: 미팅메이트 내장';
      break;

    case 'large':
      recTitle.textContent = '스마트보드 알파 3.0 - 86인치';
      recDesc.textContent = '20인 이상의 대회의실 및 대학 강의실에서 뒷자리까지 또렷한 대화면을 선사합니다.';
      recSpec1.innerHTML = '<i class="fa-solid fa-expand"></i> 화면 규격: 86인치 4K UHD';
      recSpec2.innerHTML = '<i class="fa-solid fa-video"></i> 내장 화상회의: 4K CAM & 8-MIC';
      recSpec3.innerHTML = '<i class="fa-solid fa-file-signature"></i> 전용 프로그램: 미팅메이트 내장';
      break;

    case 'xlarge':
      recTitle.textContent = '스마트보드 알파 3.0 - 98인치 (주문제작) / 비디오월';
      recDesc.textContent = '50인 이상 대강당 및 대형 콘퍼런스 룸을 위한 초대형 화이트보드 솔루션입니다.';
      recSpec1.innerHTML = '<i class="fa-solid fa-expand"></i> 화면 규격: 98인치 초대형 커스텀';
      recSpec2.innerHTML = '<i class="fa-solid fa-video"></i> 내장 화상회의: 4K CAM & 8-MIC';
      recSpec3.innerHTML = '<i class="fa-solid fa-file-signature"></i> 전용 프로그램: 미팅메이트 내장';
      break;
  }
}

window.requestConfiguredQuote = function() {
  const title = document.getElementById('recTitle')?.textContent || '추천 모델';
  openContactModal(`[맞춤추천] ${title} 견적/시연 신청`);
};

/* --------------------------------------------------------------------------
   6. REFERENCE FILTERS
   -------------------------------------------------------------------------- */
function initReferenceFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.reference-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      cards.forEach(card => {
        if (filter === 'all' || card.getAttribute('data-category') === filter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   7. FAQ ACCORDION
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach(item => {
    const question = item.querySelector('.faq-question');
    question?.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      items.forEach(i => i.classList.remove('active'));
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   8. CONTACT MODAL & FORM SUBMISSION
   -------------------------------------------------------------------------- */
window.openContactModal = function(titleContext) {
  const modal = document.getElementById('contactModal');
  const modalTitle = document.getElementById('modalTitle');
  if (modalTitle && titleContext) {
    modalTitle.textContent = titleContext;
  }
  modal?.classList.add('active');
};

window.closeContactModal = function() {
  document.getElementById('contactModal')?.classList.remove('active');
};

window.handleContactSubmit = function(e) {
  e.preventDefault();
  alert('현대아이티 제품 견적/도입 문의가 접수되었습니다.\n담당 직원이 확인 후 24시간 이내 연락 드리겠습니다.');
  closeContactModal();
  e.target.reset();
};
