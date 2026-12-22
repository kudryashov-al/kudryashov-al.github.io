(() => {
  'use strict';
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
  const [label, dismiss, ...notes] = copy[document.documentElement.lang.toLowerCase().split('-')[0]] || copy.ru;
  const make = (tag, id, value) => {
    const el = document.createElement(tag);
    el.id = id;
    if (value) el.textContent = value;
    return el;
  };
  const trigger = make('button', 'ak-fortune-trigger');
  trigger.type = 'button';
  trigger.title = label;
  trigger.setAttribute('aria-label', label);
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'ak-fortune-dialog');
  trigger.innerHTML = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false"><path d="M4.5 8.5c5-4.7 13.2-4.7 18.5 0 3.6 3.2 4.5 9.4 1.5 14.9l-8.1-4.1-6 5.7c-7.3-1.6-9.8-10-5.9-16.5Z" fill="#eea044" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/><path d="M11 9.5c-.5 5.6 1.4 8.3 5.4 9.8m4.1-1.4 8-1.7 1.4 3.3-4.6 1.3" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18.8" cy="10.7" r="1" fill="currentColor"/></svg>';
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
  trigger.addEventListener('click', () => {
    const offset = 1 + Math.floor(Math.random() * (notes.length - 1));
    previous = previous < 0 ? Math.floor(Math.random() * notes.length) : (previous + offset) % notes.length;
    message.textContent = notes[previous];
    dialog.showModal();
    close.focus();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => trigger.focus());
})();
