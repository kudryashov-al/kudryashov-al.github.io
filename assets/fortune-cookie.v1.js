(() => {
  'use strict';
  // The last festive day is January 7, in Moscow time.
  const startsAt = Date.parse('2026-12-22T00:00:00+03:00');
  const endsAt = Date.parse('2027-01-08T00:00:00+03:00');
  const now = Date.now();
  if (now < startsAt || now >= endsAt) return;
  if (!window.HTMLDialogElement || document.getElementById('ak-fortune-trigger')) return;
  const hiddenKey = 'ak-fortune-hidden-day-2027';
  const moscowDay = () => new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
  try { if (window.localStorage.getItem(hiddenKey) === moscowDay()) return; } catch (_) { /* Storage may be disabled. */ }
  const copy = {
    ru: ['Печенье с предсказанием','Закрыть',
      'Сегодня кто-то улыбнется, прочитав ваше сообщение.',
      'Дело, которое вы долго откладывали, окажется проще, чем казалось.',
      'На неделе найдется вечер, когда никуда не нужно спешить.',
      'В нужную минуту вспомнится то, что вы когда-то выучили.',
      'Скоро появится повод позвонить человеку, по которому вы соскучились.',
      'В завтрашних планах найдется место для маленькой радости.'],
    en: ['Fortune cookie','Close',
      'Someone will smile when they read your message today.',
      'Something you have been putting off will turn out to be easier than you thought.',
      'This week you will have an evening with nowhere to rush.',
      'Something you once learned will come back to you just when you need it.',
      'Soon you will have a reason to call someone you have been missing.',
      'There will be room for a small joy in tomorrow’s plans.'],
    zh: ['幸运饼干','关闭',
      '今天有人看到你的消息时，会忍不住微笑。',
      '拖了很久的一件事，做起来比想象中轻松。',
      '这周会有一个不用赶时间的晚上。',
      '有个学过的知识点，会在需要的时候想起来。',
      '不久你会有个理由，给想念的人打个电话。',
      '明天的安排里，会留出一点让自己开心的时间。'],
    vi: ['Bánh quy may mắn','Đóng',
      'Hôm nay sẽ có người mỉm cười khi đọc tin nhắn của bạn.',
      'Việc bạn trì hoãn bấy lâu sẽ dễ hơn bạn tưởng.',
      'Tuần này sẽ có một buổi tối bạn chẳng phải vội đi đâu.',
      'Điều bạn từng học sẽ hiện về đúng lúc cần đến.',
      'Sắp tới bạn sẽ có dịp gọi cho một người mà mình đang nhớ.',
      'Kế hoạch ngày mai vẫn còn chỗ cho một niềm vui nhỏ.']
  };
  const season = {
    ru: ['Открой предсказание', 'на 2027 год!'],
    en: ['Open your fortune', 'for 2027!'],
    zh: ['打开你的新年寄语', '迎接2027年！'],
    vi: ['Mở lời chúc', 'cho năm 2027!']
  };
  const lang = document.documentElement.lang.toLowerCase().split('-')[0];
  const [label, dismiss, ...notes] = copy[lang] || copy.ru;
  const [badge, action] = season[lang] || season.ru;
  const hideLabels = {ru:'Скрыть печенье до завтра',en:'Hide the fortune cookie until tomorrow',zh:'隐藏幸运饼干，明天再显示',vi:'Ẩn bánh quy may mắn đến ngày mai'};
  const hideLabel = hideLabels[lang] || hideLabels.ru;
  const make = (tag, id, value) => {
    const el = document.createElement(tag);
    el.id = id;
    if (value) el.textContent = value;
    return el;
  };
  const trigger = make('button', 'ak-fortune-trigger');
  trigger.type = 'button';
  trigger.setAttribute('aria-label', badge + ' ' + action);
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'ak-fortune-dialog');
  trigger.innerHTML = '<svg viewBox="0 0 180 158" aria-hidden="true" focusable="false"><defs><linearGradient id="ak-cookie-gold" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#ffe09b"/><stop offset=".55" stop-color="#ffc456"/><stop offset="1" stop-color="#f4a333"/></linearGradient></defs><g stroke="#a34920" stroke-linejoin="round" stroke-linecap="round"><path d="M82 119l28 8-4 20-27-9z" fill="#fff8e5" stroke-width="3"/><path d="M30 100C9 76 15 43 40 25 66 5 108 9 137 32 154 45 166 63 165 78 165 88 157 92 147 88l-42-15c-8-2-15 5-10 13l28 40C95 140 54 128 30 100z" fill="#d97526" stroke-width="4"/><path d="M30 91C10 66 19 37 42 21 70 2 112 9 138 31 153 44 165 62 165 73 164 81 157 83 148 80l-45-16c-11-4-20 6-14 17l28 38C87 132 53 117 30 91z" fill="url(#ak-cookie-gold)" stroke-width="4"/><path d="M97 67c-13-6-24 5-17 19l24 35" fill="none" stroke="#b96224" stroke-width="5"/><path d="M36 50c-8 15-4 31 9 44m-2-58c11-10 26-15 44-14m43 20c11 9 19 20 23 31" fill="none" stroke="#fff2c8" stroke-width="5"/><path d="M50 102c8 6 18 11 28 13" fill="none" stroke="#c36c29" stroke-width="3"/><path d="M96 131l8 2" fill="none" stroke="#d7b78b" stroke-width="2"/></g></svg>';
  const lettering = make('span', 'ak-fortune-lettering');
  const snow = make('span', 'ak-fortune-snow', '❄');
  snow.setAttribute('aria-hidden', 'true');
  lettering.append(make('span', 'ak-fortune-badge', badge), make('span', 'ak-fortune-action', action));
  trigger.prepend(lettering);
  trigger.append(snow, make('span', 'ak-fortune-star', '✦'), make('span', 'ak-fortune-star-small', '✧'));
  trigger.querySelectorAll('#ak-fortune-star, #ak-fortune-star-small').forEach(el => el.setAttribute('aria-hidden', 'true'));
  const dialog = make('dialog', 'ak-fortune-dialog');
  dialog.setAttribute('aria-labelledby', 'ak-fortune-title');
  dialog.setAttribute('aria-describedby', 'ak-fortune-message');
  const title = make('h2', 'ak-fortune-title', label);
  const message = make('p', 'ak-fortune-message');
  // A locally styled paper note; the wishes, dates and dismissal logic are unchanged.
  const paper = make('div', 'ak-fortune-paper');
  const decoration = make('div', 'ak-fortune-paper-decoration');
  decoration.setAttribute('aria-hidden', 'true');
  decoration.append(make('span', 'ak-fortune-paper-star-a', '✧'),
    make('span', 'ak-fortune-paper-star-b', '✦'),
    make('span', 'ak-fortune-paper-star-c', '✧'),
    make('span', 'ak-fortune-paper-star-d', '✦'));
  const rule = make('div', 'ak-fortune-paper-rule');
  rule.setAttribute('aria-hidden', 'true');
  rule.append(make('span', 'ak-fortune-year', '2027'), make('span', 'ak-fortune-rule-star', '✧'));
  const footer = make('div', 'ak-fortune-paper-footer', '✧  ✦  ✧');
  footer.setAttribute('aria-hidden', 'true');
  const close = make('button', 'ak-fortune-close');
  close.type = 'button';
  close.autofocus = true;
  close.setAttribute('aria-label', dismiss);
  close.title = dismiss;
  const closeSymbol = make('span', 'ak-fortune-close-symbol', '×');
  closeSymbol.setAttribute('aria-hidden', 'true');
  close.append(closeSymbol);
  paper.append(decoration, close, title, rule, message, footer);
  dialog.append(paper);
  const widget = make('div', 'ak-fortune-widget');
  const hide = make('button', 'ak-fortune-hide');
  hide.type = 'button';
  hide.setAttribute('aria-label', hideLabel);
  hide.title = hideLabel;
  const cross = make('span', 'ak-fortune-cross', '×');
  cross.setAttribute('aria-hidden', 'true');
  hide.append(cross);
  widget.append(trigger, hide);
  document.body.append(widget, dialog);
  let previous = -1;
  let timer;
  const removeWidget = () => {
    if (dialog.open) dialog.close();
    widget.remove();
    dialog.remove();
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange', expire);
    window.removeEventListener('storage', syncHidden);
  };
  const expire = () => {
    if (Date.now() < endsAt) return false;
    removeWidget();
    return true;
  };
  const syncHidden = event => {
    if (event.key === hiddenKey && event.newValue === moscowDay()) removeWidget();
  };
  timer = window.setTimeout(expire, endsAt - now);
  document.addEventListener('visibilitychange', expire);
  window.addEventListener('storage', syncHidden);
  hide.addEventListener('click', () => {
    try { window.localStorage.setItem(hiddenKey, moscowDay()); } catch (_) { /* Hide this page even without storage. */ }
    removeWidget();
  });
  trigger.addEventListener('click', () => {
    if (expire()) return;
    const offset = 1 + Math.floor(Math.random() * (notes.length - 1));
    previous = previous < 0 ? Math.floor(Math.random() * notes.length) : (previous + offset) % notes.length;
    message.textContent = notes[previous];
    dialog.showModal();
    close.focus();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => trigger.focus());
})();
