const controls = document.querySelector('.work-controls');
const formatButtons = [...controls.querySelectorAll('button[data-format]')];
const categorySelect = document.querySelector('#work-category');
const groups = [...document.querySelectorAll('.work-group')];
const filterStatus = document.querySelector('#filter-status');
const emptyResults = document.querySelector('.empty-results');
const dialog = document.querySelector('#player');
const playerFrame = document.querySelector('#player-frame');
const playerLink = document.querySelector('#player-link');
let opener;
let format = 'all';

controls.hidden = false;
filterStatus.hidden = false;

function updateResults() {
  const category = categorySelect.value;
  let visibleTotal = 0;
  groups.forEach(group => {
    const matchesFormat = format === 'all' || format === group.dataset.format;
    let count = 0;
    group.querySelectorAll('[data-cat]').forEach(card => {
      const visible = matchesFormat && (category === 'all' || card.dataset.cat === category);
      card.hidden = !visible;
      count += Number(visible);
    });
    group.hidden = count === 0;
    group.querySelector('[data-total]').textContent = count;
    visibleTotal += count;
  });
  filterStatus.textContent = format === 'all' && category === 'all'
    ? '전체 영상 20편'
    : `조건에 맞는 영상 ${visibleTotal}편`;
  emptyResults.hidden = visibleTotal > 0;
}

function selectFormat(button) {
  format = button.dataset.format;
  formatButtons.forEach(option => option.setAttribute('aria-pressed', option === button));
  updateResults();
}

formatButtons.forEach(button => {
  button.addEventListener('click', () => selectFormat(button));
});
categorySelect.addEventListener('change', updateResults);
emptyResults.querySelector('button').addEventListener('click', () => {
  categorySelect.value = 'all';
  selectFormat(formatButtons[0]);
  formatButtons[0].focus();
});

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('[data-reel]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const reel = reels[Number(link.dataset.reel)];
      if (!reel) return;
      event.preventDefault();
      opener = link;

      document.querySelector('#player-title').textContent = reel.title;
      document.querySelector('#player-meta').textContent = reel.meta;
      document.querySelector('#player-description').textContent = reel.desc;
      playerLink.href = link.href;

      const frame = document.createElement('iframe');
      frame.title = `${reel.title} 영상 플레이어`;
      frame.allow = 'autoplay; fullscreen';
      frame.allowFullscreen = true;
      frame.src = `https://drive.google.com/file/d/${reel.id}/preview?autoplay=1`;
      dialog.classList.toggle('portrait', Number(link.dataset.reel) < 16);
      playerFrame.replaceChildren(frame);
      dialog.showModal();
    });
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    playerFrame.replaceChildren();
    opener?.focus({ preventScroll: true });
  });
}

const picks = [
  [11, 'SHORT FORM', '실비에라 · 건기식 광고'],
  [1, 'SHORT FORM · 0:22', '일상 스토리 주름앰플'],
  [16, 'LONG FORM · 1:17', '개인회생·워크아웃 정보 비교']
];
const strip = document.querySelector('.strip');
const screenLink = document.querySelector('.screen');
const scenes = document.querySelectorAll('.scene');
strip.hidden = false;
const picksButtons = [...strip.querySelectorAll('button')];
picksButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    const [id, type, title] = picks[index];
    picksButtons.forEach((item, i) => {
      item.setAttribute('aria-pressed', i === index);
      scenes[i].classList.toggle('active', i === index);
    });
    screenLink.dataset.reel = id;
    screenLink.href = document.querySelector('#work-' + (id + 1) + ' a').href;
    screenLink.querySelector('small').textContent = '0' + (index + 1) + ' / 03　 ' + type;
    screenLink.querySelector('strong').textContent = title;
  });
});
