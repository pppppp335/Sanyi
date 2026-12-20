/* 外部連結集中管理；空值會移除 href 並標記為不可用。 */
const EXTERNAL_LINKS = {
  map: 'https://www.google.com/maps/search/?api=1&query=%E5%8B%9D%E8%88%88%E8%BB%8A%E7%AB%99',
  shiliufen: 'https://16hakka.bss.design/',
  yuetai: 'https://centraltw.funcard.com.tw/product/info/EjQ1',
  hakkaMemory: 'https://cmsdb.culture.tw/object/9172D91C-5566-4035-946E-98468744CB67',
  hakkaHeritage: 'https://cloud.hakka.gov.tw/Details?p=86729&pid=290188',
  railbike: 'https://www.oml-railbike.com/pages/sightsee/store%20info.php?type=food&id=17',
  booking: '',
  shop: '',
  social: ''
};

document.querySelectorAll('[data-external]').forEach((link) => {
  const url = EXTERNAL_LINKS[link.dataset.external];
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  if (url) {
    link.href = url;
    link.removeAttribute('aria-disabled');
  } else {
    link.removeAttribute('href');
    link.setAttribute('aria-disabled', 'true');
    link.title = '正式連結待委託方提供';
    link.addEventListener('click', (event) => event.preventDefault());
  }
});

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const activateTab = (tab, moveFocus = false) => {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
  if (moveFocus) tab.focus();
};

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    else return;
    event.preventDefault();
    activateTab(tabs[nextIndex], true);
  });
});

const form = document.getElementById('booking-form');
const result = document.getElementById('form-result');
const copyButton = document.getElementById('copy-summary');
let summaryText = '';

const bookingDate = form.elements.date;
const today = new Date();
bookingDate.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const date = String(data.get('date') || '').trim();
  const guests = String(data.get('guests') || '').trim();
  const time = String(data.get('time') || '').trim();
  const missing = [];
  if (!name) missing.push('稱呼');
  if (!date) missing.push('體驗日期');
  else if (date < bookingDate.min) missing.push('今天或之後的體驗日期');
  if (!guests) missing.push('參加人數');
  if (!time) missing.push('想選的時段');
  if (missing.length) {
    result.textContent = `請先填妥：${missing.join('、')}。摘要不會送出或建立訂單。`;
    copyButton.disabled = true;
    summaryText = '';
    return;
  }

  const note = String(data.get('note') || '').trim();
  summaryText = [
    '山里・擂茶｜體驗預約摘要（前端模擬，非訂單）',
    `稱呼：${name}`,
    `日期：${date}`,
    `人數：${guests}`,
    `時段：${time}`,
    `備註：${note || '無'}`,
    '此摘要僅在本機產生，尚未預約成功。正式地址、時段與收費待委託方確認。'
  ].join('\n');
  result.textContent = summaryText;
  copyButton.disabled = false;
});

copyButton.addEventListener('click', async () => {
  if (!summaryText) {
    result.textContent = '請先填妥必要欄位並產生摘要。';
    return;
  }
  try {
    await navigator.clipboard.writeText(summaryText);
    result.textContent = `${summaryText}\n\n已複製摘要。`;
  } catch (error) {
    result.textContent = `${summaryText}\n\n瀏覽器未允許自動複製，請選取上方摘要手動複製。`;
  }
});
