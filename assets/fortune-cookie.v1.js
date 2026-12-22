(() => {
  'use strict';
  if (!window.HTMLDialogElement || document.getElementById('ak-fortune-trigger')) return;
  const copy = {
    ru: ['Печенье с предсказанием','Закрыть',
      'В ближайшем решении станет проще увидеть главное: начните с вопроса, который раньше откладывали.',
      'В бюджете найдется строка, которую стоит обсудить, а не просто перенести из прошлого месяца.',
      'Одна трудная задача станет понятнее, если сначала объяснить ее условие своими словами.',
      'В следующем плане будет полезнее одно проверенное допущение, чем три точные на вид цифры.',
      'Разбор одной ошибки завтра сэкономит вам время на целой серии похожих задач.',
      'У следующего решения появится простой критерий: что изменится, если ничего не делать?'],
    en: ['Fortune cookie','Close',
      'Your next decision will get clearer when you ask the question you have been putting off.',
      'One line in your budget deserves a conversation, not another month on autopilot.',
      'A tricky exercise will make more sense once you explain the question in your own words.',
      'One tested assumption will do more for your next plan than three numbers that only look precise.',
      'Reviewing one mistake tomorrow can save time on a whole set of similar problems.',
      'A useful question for your next decision: what changes if you do nothing?'],
    zh: ['幸运饼干','关闭',
      '问出那个一直搁置的问题，下一个决定就会更清楚。',
      '预算里有一项值得重新讨论，而不是照搬上个月的数字。',
      '试着用自己的话复述题意，难题也会变得容易理解。',
      '下一份计划里，一个经过验证的假设比三个看似精确的数字更管用。',
      '明天花点时间复盘一道错题，遇到同类题时就能少走弯路。',
      '下次做决定时不妨问一句：如果什么都不做，会有什么变化？'],
    vi: ['Bánh quy may mắn','Đóng',
      'Quyết định tiếp theo sẽ rõ ràng hơn khi bạn đặt câu hỏi mà mình vẫn trì hoãn.',
      'Có một khoản trong ngân sách đáng để thảo luận lại, thay vì sao chép từ tháng trước.',
      'Một bài tập khó sẽ dễ hiểu hơn khi bạn diễn đạt đề bài bằng lời của mình.',
      'Một giả định đã được kiểm chứng hữu ích hơn ba con số trông có vẻ chính xác.',
      'Xem lại một lỗi sai ngày mai có thể giúp bạn tiết kiệm thời gian ở những bài tương tự.',
      'Một câu hỏi hay trước quyết định tiếp theo: nếu không làm gì thì điều gì sẽ thay đổi?']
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
    previous = (previous + offset) % notes.length;
    message.textContent = notes[previous];
    dialog.showModal();
    close.focus();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => trigger.focus());
})();
