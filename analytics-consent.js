(() => {
  'use strict';
  const ID = 'G-B9K6FX4C6S';
  const KEY = 'ak_analytics_consent_v1';
  const LANG = (document.documentElement.lang || 'ru').toLowerCase().split('-')[0];
  const dictionary = {
    ru: ['Настройки аналитики', 'Дополнительная статистика: Google Analytics на сайте и в CIMA, Яндекс Метрика в CIMA.', 'Разрешить', 'Отказаться', 'Закрыть', 'Как Google использует данные', 'Подробнее', 'Google Analytics считает просмотры на этом сайте и в CIMA, Яндекс Метрика — в CIMA. Эти сервисы используют файлы cookie. Выбор не меняет настройки действующей Метрики на основном сайте.'],
    en: ['Analytics settings', 'Optional statistics: Google Analytics here and on CIMA; Yandex Metrica on CIMA.', 'Allow', 'Decline', 'Close', 'How Google uses data', 'Details', 'Google Analytics counts views here and on CIMA; Yandex Metrica counts views on CIMA. These services use cookies. Your choice does not change the existing Metrica settings on the main site.'],
    zh: ['分析设置', '可选访问统计：Google Analytics 用于本站及 CIMA；Yandex Metrica 用于 CIMA。', '允许', '拒绝', '关闭', 'Google 如何使用数据', '详细信息', 'Google Analytics 统计本站及 CIMA 的浏览量，Yandex Metrica 统计 CIMA 的浏览量。这些服务使用 Cookie。此选择不会更改主站现有的 Metrica 设置。']
  };
  const [settingsLabel, question, yes, no, close, policy, more, explanation] = dictionary[LANG] || dictionary.en;
  const consentState = (state) => state === 'granted' || state === 'denied' ? state : null;
  let state = null;
  try { state = consentState(localStorage.getItem(KEY)); } catch {}
  let loaded = false;
  let counted = false;
  let notice;
  let settings;
  let preferences;
  let dismiss;
  let reviewing = false;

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

  function placeInitially() {
    const header = document.querySelector('header');
    if (header) header.after(notice);
    else document.body.prepend(notice);
  }

  function closePreferences() {
    reviewing = false;
    notice.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
  }

  function decide(value) {
    const returnToSettings = reviewing;
    const main = document.querySelector('main');
    try { localStorage.setItem(KEY, value); } catch {}
    useChoice(value);
    closePreferences();
    preferences.hidden = false;
    if (returnToSettings) settings.focus();
    else if (main) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      main.focus({preventScroll: true});
    }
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
    style.textContent = `
      .ak-ga{font:13px/1.4 system-ui,sans-serif;color:#202d3e}
      .ak-ga-notice{box-sizing:border-box;margin:0;padding:0;background:#f7f9fb;border-block:1px solid #cad4e0}
      .ak-ga[hidden],.ak-ga [hidden]{display:none!important}
      .ak-ga-inner{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;max-width:72rem;margin:auto;padding:7px 12px}
      .ak-ga-notice p{margin:0}
      .ak-ga-actions{display:flex;flex-wrap:wrap;gap:6px}
      .ak-ga button,.ak-ga summary{font:inherit;cursor:pointer}
      .ak-ga-actions button{min-height:32px;border:1px solid #657890;border-radius:5px;padding:4px 9px;color:#202d3e;background:#fff}
      .ak-ga a,.ak-ga summary{color:#244c76;text-decoration:underline}
      .ak-ga-info{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 8px;flex:1 1 9rem}
      .ak-ga-info details[open]{flex-basis:100%}
      .ak-ga-info details p{margin:3px 0}
      .ak-ga-settings{border:0;padding:4px;background:transparent;color:inherit;text-decoration:underline}
      .ak-ga-pref{padding:6px 12px;text-align:center;color:inherit}
      @media(max-width:600px){.ak-ga-info{flex-basis:100%}}
      .ak-ga :focus-visible{outline:2px solid currentColor;outline-offset:2px}
    `;
    document.head.append(style);
    preferences = document.createElement('div');
    preferences.className = 'ak-ga ak-ga-pref';
    preferences.hidden = state === null;
    settings = button(settingsLabel, () => {
      if (reviewing) {
        closePreferences();
        return;
      }
      reviewing = true;
      preferences.after(notice);
      dismiss.hidden = false;
      notice.hidden = false;
      settings.setAttribute('aria-expanded', 'true');
      notice.querySelector('button').focus();
    });
    settings.className = 'ak-ga-settings';
    settings.setAttribute('aria-controls', 'ak-ga-notice');
    settings.setAttribute('aria-expanded', 'false');
    preferences.append(settings);
    const footer = document.querySelector('footer');
    (footer || document.body).append(preferences);

    notice = document.createElement('section');
    notice.id = 'ak-ga-notice';
    notice.className = 'ak-ga ak-ga-notice';
    notice.hidden = state !== null;
    notice.setAttribute('aria-label', settingsLabel);
    const inner = document.createElement('div');
    inner.className = 'ak-ga-inner';
    const info = document.createElement('div');
    info.className = 'ak-ga-info';
    const copy = document.createElement('p');
    copy.textContent = question;
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = more;
    const description = document.createElement('p');
    description.textContent = explanation + ' ';
    const provider = document.createElement('a');
    provider.href = 'https://policies.google.com/technologies/partner-sites?hl=' + (LANG === 'zh' ? 'zh-CN' : LANG === 'ru' ? 'ru' : 'en');
    provider.textContent = policy;
    provider.target = '_blank';
    provider.rel = 'noopener noreferrer';
    description.append(provider);
    details.append(summary, description);
    info.append(copy, details);

    const actions = document.createElement('div');
    actions.className = 'ak-ga-actions';
    dismiss = button(close, () => {
      closePreferences();
      settings.focus();
    });
    dismiss.hidden = true;
    actions.append(button(yes, () => decide('granted')), button(no, () => decide('denied')), dismiss);
    inner.append(info, actions);
    notice.append(inner);
    placeInitially();
    useChoice(state);
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return;
    useChoice(consentState(event.newValue));
    if (!notice) return;
    closePreferences();
    preferences.hidden = state === null;
    if (state === null) {
      dismiss.hidden = true;
      placeInitially();
      notice.hidden = false;
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
