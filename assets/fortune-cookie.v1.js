(() => {
  'use strict';
  // The last festive day is January 7, in Moscow time.
  const startsAt = Date.parse('2026-12-22T00:00:00+03:00');
  const endsAt = Date.parse('2027-01-08T00:00:00+03:00');
  const now = Date.now();
  if (now < startsAt || now >= endsAt) return;
  if (!window.HTMLDialogElement || document.getElementById('ak-fortune-trigger')) return;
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
    ru: ['Новогоднее печенье', 'Открыть предсказание'],
    en: ['New Year fortune cookie', 'Open your fortune'],
    zh: ['新年幸运饼干', '打开你的新年寄语'],
    vi: ['Bánh quy may mắn đầu năm', 'Mở lời chúc của bạn']
  };
  const lang = document.documentElement.lang.toLowerCase().split('-')[0];
  const [label, dismiss, ...notes] = copy[lang] || copy.ru;
  const [badge, action] = season[lang] || season.ru;
  const make = (tag, id, value) => {
    const el = document.createElement(tag);
    el.id = id;
    if (value) el.textContent = value;
    return el;
  };
  const trigger = make('button', 'ak-fortune-trigger');
  trigger.type = 'button';
  trigger.setAttribute('aria-label', action + ' · ' + badge);
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'ak-fortune-dialog');
  trigger.innerHTML = '<svg viewBox="0 0 40 32" fill="none" aria-hidden="true" focusable="false"><path d="m14 17 16-2 1 5-16 2z" fill="#fff7dc" stroke="#b98b53" stroke-width="1"/><path d="M17.5 5C9.1 4.5 3.1 9.4 3 15.4c-.1 6.1 4.6 10.7 11.8 11.5l-.8-7.2 4-3.6-1.8-4.5z" fill="#ffc66c" stroke="#8d441d" stroke-width="1.5" stroke-linejoin="round"/><path d="M22 5c7.4.1 13.6 5 14.8 11.9.8 4.9-2.5 9.2-9 10.2l-1.6-7.8-5.3-4 3.6-3.6z" fill="#ffbc56" stroke="#8d441d" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 14c.6-2.6 2.6-4.2 5.9-5m16.6 1.8a10 10 0 0 1 3.1 5.5" stroke="#fff3c4" stroke-width="1.5" stroke-linecap="round"/><path d="m19.4 4.2.6-2.4m-.6 25.1.4 2.2" stroke="#ffd58c" stroke-width="1.25" stroke-linecap="round"/></svg>';
  const lettering = make('span', 'ak-fortune-lettering');
  const snow = make('span', 'ak-fortune-snow', '❄');
  snow.setAttribute('aria-hidden', 'true');
  lettering.append(make('span', 'ak-fortune-badge', badge), make('span', 'ak-fortune-action', action));
  trigger.append(lettering, snow);
  const dialog = make('dialog', 'ak-fortune-dialog');
  dialog.setAttribute('aria-labelledby', 'ak-fortune-title');
  dialog.setAttribute('aria-describedby', 'ak-fortune-message');
  const title = make('h2', 'ak-fortune-title', label);
  const message = make('p', 'ak-fortune-message');
  const close = make('button', 'ak-fortune-close', dismiss);
  close.type = 'button';
  close.autofocus = true;
  dialog.append(title, message, close);
  document.body.append(trigger, dialog);
  let previous = -1;
  const expire = () => {
    if (Date.now() < endsAt) return false;
    if (dialog.open) dialog.close();
    trigger.remove();
    dialog.remove();
    document.removeEventListener('visibilitychange', expire);
    return true;
  };
  window.setTimeout(expire, endsAt - now);
  document.addEventListener('visibilitychange', expire);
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
