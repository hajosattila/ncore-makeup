// ==UserScript==
// @name         nCore Makeup Extra (test)
// @namespace    https://github.com/hajosattila/ncore-makeup-extra
// @version      0.6.84
// @description  Kísérleti nCore kereső dinamikus kategóriagombokkal.
// @author       Archttila
// @match        https://ncore.pro/torrents.php*
// @grant        none
// @downloadURL  https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/test/makeup.user.js
// @updateURL    https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/test/makeup.user.js
// ==/UserScript==

(function () {
  'use strict';

  const params = new URLSearchParams(location.search);
  if (params.get('action') === 'details') return;

  const style = document.createElement('style');
  style.textContent = `
    #kereses_mezo .makeup-button {
      color: inherit;
      background: color-mix(in srgb, currentColor 12%, transparent);
      border: 1px solid color-mix(in srgb, currentColor 45%, transparent);
      border-radius: 4px;
      font: inherit;
      font-weight: 700;
      padding: 4px 10px;
    }
    #kereses_mezo .makeup-button:hover {
      background: color-mix(in srgb, currentColor 22%, transparent);
    }
    #kereses_mezo .makeup-search-category-row[hidden],
    #kereses_mezo .makeup-search-original {
      display: none !important;
    }
    #kereses_mezo .makeup-search-category-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 6px;
      margin: 6px 8px;
    }
    #kereses_mezo .makeup-search-main-categories {
      gap: 8px;
      margin-block: 12px;
    }
    #kereses_mezo .makeup-search-main-categories .makeup-button {
      font-size: 1.15em;
      min-height: 34px;
      padding: 6px 14px;
    }
    #kereses_mezo .makeup-search-query {
      flex-direction: column;
      margin-block: 10px;
    }
    #kereses_mezo .makeup-search-query #mire {
      box-sizing: border-box;
      width: min(100%, 32rem);
      min-height: 34px;
      padding-inline: 10px;
    }
    #kereses_mezo .makeup-search-query [role="status"]:empty {
      display: none;
    }
    #kereses_mezo .makeup-search-category-row .makeup-button {
      white-space: nowrap;
    }
    #kereses_mezo .makeup-search-category-row .makeup-button[aria-pressed="true"] {
      background: color-mix(in srgb, currentColor 28%, transparent);
      border-color: currentColor;
    }
  `;
  document.head.append(style);
  addSearchCategoryButtons();

  function addSearchCategoryButtons() {
    const form = document.getElementById('kereses_mezo');
    const table = form?.querySelector('#table_torrcat');
    if (!table) return;

    const categories = [...table.querySelectorAll('input[type="checkbox"][name^="nyit_"]')].map(input => {
      const link = input.closest('td')?.nextElementSibling?.querySelector('a');
      const id = input.getAttribute('onclick')?.match(/lenyitKereso\(['"]([\w-]+)['"]\)/)?.[1];
      const section = id && document.getElementById(id);
      const original = section && form.contains(section) && section.querySelector('table');
      const types = original ? [...original.querySelectorAll('input[type="checkbox"][name="kivalasztott_tipus[]"]')]
        .map(input => ({ input, link: input.closest('td')?.nextElementSibling?.querySelector('a') })) : [];
      return { input, link, section, original, types };
    });
    if (!categories.length || categories.some(({ link, types }) =>
      !link || !types.length || types.some(type => !type.link))) return;

    const search = form.querySelector('#mire');
    const mode = form.querySelector('#listazasi_tipus');
    if (!search || !mode?.querySelector('option[value="kivalasztottak_kozott"]')) return;

    const bar = document.createElement('div');
    bar.className = 'makeup-search-category-row makeup-search-main-categories';
    const searchRow = document.createElement('div');
    searchRow.className = 'makeup-search-category-row makeup-search-query';
    search.setAttribute('aria-label', 'Torrent keresése');
    search.placeholder = 'Torrent keresése';
    const advancedTable = search.closest('#keresoresz')?.closest('center');
    searchRow.append(search);
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    searchRow.append(status);
    const filters = document.createElement('div');
    table.after(bar, searchRow, filters);
    advancedTable?.classList.add('makeup-search-original');
    table.classList.add('makeup-search-original');

    let active;
    let selected = new Set();
    let pending;
    let timer;
    function button(container, label, action) {
      const control = document.createElement('button');
      control.className = 'makeup-button';
      control.type = 'button';
      control.textContent = label;
      control.addEventListener('click', action);
      container.append(control);
      return control;
    }

    const allButton = button(bar, 'Összes', () => selectCategory());
    for (const category of categories) {
      category.button = button(bar, category.link.textContent.trim(), () => selectCategory(category));
      category.row = document.createElement('div');
      category.row.className = 'makeup-search-category-row';
      category.row.setAttribute('role', 'group');
      category.row.setAttribute('aria-label', category.link.textContent.trim());
      filters.append(category.row);
      for (const type of category.types) {
        type.button = button(category.row, type.link.textContent.trim(), () => {
          if (selected.has(type)) selected.delete(type);
          else selected.add(type);
          sync();
          reload();
        });
        if (type.link.title) type.button.title = type.link.title;
      }
      category.original.classList.add('makeup-search-original');
      category.section.hidden = true;
    }

    const initial = categories.find(category => category.types.some(({ input }) =>
      input.checked || input.value === mode.value));
    if (initial) {
      active = initial;
      selected = new Set(initial.types.filter(({ input }) => input.checked || input.value === mode.value));
    } else {
      active = categories.find(({ link }) => new URL(link.href).searchParams.get('csoport_listazas') === params.get('csoport_listazas'));
    }
    const originalMode = initial || active ? 'all' : mode.value;

    function selectCategory(category) {
      active = category;
      selected.clear();
      sync();
      reload();
    }

    function sync() {
      allButton.setAttribute('aria-pressed', String(!active));
      for (const category of categories) {
        category.button.setAttribute('aria-pressed', String(active === category));
        category.row.hidden = active !== category;
        category.input.checked = active === category;
        for (const type of category.types) {
          type.input.checked = active === category && (!selected.size || selected.has(type));
          type.button.setAttribute('aria-pressed', String(active === category && selected.has(type)));
        }
      }
      mode.value = active ? 'kivalasztottak_kozott' : originalMode;
    }

    async function reload(url = form.action, submit = true) {
      clearTimeout(timer);
      pending?.abort();
      const request = new AbortController();
      pending = request;
      status.textContent = 'Keresés…';
      try {
        const response = await fetch(url, {
          signal: request.signal,
          ...(submit && { method: 'POST', body: new URLSearchParams(new FormData(form)) }),
        });
        if (!response.ok) throw new Error('Search failed');
        const result = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (request.signal.aborted) return;
        const browser = result.querySelector('.box_torrent_all')?.closest('.lista_all');
        const current = document.querySelector('.box_torrent_all')?.closest('.lista_all');
        if (!browser || !current) throw new Error('Missing torrent results');
        browser.querySelectorAll('script').forEach(script => script.remove());
        current.replaceWith(browser);
        for (const id of ['pager_top', 'pager_bottom']) {
          const next = result.getElementById(id);
          const target = document.getElementById(id);
          if (target && next && target !== next) target.replaceWith(next);
          else if (target && !next) target.replaceChildren();
        }
        status.textContent = '';
      } catch (error) {
        if (!request.signal.aborted) status.textContent = 'A keresés sikertelen. Próbáld újra.';
      }
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      reload();
    });
    search.addEventListener('input', () => {
      pending?.abort();
      clearTimeout(timer);
      timer = setTimeout(() => reload(), 400);
    });
    document.addEventListener('click', event => {
      const link = event.target.closest('#pager_top a[href], #pager_bottom a[href]');
      if (!link || link.origin !== location.origin || link.pathname !== location.pathname ||
          event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      reload(link.href, false);
    });
    sync();
  }
})();
