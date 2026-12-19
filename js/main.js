/* 山里・擂茶｜純前端互動與外部連結集中管理 */
(() => {
  'use strict';

  // 公開文化／景點參考網址；正式購買、預約與社群連結仍待委託方提供。
  const EXTERNAL_LINKS = {
    map: 'https://www.google.com/maps/search/?api=1&query=%E5%8B%9D%E8%88%88%E8%BB%8A%E7%AB%99',
    hakkaMemory: 'https://cmsdb.culture.tw/object/9172D91C-5566-4035-946E-98468744CB67',
    hakkaHeritage: 'https://cloud.hakka.gov.tw/Details?p=86729&pid=290188',
    railbike: 'https://www.oml-railbike.com/pages/sightsee/store%20info.php?type=food&id=17',
    booking: '',
    shop: '',
    social: ''
  };

  document.querySelectorAll('[data-link]').forEach((anchor) => {
    const url = EXTERNAL_LINKS[anchor.dataset.link];
    if (url) {
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.removeAttribute('aria-disabled');
    } else {
      anchor.removeAttribute('href');
      anchor.setAttribute('aria-disabled', 'true');
      anchor.setAttribute('title', '正式連結待委託方提供');
    }
  });

  const menuToggle = document.querySelector('.menu-toggle');
  const siteNav = document.querySelector('#site-nav');
  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('open', !expanded);
      menuToggle.setAttribute('aria-label', expanded ? '開啟導覽選單' : '關閉導覽選單');
    });
    siteNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
      siteNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', '開啟導覽選單');
    }));
  }

  const flavorContent = {
    sweet: {
      en: 'SOFT & NUTTY', title: '甜｜像午後陽光一樣溫柔',
      desc: '以茶葉、花生、芝麻與穀物的自然香氣為主角，入口圓潤，尾韻帶著堅果香。第一次喝擂茶，從這一味開始很剛好。',
      tags: ['堅果香', '溫潤順口', '午後點心'], photo: 'sweet-photo', alt: '甜香擂茶與穀物的意象'
    },
    savory: {
      en: 'SAVORY & HEARTY', title: '鹹｜像一碗暖暖的家常',
      desc: '鹹香風味更有飽足感，適合搭配米食或鹹點。想像把擂茶當成一份暖胃的小餐，鹹香、穀香交疊，吃得舒服又滿足。',
      tags: ['鹹香有層次', '搭配米食', '暖胃系'], photo: 'savory-photo', alt: '鹹香餐食與蔬菜的意象'
    },
    spicy: {
      en: 'SPICY & BRIGHT', title: '辣｜替味蕾打開一扇窗',
      desc: '多一點辛香，讓熟悉的茶穀香有了俐落尾韻。適合喜歡重口味、想試試不同層次的人；辣度與實際配方以店家供應為準。',
      tags: ['辛香提味', '尾韻俐落', '喜歡刺激'], photo: 'spicy-photo', alt: '辛香料理與辣椒的意象'
    }
  };
  const flavorTabs = [...document.querySelectorAll('.flavor-tab')];
  const flavorPanel = document.querySelector('#flavor-panel');
  const flavorEn = document.querySelector('#flavor-en');
  const flavorTitle = document.querySelector('#flavor-title');
  const flavorDesc = document.querySelector('#flavor-desc');
  const flavorPhoto = document.querySelector('#flavor-photo');
  const flavorTags = document.querySelector('#flavor-tags');

  function selectFlavor(key) {
    const item = flavorContent[key];
    if (!item) return;
    flavorTabs.forEach((tab) => {
      const selected = tab.dataset.flavor === key;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    if (flavorPanel) flavorPanel.setAttribute('aria-labelledby', `tab-${key}`);
    if (flavorEn) flavorEn.textContent = item.en;
    if (flavorTitle) flavorTitle.textContent = item.title;
    if (flavorDesc) flavorDesc.textContent = item.desc;
    if (flavorPhoto) {
      flavorPhoto.className = `flavor-photo ${item.photo}`;
      flavorPhoto.setAttribute('aria-label', item.alt);
    }
    if (flavorTags) {
      flavorTags.replaceChildren(...item.tags.map((tag) => {
        const span = document.createElement('span');
        span.textContent = tag;
        return span;
      }));
    }
  }

  flavorTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectFlavor(tab.dataset.flavor));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || !flavorTabs.length) return;
      event.preventDefault();
      const index = flavorTabs.indexOf(tab);
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % flavorTabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + flavorTabs.length) % flavorTabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = flavorTabs.length - 1;
      flavorTabs[next].focus();
      selectFlavor(flavorTabs[next].dataset.flavor);
    });
  });
  if (flavorTabs.length) selectFlavor('sweet');

  const bookingForm = document.querySelector('#booking-form');
  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    const data = new FormData(bookingForm);
    const adults = Number(data.get('adults'));
    const children = Number(data.get('children') || 0);
    const total = adults * 350 + children * 250;
    const summary = [
      '預約體驗摘要（尚未送出／尚未成立）',
      `聯絡人：${data.get('name')}`,
      `日期／時段：${data.get('date')}／${data.get('time')}`,
      `人數：成人 ${adults} 位、兒童 ${children} 位（共 ${adults + children} 位）`,
      `提案費用估算：NT$ ${total.toLocaleString('zh-TW')}`,
      `聯絡電話：${data.get('phone')}`,
      `備註：${data.get('note') || '無'}`,
      '請透過店家正式窗口確認名額、價格與預約成立狀態。'
    ].join('\n');
    showSummary(document.querySelector('#booking-result'), summary);
  });

  const bulkDialog = document.querySelector('#bulk-dialog');
  const bulkOpen = document.querySelector('#bulk-open');
  const bulkClose = document.querySelector('#bulk-close');
  if (bulkDialog && typeof bulkDialog.showModal === 'function') {
    bulkOpen?.addEventListener('click', () => bulkDialog.showModal());
    bulkClose?.addEventListener('click', () => bulkDialog.close());
    bulkDialog.addEventListener('click', (event) => {
      if (event.target === bulkDialog) bulkDialog.close();
    });
    // 原生 dialog 的 close 事件同時涵蓋關閉按鈕、ESC 與背景點擊。
    bulkDialog.addEventListener('close', () => {
      if (!bulkOpen?.isConnected) return;
      try {
        bulkOpen.focus({ preventScroll: true });
      } catch {
        bulkOpen.focus();
      }
    });
  } else if (bulkOpen) {
    bulkOpen.setAttribute('aria-disabled', 'true');
    bulkOpen.title = '目前瀏覽器不支援對話框功能';
  }

  const bulkForm = document.querySelector('#bulk-form');
  bulkForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!bulkForm.reportValidity()) return;
    const data = new FormData(bulkForm);
    const summary = [
      '大宗訂購洽詢摘要（尚未送出）',
      `公司／聯絡人：${data.get('company')}`,
      `預估數量：${data.get('quantity')}`,
      `希望到貨日：${data.get('delivery') || '未指定'}`,
      `Email：${data.get('email')}`,
      `需求說明：${data.get('details') || '無'}`,
      '請將摘要複製後，透過正式聯絡窗口洽詢。'
    ].join('\n');
    showSummary(document.querySelector('#bulk-result'), summary);
  });

  function showSummary(target, message) {
    if (!target) return;
    target.textContent = message;
    target.hidden = false;
    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'text-link';
    copyButton.textContent = '複製摘要';
    copyButton.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(message);
        copyButton.textContent = '已複製';
      } catch {
        copyButton.textContent = '請手動選取摘要';
      }
    });
    target.append(document.createElement('br'), copyButton);
  }

  const dateInput = document.querySelector('#booking-form input[name="date"]');
  if (dateInput) {
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = localToday;
  }

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
