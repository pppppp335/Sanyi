const EXTERNAL_LINKS = {
  map: 'https://www.google.com/maps/search/?api=1&query=%E5%8B%9D%E8%88%88%E8%BB%8A%E7%AB%99',
  shiliufen: 'https://16hakka.bss.design/',
  yuetai: 'https://centraltw.funcard.com.tw/product/info/EjQ1',
  hakkaMemory: 'https://cmsdb.culture.tw/object/9172D91C-5566-4035-946E-98468744CB67',
  hakkaHeritage: 'https://cloud.hakka.gov.tw/Details?p=86729&pid=290188',
  railbike: 'https://www.oml-railbike.com/pages/sightsee/store%20info.php?type=food&id=17',
  booking: '',
  shop: ''
};

document.querySelectorAll('[data-external]').forEach((link) => {
  const url = EXTERNAL_LINKS[link.dataset.external];
  if (url) {
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  } else {
    link.removeAttribute('href');
    link.setAttribute('aria-disabled', 'true');
    link.addEventListener('click', (event) => event.preventDefault());
  }
});

const flavorTrack = document.getElementById('flavor-track');
if (flavorTrack) {
  const flavorSlides = Array.from(flavorTrack.querySelectorAll('.flavor-slide'));
  const dots = document.getElementById('flavor-dots');
  const previous = document.querySelector('.carousel-prev');
  const next = document.querySelector('.carousel-next');
  let activeSlide = 0;

  const goToSlide = (index) => {
    activeSlide = (index + flavorSlides.length) % flavorSlides.length;
    flavorTrack.scrollTo({left: activeSlide * flavorTrack.clientWidth, behavior: 'smooth'});
    Array.from(dots.children).forEach((dot, dotIndex) => {
      dot.setAttribute('aria-current', String(dotIndex === activeSlide));
    });
  };

  flavorSlides.forEach((slide, index) => {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot';
    dot.type = 'button';
    dot.setAttribute('aria-label', `顯示第 ${index + 1} 種風味`);
    dot.setAttribute('aria-current', String(index === 0));
    dot.addEventListener('click', () => goToSlide(index));
    dots.append(dot);
  });

  previous.addEventListener('click', () => goToSlide(activeSlide - 1));
  next.addEventListener('click', () => goToSlide(activeSlide + 1));
  flavorTrack.addEventListener('scroll', () => {
    window.requestAnimationFrame(() => {
      const width = flavorTrack.clientWidth || 1;
      const index = Math.max(0, Math.min(flavorSlides.length - 1, Math.round(flavorTrack.scrollLeft / width)));
      if (index === activeSlide) return;
      activeSlide = index;
      Array.from(dots.children).forEach((dot, dotIndex) => {
        dot.setAttribute('aria-current', String(dotIndex === activeSlide));
      });
    });
  }, {passive: true});
}

const form = document.getElementById('booking-form');
if (form) {
  const result = document.getElementById('form-result');
  const copyButton = document.getElementById('copy-summary');
  const bookingSubmit = document.getElementById('booking-submit');
  const dialog = document.getElementById('booking-dialog');
  const bookingDate = form.elements.date;
  const today = new Date();
  bookingDate.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  let reservationText = '';

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const date = String(data.get('date') || '').trim();
    const guests = String(data.get('guests') || '').trim();
    const time = String(data.get('time') || '').trim();
    const missing = [];
    if (!name) missing.push('稱呼');
    if (!date || date < bookingDate.min) missing.push('今天或之後的體驗日期');
    if (!guests) missing.push('參加人數');
    if (!time) missing.push('想選的時段');
    if (missing.length) {
      result.textContent = `請填寫有效的${missing.join('、')}。`;
      copyButton.disabled = true;
      reservationText = '';
      return;
    }

    const note = String(data.get('note') || '').trim();
    reservationText = [
      '山里・擂茶｜預約資訊',
      `稱呼：${name}`,
      `日期：${date}`,
      `人數：${guests}`,
      `時段：${time}`,
      `備註：${note || '無'}`
    ].join('\n');
    result.textContent = reservationText;
    copyButton.disabled = false;
    dialog.showModal();
  });

  dialog.querySelectorAll('[data-dialog-close]').forEach((button) => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('close', () => bookingSubmit.focus());

  copyButton.addEventListener('click', async () => {
    if (!reservationText) {
      result.textContent = '請先填妥預約單並完成訂位。';
      return;
    }
    try {
      await navigator.clipboard.writeText(reservationText);
      result.textContent = `${reservationText}\n\n已複製預約資訊。`;
    } catch (error) {
      result.textContent = `${reservationText}\n\n請選取上方內容手動複製。`;
    }
  });
}
