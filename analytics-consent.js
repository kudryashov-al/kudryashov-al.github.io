(() => {
  'use strict';
  const ID = 'G-B9K6FX4C6S';
  const KEY = 'ak_analytics_consent_v1';
  const LANG = (document.documentElement.lang || 'ru').toLowerCase().split('-')[0];
  const dictionary = {
    ru: ['Настройки аналитики', 'Разрешить Google Analytics считать просмотры на этом сайте и на CIMA, а Яндекс Метрике — на CIMA? Эти сервисы используют файлы cookie. Выбор не меняет настройки действующей Метрики на основном сайте.', 'Разрешить', 'Отказаться', 'Закрыть', 'Как Google использует данные'],
    en: ['Analytics settings', 'Allow Google Analytics to count views here and on CIMA, and Yandex Metrica on CIMA? These services use cookies. Your choice does not change the existing Metrica settings on the main site.', 'Allow', 'Decline', 'Close', 'How Google uses data'],
    zh: ['分析设置', '是否允许 Google Analytics 统计本站及 CIMA 的浏览量，并允许 Yandex Metrica 统计 CIMA 的浏览量？这些服务使用 Cookie。此选择不会更改主站现有的 Metrica 设置。', '允许', '拒绝', '关闭', 'Google 如何使用数据']
  };
  const [settingsLabel, question, yes, no, close, policy] = dictionary[LANG] || dictionary.en;
  const consentState = (state) => state === 'granted' || state === 'denied' ? state : null;
  let state = null;
  try { state = consentState(localStorage.getItem(KEY)); } catch {}
  let loaded = false;
  let counted = false;
  let notice;
  let settings;

  function googleCommand() {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(arguments);
  }

  function enable() {
    if (state !== 'granted') return;
    window['ga-disable-' + ID] = false;
    if (!loaded) googleCommand('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    googleCommand('consent', 'update', {analytics_storage: 'granted'});
    if (!loaded) {
      const tag = document.createElement('script');
      tag.async = true;
      tag.referrerPolicy = 'no-referrer';
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
      googleCommand('js', new Date());
      const locationWithoutParameters = location.origin + location.pathname;
      const settings = {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        ads_data_redaction: true,
        page_location: locationWithoutParameters,
        page_referrer: '',
        page_title: ''
      };
      googleCommand('config', ID, settings);
      document.head.append(tag);
      loaded = true;
    }
    if (counted) return;
    googleCommand('event', 'page_view', {
      send_to: ID,
      page_location: location.origin + location.pathname,
      page_referrer: '',
      page_title: ''
    });
    counted = true;
  }

  function deleteAnalyticsCookies() {
    for (const name of ['_ga', '_ga_' + ID.slice(2)]) {
      for (const domain of ['', location.hostname]) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' + (domain ? '; Domain=' + domain : '');
      }
    }
  }

  function useChoice(value) {
    state = value;
    window['ga-disable-' + ID] = value !== 'granted';
    if (value === 'granted') enable();
    else {
      if (loaded) googleCommand('consent', 'update', {analytics_storage: 'denied'});
      deleteAnalyticsCookies();
    }
  }

  function decide(value) {
    try { localStorage.setItem(KEY, value); } catch {}
    useChoice(value);
    notice.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
    settings.focus();
  }

  function button(label, handler) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', handler);
    return b;
  }

  function init() {
    const style = document.createElement('style');
    style.textContent = '.ak-ga{font:14px/1.45 system-ui,sans-serif;color:#202d3e}.ak-ga-notice{position:fixed;bottom:clamp(12px,3vw,24px);left:clamp(12px,3vw,24px);z-index:10000;width:min(26rem,calc(100vw - 32px));max-height:80vh;overflow:auto;box-sizing:border-box;padding:14px 16px;background:#fff;border:1px solid #bac6d4;border-radius:10px;box-shadow:0 8px 22px #15283b2e}.ak-ga-notice[hidden]{display:none!important}.ak-ga-notice p{margin:0 0 10px}.ak-ga-actions{display:flex;flex-wrap:wrap;gap:8px}.ak-ga button{font:inherit;cursor:pointer}.ak-ga-actions button{border:1px solid #657890;border-radius:6px;padding:6px 10px;color:#202d3e;background:#fff}.ak-ga-settings{border:0;padding:4px;background:transparent;color:inherit;text-decoration:underline}.ak-ga-pref{padding:6px 12px;text-align:center;color:inherit}';
    document.head.append(style);
    const wrapper = document.createElement('div');
    wrapper.className = 'ak-ga ak-ga-pref';
    settings = button(settingsLabel, () => {
      notice.hidden = !notice.hidden;
      settings.setAttribute('aria-expanded', String(!notice.hidden));
      if (!notice.hidden) notice.querySelector('button').focus();
    });
    settings.className = 'ak-ga-settings';
    settings.setAttribute('aria-controls', 'ak-ga-notice');
    settings.setAttribute('aria-expanded', String(state === null));
    wrapper.append(settings);
    const footer = document.querySelector('footer');
    (footer || document.body).append(wrapper);

    notice = document.createElement('section');
    notice.id = 'ak-ga-notice';
    notice.className = 'ak-ga ak-ga-notice';
    notice.hidden = state !== null;
    notice.setAttribute('aria-label', settingsLabel);
    const copy = document.createElement('p');
    copy.textContent = question + ' ';
    const provider = document.createElement('a');
    provider.href = 'https://policies.google.com/technologies/partner-sites?hl=' + (LANG === 'zh' ? 'zh-CN' : LANG === 'ru' ? 'ru' : 'en');
    provider.textContent = policy;
    provider.target = '_blank';
    provider.rel = 'noopener noreferrer';
    copy.append(provider);
    const actions = document.createElement('div');
    actions.className = 'ak-ga-actions';
    actions.append(button(yes, () => decide('granted')), button(no, () => decide('denied')), button(close, () => {
      notice.hidden = true;
      settings.setAttribute('aria-expanded', 'false');
      settings.focus();
    }));
    notice.append(copy, actions);
    document.body.append(notice);
    useChoice(state);
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return;
    useChoice(consentState(event.newValue));
    if (notice) notice.hidden = state !== null;
    if (settings) settings.setAttribute('aria-expanded', String(state === null));
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
