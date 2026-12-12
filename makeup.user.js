// ==UserScript==
// @name         nCore Makeup Extra (Brutecore teszt)
// @namespace    https://github.com/hajosattila/ncore-makeup-extra
// @version      0.7.15
// @description  Userscript az nCore-hoz szélesebb felülettel, IMDb-alapú torrentcsoportosítással és kiadásszűrőkkel.
// @author       Archttila
// @license      MIT
// @match        https://ncore.pro/torrents.php*
// @match        https://ncore.pro/
// @match        https://ncore.pro/index.php*
// @match        https://ncore.pro/upload.php*
// @match        https://ncore.pro/requests.php*
// @match        https://ncore.pro/recommended.php*
// @match        https://ncore.pro/forum.php*
// @match        https://ncore.pro/wiki.php*
// @match        https://ncore.pro/users.php*
// @match        https://ncore.pro/helpdesk.php*
// @match        https://ncore.pro/profile.php*
// @match        https://ncore.pro/hitnrun.php*
// @downloadURL  https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/theme/brutecore/makeup.user.js
// @updateURL    https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/theme/brutecore/makeup.user.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/jquery/1.11.3/jquery.min.js
// @grant        GM_log
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @connect      v3.sg.media-imdb.com
// ==/UserScript==

/* DEVNOTE:
   Due to greasemonkey, it needs the "require-jquery", but with it added, the page's fancybox stopped working on chrome
   needed to add "grant GM_log" which somehow fixes the issue.
*/

(function () {
  'use strict';

  if (!document.getElementById('main_all')) return;

  const theme = [...document.querySelectorAll('link[rel~="stylesheet"][href]')]
    .map(({ href }) => new URL(href).pathname.match(/^\/styles\/(default|brutecore|ncold|nspring|spooky|xmas)\//i)?.[1]?.toLowerCase())
    .find(Boolean);

  const isSpooky = theme === 'spooky';
  const params = new URLSearchParams(location.search);
  const isTorrents = location.pathname === '/torrents.php';
  const isDetails = isTorrents && params.get('action') === 'details';
  const isForum = location.pathname === '/forum.php';
  const isRequests = location.pathname === '/requests.php';
  const spookySitePages = ['/', '/index.php', '/upload.php', '/recommended.php', '/wiki.php', '/helpdesk.php', '/users.php', '/profile.php'];
  if (isSpooky && !isTorrents && !isForum && !isRequests && !spookySitePages.includes(location.pathname)) return;

  const enabledKey = 'makeupEnabled';
  const hideAdsKey = 'hideAdBanners';
  const hideAds = GM_getValue(hideAdsKey, false);
  const hideCoverlessKey = 'hideCoverless';
  const viewKey = 'torrentBrowserView';
  const blocklistEnabledKey = 'blocklistEnabled';
  const blocklistEnabled = GM_getValue(blocklistEnabledKey, true);
  const releaseFiltersKey = 'releaseFiltersEnabled';
  const enabled = GM_getValue(enabledKey, true);
  const wideList = GM_getValue(viewKey, 'covers') === 'list';
  const releaseFiltersEnabled = GM_getValue(releaseFiltersKey, true);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'makeup-toggle';
  toggle.textContent = enabled ? 'Eredeti nézet' : 'Makeup nézet';
  toggle.classList.toggle('makeup-toggle-active', enabled);
  toggle.addEventListener('click', () => {
    GM_setValue(enabledKey, !enabled);
    location.reload();
  });

  const toggleStyle = document.createElement('style');
  document.body.classList.toggle('makeup-hide-ads', enabled && hideAds && Boolean(theme));
  if (enabled && hideAds && theme) {
    for (const link of document.querySelectorAll('#main_tartalom a.premium[href="premium.php"]')) {
      if (link.textContent.trim() === 'PRÉMIUM AKCIÓ, KLIKK!') {
        link.classList.add('makeup-premium-promo');
      }
    }
    for (const heading of document.querySelectorAll('#main_tartalom .fobox_all > .fobox_fej')) {
      if (heading.textContent.trim() === 'Friss hírek, kritikák') {
        heading.parentElement.classList.add('makeup-promoted-news');
      }
    }
  }
  toggleStyle.textContent = `
    .makeup-spooky .infocsik:has(> a[href="premium.php"]):has(> a[href="discord.php"]) {
      box-sizing: border-box;
      width: min(460px, 85vw);
      min-width: 0 !important;
      margin: 14px auto 0;
      font-size: 10px;
      line-height: 1.35;
    }
    .makeup-hide-ads :is(img[src^="https://nc-img.burst.sh/bimages/"], a.hessteg-ad, .makeup-promoted-news, .makeup-premium-promo),
    .makeup-hide-ads .infocsik:has(> a[href="premium.php"]):has(> a[href="discord.php"]),
    .makeup-hide-ads :is(#details1, #details2) > .fobox_tartalom
      :is(.fobox_tartalom > iframe, .fobox_tartalom > center > iframe:only-child):is([width="800"], [style*="width:800px"], [style*="width: 800px"]):is([height="100"], [style*="height:100px"], [style*="height: 100px"]),
    .makeup-hide-ads #pager_bottom a.premium[href="/shop"],
    .makeup-hide-ads #pager_top > .premium,
    .makeup-hide-ads #hessteg,
    .makeup-hide-ads #main_tartalom .banner:not(:is(.torrent_leiras, .hsz_jobb_comment) *),
    .makeup-hide-ads #main_tartalom :is(div, center):has(> .banner:only-child):not(:is(.torrent_leiras, .hsz_jobb_comment) *, .torrent_leiras, .hsz_jobb_comment, .fobox_tartalom, .fobox_all),
    .makeup-hide-ads #main_tartalom :has(> .banner:not(:is(.torrent_leiras, .hsz_jobb_comment) *)) + .hr_stuff,
    .makeup-hide-ads #main_tartalom .hr_stuff:has(+ * > .banner:not(:is(.torrent_leiras, .hsz_jobb_comment) *)) {
      display: none !important;
    }
    :is(#fej_fejlec, #fej_fejlec_bg):has(> :is(.makeup-toggle, .makeup-options)) {
      position: relative;
    }
    [data-makeup-options-theme="default"],
    [data-makeup-options-theme="ncold"],
    [data-makeup-options-theme="nspring"] {
      --makeup-options-button: linear-gradient(#535353, #393939);
      --makeup-options-hover: #555;
      --makeup-options-panel: #414141;
      --makeup-options-accent: #bb895b;
      --makeup-options-border: #8d8d8d;
    }
    [data-makeup-options-theme="ncold"] {
      --makeup-options-accent: #6aadd6;
    }
    [data-makeup-options-theme="nspring"] {
      --makeup-options-accent: #7bac70;
    }
    @font-face {
      font-family: Creepster;
      src: url("https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/fonts/creepster/Creepster-Regular.ttf") format("truetype");
      font-style: normal;
      font-weight: 400;
      font-display: swap;
    }
    [data-makeup-options-theme="spooky"] {
      --makeup-options-button: linear-gradient(#4c2615, #1a0d08);
      --makeup-options-hover: #57311d;
      --makeup-options-panel: #20120b;
      --makeup-options-accent: #d3874b;
      --makeup-options-border: #8d5437;
    }
    :is(#torrents1, #details1) > .fobox_fej:has(> .makeup-spooky-options) {
      position: relative;
    }
    :is(#torrents1, #details1) > .fobox_fej > .makeup-spooky-options {
      position: absolute;
      inset: 6px 24px auto auto;
      line-height: normal;
    }
    #infosav_extra:has(> .makeup-spooky-header-options) {
      position: relative;
    }
    #infosav_extra > .makeup-spooky-header-options {
      position: absolute;
      inset: calc(100% + 27px) calc(60px + var(--makeup-spooky-extra, 0px) * .066) auto auto;
      line-height: normal;
    }
    .makeup-spooky-header-options > .makeup-toggle {
      white-space: nowrap;
      padding: 1px 9px 2px;
      color: #2b150a;
      font: 400 14px/1.1 Creepster, Georgia, serif;
      letter-spacing: 0.4px;
      border: 1px solid #9c8058;
      border-radius: 24% 33% 29% 27% / 70% 55% 65% 50%;
      background: linear-gradient(172deg, #f1e4c3, #c8ae7f 66%, #967245);
      box-shadow: inset 0 0 0 1px #e6d5aa80, 0 1px 3px #100703;
      text-shadow: 0 1px #f4e3b781;
    }
    .makeup-spooky-header-options > .makeup-toggle:hover,
    .makeup-spooky-header-options > .makeup-toggle[aria-expanded="true"] {
      background: linear-gradient(172deg, #fff2d6, #ddc69b 66%, #ab8657);
    }
    [data-makeup-options-theme="xmas"] {
      --makeup-options-button: linear-gradient(#3c5639, #233b23);
      --makeup-options-hover: #425f3c;
      --makeup-options-panel: #253f26;
      --makeup-options-accent: #d3b076;
      --makeup-options-border: #64805e;
    }
    .makeup-toggle {
      box-sizing: border-box;
      padding: 3px 8px;
      border: 1px solid var(--makeup-options-border, #838383);
      border-radius: 3px;
      background: var(--makeup-options-button, #282828);
      color: #eee;
      font: 600 11px/1.3 sans-serif;
      cursor: pointer;
    }
    :is(#fej_fejlec, #fej_fejlec_bg) > :is(.makeup-toggle, .makeup-options) {
      position: absolute;
      right: 8px;
      bottom: 8px;
    }
    #fej_fejlec_bg > :is(.makeup-toggle, .makeup-options) {
      right: max(24px, calc((100% - 1160px) / 2 + 8px));
    }
    .makeup-toggle-active {
      border-color: var(--makeup-options-accent, #9abb74);
    }
    .makeup-toggle:hover {
      background: var(--makeup-options-hover, #444);
    }
    .makeup-options[data-makeup-options-theme="xmas"] > .makeup-toggle {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 4px 9px;
      border-color: #d3b076;
      background: linear-gradient(#842b36, #551722);
      color: #fff3da;
      box-shadow: inset 0 0 0 1px #e8be6c26;
    }
    .makeup-options[data-makeup-options-theme="xmas"] > .makeup-toggle:hover {
      background: linear-gradient(#a23845, #71222e);
    }
    .makeup-xmas-gift {
      position: relative;
      display: block;
      width: 14px;
      height: 11px;
      margin-top: 4px;
      border-radius: 2px;
      background:
        linear-gradient(#f4d184, #dab069) center / 3px 100% no-repeat,
        linear-gradient(#fff0b0, #efc46e) center 3px / 100% 2px no-repeat,
        linear-gradient(#f06b68, #bd3d45);
    }
    .makeup-xmas-gift::before,
    .makeup-xmas-gift::after {
      content: '';
      position: absolute;
      inset-block-start: -4px;
      width: 4px;
      height: 3px;
      border: 1px solid #f4d184;
    }
    .makeup-xmas-gift::before {
      inset-inline-start: 1px;
      border-radius: 70% 70% 0 70%;
      transform: rotate(15deg);
    }
    .makeup-xmas-gift::after {
      inset-inline-end: 1px;
      border-radius: 70% 70% 70% 0;
      transform: rotate(-15deg);
    }
    .makeup-toggle:focus-visible {
      outline: 2px solid #eee;
      outline-offset: 2px;
    }
    .makeup-thanks-list summary {
      cursor: pointer;
      width: fit-content;
    }
    .makeup-thanks-list summary + div {
      margin-top: 6px;
    }
  `;
  toggleStyle.textContent += `
    .makeup-options {
      z-index: 20;
    }
    .infosav_c:has(#infosav_extra > .makeup-info-options) {
      display: flex;
      justify-content: space-between;
    }
    .infosav_c:has(#infosav_extra > .makeup-info-options) #infosav_adatok {
      width: auto;
      min-width: 0;
    }
    #infosav_extra:has(> .makeup-info-options) {
      display: flex;
      align-items: flex-start;
      flex-shrink: 0;
    }
    #infosav_extra > .makeup-info-options {
      position: relative;
      margin-inline-end: 5px;
    }
    .makeup-info-options > .makeup-toggle {
      white-space: nowrap;
      padding: 1px 6px;
    }
    .makeup-info-options[data-makeup-options-theme="brutecore"] > .makeup-toggle {
      margin-top: 5px;
    }
    .makeup-options-panel {
      position: absolute;
      inset: calc(100% + 5px) 0 auto auto;
      display: grid;
      grid-template-columns: minmax(0, 334px) minmax(0, 248px);
      align-items: start;
      gap: 8px;
      width: min(590px, calc(100vw - 24px));
      text-align: left;
      color: #eee;
      translate: var(--makeup-panel-offset, 0px) 0;
    }
    .makeup-options-panel[hidden] {
      display: none;
    }
    :is(.makeup-view-controls, .makeup-view-preview) {
      display: grid;
      align-content: start;
      gap: 8px;
      min-width: 0;
      padding: 12px;
      border: 1px solid var(--makeup-options-border, #838383);
      border-radius: 6px;
      background: var(--makeup-options-panel, #282828);
      font: 400 12px/1.45 system-ui, sans-serif;
    }
    .makeup-view-controls {
      grid-area: 1 / 2;
    }
    .makeup-view-preview {
      grid-area: 1 / 1;
    }
    .makeup-view-preview[hidden] {
      visibility: hidden;
    }
    .makeup-options-panel h2 {
      margin: 0;
      color: var(--makeup-options-accent, #b8d998);
      font-size: 11px;
      font-weight: 650;
      text-transform: uppercase;
    }
    .makeup-view-controls h2:not(:first-child),
    .makeup-support-section {
      margin-top: 5px;
      padding-top: 10px;
      border-top: 1px solid color-mix(in srgb, currentColor 20%, transparent);
    }
    .makeup-view-controls label,
    .makeup-view-choice,
    .makeup-support-link {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .makeup-view-controls label {
      cursor: pointer;
    }
    .makeup-view-controls input[type="checkbox"] {
      margin: 0;
      accent-color: var(--makeup-options-accent, #9abb74);
    }
    .makeup-options-panel :is(.makeup-view-choice, .makeup-support-link) {
      min-height: 34px;
      padding: 6px 8px;
      border-color: transparent;
      border-radius: 4px;
      background: transparent;
      font: inherit;
      text-align: left;
    }
    .makeup-options-panel :is(.makeup-view-choice, .makeup-support-link):is(:hover, :focus-visible) {
      background: color-mix(in srgb, var(--makeup-options-accent, #9abb74) 17%, transparent);
    }
    .makeup-options-panel .makeup-view-choice[aria-pressed="true"] {
      border-color: var(--makeup-options-accent, #9abb74);
      background: color-mix(in srgb, var(--makeup-options-accent, #9abb74) 13%, transparent);
    }
    .makeup-options-panel svg {
      width: 14px;
      height: 14px;
      flex: none;
    }
    .makeup-view-choice .makeup-view-arrow {
      margin-inline-start: auto;
      opacity: .7;
      rotate: 180deg;
    }
    .makeup-options-panel .makeup-support-link {
      box-sizing: border-box;
      width: 100%;
      border: 1px solid transparent;
      color: color-mix(in srgb, currentColor 82%, transparent);
      text-decoration: none;
    }
    .makeup-support-dialog {
      box-sizing: border-box;
      width: min(440px, calc(100vw - 24px));
      max-height: calc(100dvh - 24px);
      padding: 12px;
      color: #eee;
      background: var(--makeup-options-panel, #282828);
      border: 1px solid var(--makeup-options-border, #838383);
      border-radius: 6px;
      font: 400 12px/1.45 system-ui, sans-serif;
    }
    .makeup-support-dialog::backdrop {
      background: #0008;
    }
    .makeup-support-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .makeup-support-header h2 {
      margin: 0;
      font-size: 15px;
    }
    .makeup-support-dialog a {
      display: block;
      margin-top: 8px;
      color: inherit;
      font-size: 11px;
      text-decoration: underline;
    }
    .makeup-support-dialog iframe {
      display: block;
      width: 100%;
      height: min(640px, calc(100dvh - 120px));
      margin-top: 8px;
      border: 0;
      border-radius: 4px;
      background: #fff;
    }
    .makeup-view-preview h3,
    .makeup-view-preview p {
      margin: 0;
    }
    .makeup-view-preview h3 {
      font-size: 13px;
    }
    .makeup-view-preview p {
      opacity: .85;
    }
    .makeup-preview-diagram {
      display: grid;
      gap: 8px;
      padding: 8px;
      border-radius: 6px;
      background: #0004;
    }
    .makeup-preview-group {
      display: grid;
      grid-template-columns: 58px minmax(0, 1fr);
      gap: 10px;
      padding: 7px;
      border-radius: 5px;
      background: #fff1;
    }
    .makeup-options-panel .makeup-preview-poster {
      width: 100%;
      height: auto;
      align-self: stretch;
      border-radius: 3px;
      color: var(--makeup-options-accent, #9abb74);
    }
    .makeup-preview-group:nth-child(even) .makeup-preview-poster {
      color: color-mix(in srgb, var(--makeup-options-accent, #9abb74) 55%, #c28063);
    }
    .makeup-preview-releases {
      display: grid;
      gap: 3px;
      margin-top: 5px;
    }
    .makeup-preview-releases span,
    .makeup-preview-cell {
      display: block;
      overflow: hidden;
      padding: 3px 4px;
      border-radius: 2px;
      background: #fff1;
      font-size: 10px;
      text-overflow: ellipsis;
    }
    .makeup-preview-table {
      display: grid;
      grid-template-columns: minmax(0, 1fr) repeat(2, max-content);
      gap: 3px;
    }
    .makeup-preview-table[data-view="original"] {
      width: 76%;
      margin-inline: auto;
    }
    .makeup-preview-table .makeup-preview-cell {
      white-space: nowrap;
    }
    .makeup-preview-table[data-view="list"] .makeup-preview-cell:not(.makeup-preview-value) {
      white-space: normal;
      overflow-wrap: anywhere;
    }
    .makeup-preview-table .makeup-preview-column {
      background: color-mix(in srgb, var(--makeup-options-accent, #9abb74) 17%, transparent);
      font-weight: 600;
    }
    .makeup-preview-table .makeup-preview-value {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    @media (max-width: 620px) {
      .makeup-options-panel {
        width: min(340px, calc(100vw - 24px));
        grid-template-columns: minmax(0, 1fr);
      }
      :is(.makeup-view-controls, .makeup-view-preview) {
        grid-area: auto;
      }
      .makeup-view-choice .makeup-view-arrow {
        rotate: 90deg;
      }
    }
    @media (prefers-reduced-motion: no-preference) {
      :is(.makeup-options-panel, .makeup-blocklist-panel, .makeup-view-preview):not([hidden]) {
        animation: makeup-open-panel 180ms ease-out;
      }
    }
    @keyframes makeup-open-panel {
      from { clip-path: inset(0 0 100%); opacity: 0; }
      to { clip-path: inset(0); opacity: 1; }
    }
  `;
  document.head.append(toggleStyle);
  const banner = document.getElementById('fej_fejlec');
  const header = theme === 'brutecore'
    ? document.getElementById('fej_fejlec_bg') || banner
    : banner;
  const spookyHeading = isSpooky && document.querySelector(isDetails ? '#details1 > .fobox_fej' : '#torrents1 > .fobox_fej');
  const infoBar = document.getElementById('infosav_extra');
  let headerControl = toggle;
  if (theme) {
    const options = document.createElement('div');
    options.className = 'makeup-options';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'makeup-toggle';
    trigger.classList.toggle('makeup-toggle-active', enabled);
    trigger.textContent = 'Makeup';
    if (theme === 'xmas') {
      const gift = document.createElement('span');
      gift.className = 'makeup-xmas-gift';
      gift.setAttribute('aria-hidden', 'true');
      trigger.prepend(gift);
    }
    trigger.setAttribute('aria-controls', 'makeup-options-panel');
    const panel = document.createElement('div');
    panel.className = 'makeup-options-panel';
    panel.id = 'makeup-options-panel';
    const preview = document.createElement('section');
    preview.className = 'makeup-view-preview';
    preview.setAttribute('aria-label', 'Nézet előnézete');
    function fitPanel() {
      panel.style.removeProperty('--makeup-panel-offset');
      const bounds = panel.getBoundingClientRect();
      const offset = Math.max(8 - bounds.left, 0) - Math.max(bounds.right + 8 - document.documentElement.clientWidth, 0);
      panel.style.setProperty('--makeup-panel-offset', offset + 'px');
    }
    function setOpen(open) {
      trigger.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      preview.hidden = true;
      if (open) fitPanel();
    }
    setOpen(false);
    window.addEventListener('resize', () => {
      if (!panel.hidden) fitPanel();
    });
    trigger.addEventListener('click', () => setOpen(panel.hidden));
    options.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || panel.hidden) return;
      setOpen(false);
      trigger.focus();
    });
    document.addEventListener('click', event => {
      if (!options.contains(event.target)) setOpen(false);
    });
    const controls = document.createElement('section');
    controls.className = 'makeup-view-controls';
    function hidePreviewOutsideViews(event) {
      if (!event.target.closest('.makeup-view-choice')) preview.hidden = true;
    }
    controls.addEventListener('pointerover', hidePreviewOutsideViews);
    controls.addEventListener('focusin', hidePreviewOutsideViews);
    const viewHeading = document.createElement('h2');
    viewHeading.textContent = 'Nézet';
    controls.append(viewHeading);
    const currentView = !enabled ? 'original' : wideList ? 'list' : 'covers';
    const views = [
      ['covers', 'Borítós nézet', 'Az azonos filmhez vagy sorozathoz tartozó kiadások közös borító alatt jelennek meg.', '<rect x="3" y="3" width="7" height="7"/><path d="M13 4h8m-8 4h8M3 15h18M3 20h18"/>'],
      ['list', 'Széles lista', 'Minden kiadás külön sorban jelenik meg, több hellyel a teljes fájlnévnek.', '<path d="M7 5h14M7 12h14M7 19h14M3 5h1M3 12h1m-1 7h1"/>'],
      ['original', 'Eredeti nézet', 'Az nCore tömörebb elrendezésében a hosszú fájlnevek rövidítve jelennek meg.', '<path d="M3 4h18v16H3zM3 9h18M14 9v11M3 14h18"/>'],
    ];
    const sampleGroups = [
      ['Film címe (2026)', '2160p UHD BluRay REMUX', '1080p BluRay x264', '1080p WEB-DL H.264'],
      ['Sorozat címe (2025)', 'S01E03 1080p WEB-DL', 'S01E02 1080p WEB-DL', 'S01E01 1080p WEB-DL'],
    ];
    const sampleRows = [
      ['Film.2160p.REMUX.TrueHD.Atmos.7.1', '12. 12.', '62 GiB'],
      ['Film.Cime.2026.1080p.BluRay.DTS.x264', '12. 11.', '8 GiB'],
      ['Sorozat.Cime.S01E03.1080p.WEB-DL.DDP5.1.H.264.HuN', '12. 10.', '3 GiB'],
    ];
    const poster = '<svg class="makeup-preview-poster" viewBox="0 0 58 86" aria-hidden="true"><rect width="58" height="86" fill="currentColor" opacity=".34"/><circle cx="29" cy="27" r="13" fill="currentColor" opacity=".83"/><path d="M0 70l24-33 34 39v10H0z" fill="#171c1e" opacity=".85"/></svg>';
    const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' + path + '</svg>';
    function showPreview([key, title, description]) {
      // The preview contains only the static example data defined above.
      const content = key === 'covers'
        ? sampleGroups.map(([name, ...releases]) => `<div class="makeup-preview-group">${poster}<div><strong>${name}</strong><div class="makeup-preview-releases">${releases.map(release => `<span>${release}</span>`).join('')}</div></div></div>`).join('')
        : `<div class="makeup-preview-table" data-view="${key}">${[
            ['Név', 'Feltöltve', 'Méret'], ...sampleRows,
          ].map((cells, row) => cells
            .map((cell, column) => `<span class="makeup-preview-cell${row === 0 ? ' makeup-preview-column' : ''}${column ? ' makeup-preview-value' : ''}">${cell}</span>`).join('')
          ).join('')}</div>`;
      preview.innerHTML = `<h2>Előnézet</h2><h3>${title}</h3><div class="makeup-preview-diagram" aria-hidden="true">${content}</div><p>${description}</p>`;
      preview.hidden = false;
    }
    for (const view of views) {
      const [key, title, , symbol] = view;
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = 'makeup-toggle makeup-view-choice';
      choice.innerHTML = icon(symbol) + '<span>' + title + '</span><span class="makeup-view-arrow" aria-hidden="true">›</span>';
      choice.setAttribute('aria-pressed', String(currentView === key));
      choice.addEventListener('pointerenter', () => showPreview(view));
      choice.addEventListener('focus', () => showPreview(view));
      choice.addEventListener('click', () => {
        if (currentView === key) return;
        GM_setValue(enabledKey, key !== 'original');
        if (key !== 'original') GM_setValue(viewKey, key);
        location.reload();
      });
      controls.append(choice);
    }
    const settingsRestoreKey = 'ncore-makeup-settings-restore:' + location.pathname + location.search;
    let restoreSetting;
    try {
      restoreSetting = sessionStorage.getItem(settingsRestoreKey);
      sessionStorage.removeItem(settingsRestoreKey);
    } catch {
      // The menu still works when the browser blocks session storage.
    }
    if (enabled) {
      const settingsHeading = document.createElement('h2');
      settingsHeading.textContent = 'Beállítások';
      controls.append(settingsHeading);
      for (const [label, checked, key, onValue, offValue] of [
        ['Kiadásszűrők engedélyezése', releaseFiltersEnabled, releaseFiltersKey, true, false],
        ['Tiltólista engedélyezése', blocklistEnabled, blocklistEnabledKey, true, false],
        ['Borító nélküli találatok elrejtése', GM_getValue(hideCoverlessKey, false), hideCoverlessKey, true, false],
        ['Reklámok és felhívások elrejtése', hideAds, hideAdsKey, true, false],
      ]) {
        const field = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = checked;
        input.addEventListener('change', () => {
          GM_setValue(key, input.checked ? onValue : offValue);
          try {
            sessionStorage.setItem(settingsRestoreKey, key);
          } catch {
            // Reload even if the menu state cannot be restored.
          }
          location.reload();
        });
        if (key === restoreSetting && performance.getEntriesByType('navigation')[0]?.type === 'reload') {
          requestAnimationFrame(() => {
            if (!panel.isConnected) return;
            setOpen(true);
            panel.getAnimations().forEach(animation => animation.finish());
            input.focus({ preventScroll: true });
          });
        }
        field.append(input, label);
        controls.append(field);
      }
    }
    const support = document.createElement('a');
    support.className = 'makeup-support-link';
    support.href = 'https://ko-fi.com/archttila';
    support.target = '_blank';
    support.rel = 'noopener noreferrer';
    support.innerHTML = icon('<path d="M4 9h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 10h2a2 2 0 0 1 0 4h-2M3 21h16M8 3v3m5-3v3"/>') +
      '<span>Fejlesztés támogatása</span>';
    support.setAttribute('aria-haspopup', 'dialog');
    support.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !HTMLDialogElement.prototype.showModal) return;
      event.preventDefault();
      setOpen(false);
      const dialog = document.createElement('dialog');
      dialog.className = 'makeup-support-dialog';
      dialog.dataset.makeupOptionsTheme = theme;
      dialog.setAttribute('aria-labelledby', 'makeup-support-title');
      dialog.innerHTML = '<div class="makeup-support-header"><h2 id="makeup-support-title">Fejlesztés támogatása</h2><form method="dialog"><button class="makeup-toggle" autofocus>Bezárás</button></form></div>';
      const directLink = support.cloneNode(false);
      directLink.removeAttribute('aria-haspopup');
      directLink.removeAttribute('class');
      directLink.textContent = 'Megnyitás a Ko-fi oldalán';
      const frame = document.createElement('iframe');
      frame.title = 'Ko-fi támogatási űrlap';
      frame.referrerPolicy = 'no-referrer';
      frame.src = support.href + '/?hidefeed=true&widget=true&embed=true';
      dialog.append(frame, directLink);
      let pointerStartedOnBackdrop = false;
      const isBackdrop = event => {
        if (event.target !== dialog) return false;
        const bounds = dialog.getBoundingClientRect();
        return event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom;
      };
      dialog.addEventListener('pointerdown', event => {
        pointerStartedOnBackdrop = isBackdrop(event);
      });
      dialog.addEventListener('click', event => {
        if (pointerStartedOnBackdrop && isBackdrop(event)) dialog.close();
      });
      dialog.addEventListener('close', () => {
        dialog.remove();
        trigger.focus();
      }, { once: true });
      document.body.append(dialog);
      dialog.showModal();
    });
    const supportSection = document.createElement('div');
    supportSection.className = 'makeup-support-section';
    supportSection.append(support);
    controls.append(supportSection);
    panel.append(controls, preview);
    options.append(trigger, panel);
    headerControl = options;
  }
  if (theme) headerControl.dataset.makeupOptionsTheme = theme;
  if (isSpooky && infoBar) {
    headerControl.classList.add('makeup-spooky-header-options');
    infoBar.append(headerControl);
  } else if (spookyHeading) {
    headerControl.classList.add('makeup-spooky-options');
    spookyHeading.append(headerControl);
  } else if (infoBar && theme === 'brutecore') {
    headerControl.classList.add('makeup-info-options');
    infoBar.prepend(headerControl);
  } else if (header) {
    header.append(headerControl);
  } else {
    document.getElementById('main_all').prepend(headerControl);
  }

  if (!infoBar && !enabled && theme === 'brutecore' && header) {
    const content = document.getElementById('main_tartalom') || document.getElementById('main_all');
    const alignOptions = () => {
      const headerRight = header.getBoundingClientRect().right;
      const contentRight = content.getBoundingClientRect().right;
      headerControl.style.right = Math.max(8, headerRight - contentRight + 8) + 'px';
    };
    const observer = new ResizeObserver(alignOptions);
    observer.observe(header);
    observer.observe(content);
    window.addEventListener('resize', alignOptions);
    alignOptions();
  }

  if (!enabled) return;

  const isDefaultTheme = theme === 'default' || theme === 'ncold' || theme === 'nspring' || theme === 'xmas';

  if (isDetails) collapseThankYouList();
  if (!theme) return;

  const $list = isTorrents ? $('.box_torrent_all').first() : $();
  const $originalRows = $list.children('.box_torrent');

  const detailLink = 'a[href*="torrents.php?action=details"][title]';

  document.body.classList.add(isSpooky ? 'makeup-spooky' : 'makeup-wide');
  if (location.pathname === '/helpdesk.php') document.body.classList.add('makeup-helpdesk');
  if (location.pathname === '/profile.php') document.body.classList.add('makeup-profile');
  if (isDetails) document.body.classList.add('makeup-details');
  else if ($originalRows.length) document.body.classList.add('makeup-list');
  else document.body.classList.add('makeup-site-page');
  if (theme === 'xmas') document.body.classList.add('makeup-xmas');
  if (theme === 'brutecore') document.body.classList.add('makeup-brutecore');
  if (isDefaultTheme) document.body.classList.add('makeup-default');
  if (isSpooky && spookySitePages.includes(location.pathname)) document.body.classList.add('makeup-spooky-site');
  if (isSpooky && isRequests) document.body.classList.add('makeup-spooky-requests');
  if (isDefaultTheme || isSpooky) {
    if (isForum) document.body.classList.add('makeup-forum');
    if (isRequests && params.get('action') === 'details') {
      document.body.classList.add('makeup-request-details');
    }
  }

  if (location.pathname === '/upload.php') document.body.classList.add('makeup-upload');
  if (isDefaultTheme && ['/helpdesk.php', '/users.php', '/upload.php'].includes(location.pathname)) {
    document.body.classList.add('makeup-native-footer-height');
  }

  const style = document.createElement('style');
  style.textContent = `
    .makeup-upload #main_tartalom table:has(> tbody > tr > .feltoltes_doboz) {
      width: 100%;
    }
    .makeup-upload #main_tartalom :is(#torrent_nev, #hasonlo_torrentek) {
      box-sizing: border-box;
      width: min(100%, 508px) !important;
    }
    .makeup-upload #main_tartalom #hasonlo_torrentek > * {
      box-sizing: border-box;
      max-width: 100%;
    }
    .makeup-upload #main_tartalom .feltoltes_lapoz {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 5px;
      width: auto;
      height: auto;
      min-height: 33px;
      margin: 30px auto 0;
    }
    .makeup-upload #main_tartalom .feltoltes_lapoz > :is(.upload_back, .upload_backin, .upload_next, .upload_nextin) {
      margin-inline: 0;
    }
    .makeup-list, .makeup-details {
      --makeup-cover: clamp(72px, 10vw, 128px);
      --makeup-type: 58px;
      --makeup-columns: minmax(0, 1fr) clamp(65px, 8vw, 100px)
                        clamp(55px, 7vw, 88px) repeat(3, clamp(22px, 4vw, 42px));
    }
    .makeup-wide {
      --makeup-site-width: 1160px;
      --makeup-site-gutter: 16px;
    }
    .makeup-wide :is(#container, #container_in) {
      width: 100%;
      table-layout: fixed;
      background-position: center top;
    }
    .makeup-wide #fej_fejlec {
      max-width: 100%;
    }
    .makeup-wide #main {
      background-position: center top;
    }
    .makeup-wide :is(#main_all, #menu_all, #infosav, #footer) {
      box-sizing: border-box;
      width: calc(100% - 2 * var(--makeup-site-gutter));
      max-width: var(--makeup-site-width);
      margin-inline: auto;
    }
    .makeup-default {
      /* The default frame has two 32 px edges in a 982 px texture. */
      --makeup-site-gutter: min(3.259vw, 40.44px);
    }
    .makeup-default:is(.makeup-list, .makeup-details) {
      --makeup-type: 54px;
    }
    .makeup-default.makeup-list .makeup-has-covers .makeup-group {
      padding-top: 3px;
    }
    .makeup-default.makeup-list .makeup-cover {
      min-width: 0;
      padding: 0 2px 3px;
    }
    .makeup-default.makeup-list .makeup-cover img:not([hidden]) {
      box-sizing: border-box;
      margin-bottom: 0;
      border: 1px solid #828282;
    }
    .makeup-default #container {
      max-width: calc(var(--makeup-site-width) + 2 * var(--makeup-site-gutter));
      background-size: 100% auto;
    }
    .makeup-xmas {
      --makeup-site-gutter: min(2.4vw, 23px);
      --makeup-request-border: #3b593b;
      --makeup-request-icon: #224622;
      --makeup-request-icon-alt: #244c24;
      /* The original red surround extends 1397 px from each edge of the green frame. */
      --makeup-xmas-surround-offset: calc(var(--makeup-site-width) / 2 + var(--makeup-site-gutter) + 698.5px);
      background:
        url("https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/theme/default/images/xmas-surround-left.png")
          calc(50% - var(--makeup-xmas-surround-offset)) top repeat-y,
        url("https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/theme/default/images/xmas-surround-right.png")
          calc(50% + var(--makeup-xmas-surround-offset)) top repeat-y,
        url("https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/theme/default/images/xmas-page-tile.png")
          center top repeat;
    }
    .makeup-xmas #container {
      background:
        url("https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/theme/default/images/xmas-frame-left.png")
          left top / var(--makeup-site-gutter) 54px repeat-y,
        url("https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/theme/default/images/xmas-frame-right.png")
          right top / var(--makeup-site-gutter) 54px repeat-y,
        #173f17;
    }
    .makeup-default #main {
      background-size: 100% auto;
    }
    .makeup-default :is(#fej_csik_felso, #fej_fejlec, #menu_bg) {
      width: calc(100% - 2 * var(--makeup-site-gutter));
      max-width: var(--makeup-site-width);
      background-size: 100% 100%;
    }
    .makeup-default #fej_fejlec {
      height: auto;
      aspect-ratio: 918 / 132;
      background-repeat: no-repeat;
    }
    .makeup-default #menu_bg #menu_all {
      width: 100%;
    }
    .makeup-xmas :is(#fej_csik_felso, #menu_bg, #footer) {
      position: relative;
      isolation: isolate;
      background-image: none;
    }
    .makeup-xmas #fej_csik_felso {
      --makeup-xmas-strip: url("https://static.ncore.pro/styles/xmas/fej_csik_felso.png");
      --makeup-xmas-strip-slice: 43;
      --makeup-xmas-strip-height: 9px;
    }
    .makeup-xmas #menu_bg {
      --makeup-xmas-strip: url("https://static.ncore.pro/styles/xmas/menu_bg.png");
      --makeup-xmas-strip-slice: 44;
      --makeup-xmas-strip-height: 29px;
    }
    .makeup-xmas #footer {
      --makeup-xmas-strip: url("https://static.ncore.pro/styles/xmas/footer_bg.png");
      --makeup-xmas-strip-slice: 43;
      --makeup-xmas-strip-height: 28px;
    }
    .makeup-xmas :is(#fej_csik_felso, #menu_bg, #footer)::before {
      content: '';
      position: absolute;
      inset-block-start: 0;
      --makeup-xmas-strip-tail: clamp(0px, (100vw - var(--makeup-site-width)) / 2 - var(--makeup-site-gutter) - 8px, calc((var(--makeup-xmas-strip-slice) - 23) * 1px));
      --makeup-xmas-strip-edge: calc(var(--makeup-site-gutter) + var(--makeup-xmas-strip-tail));
      inset-inline: calc(-1 * var(--makeup-xmas-strip-edge));
      height: var(--makeup-xmas-strip-height);
      z-index: -1;
      pointer-events: none;
      border-image: var(--makeup-xmas-strip) 0 var(--makeup-xmas-strip-slice) fill / 0 var(--makeup-xmas-strip-edge);
    }
    .makeup-default #infosav {
      background-size: 100% 100%;
    }
    .makeup-default #main_tartalom :is(.fobox_fej, .fobox_fej_alone, .lista_fej, .commentbox_fej, .box_forumtopic_all_fej) {
      background-repeat: no-repeat;
      background-size: 100% 100%;
    }
    .makeup-default #main_tartalom :is(.fobox_fej, .fobox_fej_alone, .lista_fej:not(.makeup-browser-header)) {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      height: auto;
      min-height: 23px;
      padding-block: 3px;
    }
    .makeup-default:not(.makeup-native-footer-height) :is(#container, #container_in, #div_body) {
      height: auto;
    }
    .makeup-request-details #main {
      min-height: 0;
    }
    .makeup-default #div_body {
      background-size: calc(100% - 2 * var(--makeup-site-gutter)) auto;
    }
    .makeup-default #div_body_space {
      height: 36px;
    }
    .makeup-default #footer {
      padding-left: 0;
      background-size: 100% 100%;
    }
    .makeup-wide :is(#menu_all, #footer) {
      display: flex;
    }
    .makeup-wide #menu_center {
      box-sizing: border-box;
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      justify-content: space-between;
      width: auto;
      height: auto;
      min-width: 0;
    }
    .makeup-wide #menu_center .menu_text {
      flex-shrink: 0;
    }
    .makeup-wide #infosav {
      display: flex;
    }
    .makeup-wide .infosav_c {
      display: flex;
      flex: 1;
      justify-content: space-between;
      min-width: 0;
    }
    .makeup-wide #infosav_adatok {
      width: auto;
    }
    .makeup-wide #infosav_extra {
      flex-shrink: 0;
    }
    .makeup-wide #footer_center {
      flex: 1;
      min-width: 0;
    }
    .makeup-site-page #main_tartalom :is(.fobox_all, .fobox_all_alone, .lista_all, .box_forumtopic_all, .commentbox_all, #profile_top) {
      box-sizing: border-box;
      width: 100%;
    }
    .makeup-site-page #main_tartalom :is(.fobox_all, .fobox_all_alone, .lista_all, .box_forumtopic_all, .commentbox_all)
        > :is(.fobox_fej, .fobox_fej_alone, .fobox_fej_t, .fobox_fej_b, .fobox_tartalom_t,
              .fobox_tartalom, .fobox_tartalom_alone, .fobox_lab, .fobox_lab_minimal,
              .lista_fej, .lista_fej_t, .lista_fej_b, .lista_lab, .box_forumtopic_all_fej,
              .forum_fobox_lab, .commentbox_fej, .commentbox_tartalom,
              .box_alcimek_all, .box_forum_all, .box_keresek_all, .box_toplista_all) {
      box-sizing: border-box;
      width: 100%;
    }
    .makeup-helpdesk #main_tartalom :is(.fobox_fej, .fobox_fej_alone, .commentbox_fej, .userbox_fej, .lista_mini_fej) {
      background-repeat: no-repeat !important;
      background-size: 100% 100% !important;
    }
    .makeup-helpdesk #main_tartalom :is(.commentbox_fej, .commentbox_lab) {
      display: flex;
      align-items: center;
      height: auto;
      min-height: 34px;
      padding: 4px 15px;
    }
    .makeup-xmas.makeup-helpdesk form[name="helpdesk"] :is(select, .hsz_iconok, .hsz_textarea, .textarea_fancy) {
      box-sizing: border-box;
      max-width: 100%;
    }
    .makeup-xmas.makeup-helpdesk form[name="helpdesk"] .hsz_iconok {
      overflow-x: auto;
    }
    .makeup-xmas.makeup-helpdesk form[name="helpdesk"] .hsz_textarea {
      background-size: 100% 100%;
    }
    .makeup-xmas.makeup-request-details :is(.keres_hatter, .keres_nev) {
      max-width: 100%;
      overflow-wrap: anywhere;
    }
    .makeup-xmas.makeup-site-page .box_torrent_keresek:has(.box_nev_keres) > .box_alap_img {
      margin-block: 0;
      border-inline: 0;
    }
    .makeup-xmas.makeup-site-page #main_tartalom .feltoltes_doboz {
      width: clamp(110px, 20%, 180px);
    }
    .makeup-xmas.makeup-site-page #main_tartalom .feltoltes_box > input.beviteliMezo[type="text"] {
      box-sizing: border-box;
      width: min(100%, 508px);
    }
    .makeup-xmas.makeup-site-page #main_tartalom .feltoltes_box :is(textarea, select, iframe) {
      box-sizing: border-box;
      max-width: 100%;
    }
    .makeup-xmas.makeup-site-page #main_tartalom :is(.box_alcimek_all:has(.box_users_varos), .box_felhasznalok:has(.box_telepules)) {
      box-sizing: border-box;
      width: auto;
      height: auto;
      margin-inline: 5px;
    }
    .makeup-xmas.makeup-site-page :is(.box_alcimek_all:has(.box_users_varos),
        .box_felhasznalok :is(.box_nagy_users, .box_nagy2_users):has(.box_telepules)) {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      align-items: center;
    }
    .makeup-xmas.makeup-site-page .box_alcimek_all:has(.box_users_varos) > div {
      box-sizing: border-box;
      width: auto;
      height: auto;
      margin: 0;
    }
    .makeup-xmas.makeup-site-page .box_alcimek_all:has(.box_users_varos) .alcim {
      width: 100%;
      table-layout: fixed;
    }
    .makeup-xmas.makeup-site-page .box_alcimek_all:has(.box_users_varos) .alcim :is(td:first-child, td:last-child) {
      display: none;
    }
    .makeup-xmas.makeup-site-page .box_alcimek_all:has(.box_users_varos) .alcim td:nth-child(2) > div {
      width: auto;
      overflow-wrap: anywhere;
    }
    .makeup-xmas.makeup-site-page .box_felhasznalok :is(.box_nagy_users, .box_nagy2_users):has(.box_telepules) {
      float: none;
      width: 100%;
      height: auto;
      min-height: 34px;
    }
    .makeup-xmas.makeup-site-page .box_felhasznalok :is(.box_nev_users, .box_rang, .box_regtime, .box_lastvisit, .box_telepules) {
      width: auto;
      min-width: 0;
      margin: 0;
      padding: 4px 6px;
      overflow-wrap: anywhere;
    }
    .makeup-xmas.makeup-site-page .box_felhasznalok:has(.box_telepules) .users_box_sepa {
      display: none;
    }
    .makeup-profile #profile_top {
      display: flex;
      box-sizing: border-box;
      width: 100%;
      height: auto;
      min-height: 32px;
    }
    .makeup-default.makeup-profile #profile_top {
      display: block;
      min-height: 24px;
      padding: 4px 8px;
      line-height: 14px;
      overflow-wrap: anywhere;
    }
    .makeup-profile #profile_top .profile_top_c {
      flex: 1;
      min-width: 0;
      height: auto;
      width: auto;
      padding-inline: 8px;
      overflow-wrap: anywhere;
    }
    .makeup-profile #profil_right {
      --makeup-profile-stats: minmax(0, 1fr) repeat(5, clamp(46px, 7vw, 75px));
      display: flow-root;
      float: none;
      width: auto;
    }
    .makeup-profile #profil_right :is(.lista_mini_all, .profile_torrent_lenyilo_middle) {
      box-sizing: border-box;
      width: 100% !important;
    }
    .makeup-profile #profil_right :is(.lista_mini_fej, .userbox_fej) {
      background-repeat: no-repeat !important;
      background-size: 100% 100% !important;
    }
    .makeup-profile #profil_right :is(.box_alcimek_all, .box_alcimek_all_mini):has(.box_profil_arany),
    .makeup-profile #profil_right :is(.box_torrent_mini, .box_torrent_mini2):has(.box_profil_arany2) {
      display: grid;
      grid-template-columns: 58px var(--makeup-profile-stats);
      box-sizing: border-box;
      width: 100%;
      height: auto;
    }
    .makeup-profile #profil_right :is(.box_alcimek_all, .box_alcimek_all_mini):has(.box_profil_arany) > div {
      box-sizing: border-box;
      min-width: 0;
      margin: 0;
    }
    .makeup-profile #profil_right :is(.box_alcimek_all, .box_alcimek_all_mini):has(.box_profil_arany) .alcim {
      width: 100%;
      table-layout: fixed;
    }
    .makeup-profile #profil_right :is(.box_alcimek_all, .box_alcimek_all_mini):has(.box_profil_arany) .alcim
        :is(td:first-child, td:last-child) {
      width: 8px;
    }
    .makeup-profile #profil_right :is(.box_alcimek_all, .box_alcimek_all_mini):has(.box_profil_arany) .alcim td:nth-child(2) > div {
      width: auto;
      overflow-wrap: anywhere;
    }
    .makeup-profile #profil_right :is(.box_torrent_mini, .box_torrent_mini2):has(.box_profil_arany2) > .box_alap_img {
      position: static;
      box-sizing: border-box;
      grid-column: 1;
      grid-row: 1;
      align-self: center;
      height: auto;
      margin: 0;
      padding: 2px;
      text-align: center;
    }
    .makeup-profile #profil_right .box_nagy_mini:has(.box_profil_arany2) {
      display: grid;
      grid-column: 2 / -1;
      grid-row: 1;
      grid-template-columns: var(--makeup-profile-stats);
      align-items: center;
      box-sizing: border-box;
      width: auto;
      height: auto;
      min-height: 34px;
      margin: 0;
      padding: 0;
      border-inline-width: 0;
    }
    .makeup-profile #profil_right .box_nagy_mini:has(.box_profil_arany2) > div:not(.users_box_sepa),
    .makeup-profile #profil_right .box_nagy_mini:has(.box_profil_arany2) :is(.torrent_txt_mini, .torrent_txt_mini2) {
      width: auto;
      min-width: 0;
      margin: 0;
      padding: 4px 5px;
      overflow-wrap: anywhere;
      white-space: normal;
    }
    .makeup-profile #profil_right .box_nagy_mini:has(.box_profil_arany2) :is(.torrent_txt_mini, .torrent_txt_mini2) :is(a, nobr) {
      overflow-wrap: anywhere;
      white-space: normal;
    }
    @media (max-width: 700px) {
      .makeup-profile #profil_left {
        float: none;
        max-width: 100%;
        margin: 0 auto 12px;
      }
    }
    .makeup-site-page {
      --makeup-request-columns: minmax(0, 1fr) 64px 60px 82px 90px 100px 100px;
      --makeup-forum-columns: minmax(0, 1fr) 80px 80px clamp(180px, 23vw, 290px);
    }
    .makeup-site-page .box_alcimek_all:has(.box_keres_nev),
    .makeup-site-page .box_torrent_keresek:has(.box_nev_keres) {
      display: grid;
      grid-template-columns: 58px var(--makeup-request-columns);
    }
    .makeup-default.makeup-site-page .box_alcimek_all:has(.box_keres_nev),
    .makeup-default.makeup-site-page .box_torrent_keresek:has(.box_nev_keres) {
      grid-template-columns: 54px var(--makeup-request-columns);
    }
    .makeup-default.makeup-site-page .box_alcimek_all:has(.box_keres_nev) + .box_keresek_all {
      margin-top: 2px;
    }
    .makeup-default.makeup-site-page .box_alcimek_all:has(.box_keres_nev) .alcim td:nth-child(2) > div {
      box-sizing: border-box;
      width: auto;
      height: auto;
      min-height: 20px;
      padding-block: 3px;
      line-height: 14px;
      overflow-wrap: anywhere;
    }
    .makeup-default.makeup-site-page .box_torrent_keresek:has(.box_nev_keres) {
      border-block: 1px solid var(--makeup-request-border, #828282);
    }
    .makeup-default.makeup-site-page .box_torrent_keresek > :is(.box_nagy, .box_nagy2):has(.box_nev_keres) {
      border: 0;
      box-shadow: inset -1px 0 var(--makeup-request-border, #828282);
    }
    .makeup-default.makeup-site-page .box_torrent_keresek > :is(.box_nagy, .box_nagy2):has(.box_nev_keres) > .users_box_sepa {
      display: none;
    }
    .makeup-default.makeup-site-page .box_torrent_keresek:has(.box_nev_keres) > .box_alap_img {
      display: grid;
      place-items: center;
      align-self: stretch;
      border-block: 0;
      background-color: var(--makeup-request-icon, #616161);
    }
    .makeup-default.makeup-site-page .box_torrent_keresek:has(> .box_nagy2 > .box_nev_keres) > .box_alap_img {
      background-color: var(--makeup-request-icon-alt, #545454);
    }
    .makeup-default.makeup-site-page .box_torrent_keresek > .box_alap_img img {
      display: block;
      max-width: 100%;
    }
    .makeup-site-page .box_alcimek_all:has(.box_forum_tema):not(:has(.box_forum_indito)),
    .makeup-site-page .box_forum:has(.box_forum_tema_txt) {
      display: grid;
      grid-template-columns: 50px var(--makeup-forum-columns);
    }
    .makeup-site-page :is(.box_torrent_keresek:has(.box_nev_keres), .box_forum:has(.box_forum_tema_txt)) {
      box-sizing: border-box;
      width: 100%;
      height: auto;
      min-height: 41px;
    }
    .makeup-site-page .box_torrent_keresek > :is(.box_nagy, .box_nagy2):has(.box_nev_keres),
    .makeup-site-page .box_forum > :is(.box_nagy_forum_right, .box_nagy2_forum_right) {
      display: grid;
      grid-column: 2 / -1;
      grid-row: 1;
      align-items: center;
      box-sizing: border-box;
      min-width: 0;
      width: auto;
      height: auto;
      margin: 0;
      padding: 0;
      border-inline-width: 0;
      transition-property: background-color, border-color;
    }
    .makeup-site-page .box_torrent_keresek > :is(.box_nagy, .box_nagy2):has(.box_nev_keres) {
      grid-template-columns: var(--makeup-request-columns);
    }
    .makeup-site-page .box_forum > :is(.box_nagy_forum_right, .box_nagy2_forum_right) {
      grid-template-columns: var(--makeup-forum-columns);
    }
    .makeup-site-page .box_torrent_keresek:has(.box_nev_keres) > .box_alap_img,
    .makeup-site-page .box_forum:has(.box_forum_tema_txt) > :is(.box_nagy_forum_left, .box_nagy2_forum_left) {
      position: static;
      grid-column: 1;
      grid-row: 1;
      box-sizing: border-box;
      width: auto;
      margin: 0;
    }
    .makeup-site-page .box_torrent_keresek:has(.box_nev_keres) > .box_alap_img {
      align-self: center;
      height: auto;
      text-align: center;
    }
    .makeup-site-page :is(.box_nev_keres, .box_kerve_keres, .box_pont_keres, .box_teljesitve_keres,
        .box_feltolto_keres, .box_ideje_keres, .box_kerte_keres, .box_forum_tema_txt,
        .box_forum_temak_txt, .box_forum_szoltak_txt, .box_forum_utolso_txt) {
      box-sizing: border-box;
      min-width: 0;
      width: auto;
      height: auto;
      margin: 0;
      padding: 4px 6px;
      overflow-wrap: anywhere;
    }
    .makeup-site-page .box_alcimek_all:is(:has(.box_keres_nev), :has(.box_forum_tema):not(:has(.box_forum_indito))) {
      width: 100%;
      height: auto;
    }
    .makeup-site-page .box_alcimek_all:is(:has(.box_keres_nev), :has(.box_forum_tema):not(:has(.box_forum_indito))) > div {
      box-sizing: border-box;
      min-width: 0;
      margin: 0;
    }
    .makeup-site-page .box_alcimek_all:is(:has(.box_keres_nev), :has(.box_forum_tema):not(:has(.box_forum_indito))) .alcim {
      width: 100%;
      table-layout: fixed;
    }
    .makeup-site-page .box_alcimek_all:is(:has(.box_keres_nev), :has(.box_forum_tema):not(:has(.box_forum_indito))) .alcim :is(td:first-child, td:last-child) {
      width: 8px;
    }
    .makeup-site-page .box_alcimek_all:is(:has(.box_keres_nev), :has(.box_forum_tema):not(:has(.box_forum_indito))) .alcim td:nth-child(2) > div {
      width: auto;
    }
    .makeup-site-page .forum_oldalnev {
      width: auto;
      max-width: 65%;
    }
    .makeup-site-page .forum_kedvencek {
      float: right;
      width: auto;
    }
    .makeup-forum #main_tartalom :is(.fobox_fej, .lista_fej, .commentbox_fej, .box_forumtopic_all_fej) {
      display: flex;
      align-items: center;
      box-sizing: border-box;
      width: 100%;
      height: auto;
      min-height: 23px;
      padding-block: 3px;
      margin-inline: 0;
      background-size: 100% 100%;
    }
    .makeup-forum :is(.fobox_tartalom, .forum_fobox_lab, .hsz_block) {
      display: flow-root;
      overflow-wrap: anywhere;
    }
    .makeup-forum :is(.forum_pager, .forum_newtopic),
    .makeup-forum :is(.forum_oldalnev, .forum_kedvencek) {
      max-width: 100%;
      width: auto;
    }
    .makeup-forum .forum_newtopic {
      float: right;
    }
    .makeup-forum .forum_stuff {
      height: auto;
      min-height: 12px;
    }
    .makeup-forum .box_forum_all {
      width: 100%;
      margin-inline: 0;
    }
    .makeup-forum .box_alcimek_all:has(.box_forum_tema) {
      display: grid;
      grid-template-columns: 50px var(--makeup-forum-columns);
      height: auto;
    }
    .makeup-forum .box_alcimek_all:has(.box_forum_tema) > div {
      min-width: 0;
      margin: 0;
    }
    .makeup-forum .box_alcimek_all:has(.box_forum_tema) .alcim {
      width: 100%;
      table-layout: fixed;
    }
    .makeup-forum .box_alcimek_all:has(.box_forum_tema) .alcim :is(td:first-child, td:last-child) {
      width: 8px;
    }
    .makeup-forum .box_alcimek_all:has(.box_forum_tema) .alcim td:nth-child(2) > div {
      box-sizing: border-box;
      width: auto;
      height: auto;
      min-height: 20px;
      padding-block: 3px;
      line-height: 14px;
      overflow-wrap: anywhere;
    }
    .makeup-forum .box_forum:has(.box_forum_tema_txt) {
      border-block: 1px solid #828282;
    }
    .makeup-forum .box_forum > :is(.box_nagy_forum_left, .box_nagy2_forum_left) {
      display: grid;
      place-items: center;
      height: auto;
      border-block: 0;
    }
    .makeup-forum .box_forum > :is(.box_nagy_forum_left, .box_nagy2_forum_left) > div {
      float: none;
      margin: 0;
    }
    .makeup-forum .box_forum > :is(.box_nagy_forum_right, .box_nagy2_forum_right) {
      border: 0;
      box-shadow: inset -1px 0 #828282;
    }
    .makeup-forum .box_forum_indito_txt {
      box-sizing: border-box;
      width: auto;
      min-width: 0;
      margin: 0;
      padding: 4px 6px;
      overflow-wrap: anywhere;
    }
    .makeup-forum .box_forum_tema_txt2 {
      margin-top: 0;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_bal {
      width: min(168px, 24%);
      margin: 0 10px 0 0;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_jobb_all,
    .makeup-spooky.makeup-details .hsz_jobb_all {
      display: flow-root;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_jobb {
      float: none;
      width: auto;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_jobb_felso_ico {
      margin: 0;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_jobb_felso {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 3px 8px;
      min-height: 31px;
      height: auto;
      box-sizing: border-box;
      padding: 4px 8px;
      margin: 0;
      background-size: 100% 100%;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_jobb_felso_txt {
      flex: 1 1 140px;
      min-width: 0;
      width: auto;
      margin: 0;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_jobb_felso_date {
      margin: 0 0 0 auto;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_jobb_felso_thumbs {
      order: 1;
      margin: 0;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_jobb_comment {
      margin-inline: 0;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) :is(.hsz_avatar_also, .hr_stuff, .hsz_iconok, .hsz_textarea, .textarea_fancy),
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) :is(.hsz_avatar, .hsz_jobb_comment) :is(img, iframe, video) {
      box-sizing: border-box;
      max-width: 100%;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) :is(.hsz_avatar, .hsz_jobb_comment) img {
      height: auto;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hr_stuff {
      width: 100%;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) :is(.hr_stuff, .hsz_avatar_also) {
      background-size: 100% 100%;
    }
    :is(.makeup-forum, .makeup-xmas:where(.makeup-details)) .hsz_iconok {
      overflow-x: auto;
    }
    .makeup-site-page .news_block_left {
      box-sizing: border-box;
      width: 100%;
    }
    .makeup-site-page .news_block_left:has(~ .news_block_right) {
      width: calc(100% - 252px);
    }
    .makeup-site-page .news_block_right {
      box-sizing: border-box;
      float: right;
      width: 218px;
      margin-left: 0;
    }
    .makeup-site-page .news_block_left .news_right2 {
      width: 100%;
    }
    .makeup-site-page .news_block_left .news_right {
      width: calc(100% - 85px);
    }
    .makeup-site-page #wiki_left:has(~ #wiki_right) {
      box-sizing: border-box;
      width: calc(100% - 244px);
      margin-right: 0;
    }
    .makeup-site-page #wiki_right {
      box-sizing: border-box;
      float: right;
      width: 220px;
      margin-left: 0;
    }
    @media (max-width: 1000px) {
      .makeup-wide #menu_all {
        height: auto;
      }
    }
    @media (max-width: 850px) {
      .makeup-site-page {
        --makeup-request-columns: minmax(0, 1fr) 46px 42px 65px 70px 82px 72px;
        --makeup-forum-columns: minmax(0, 1fr) 58px 60px clamp(125px, 25vw, 220px);
      }
    }
    @media (max-width: 720px) {
      .makeup-site-page .news_block_left:has(~ .news_block_right),
      .makeup-site-page :is(.news_block_right, #wiki_left:has(~ #wiki_right), #wiki_right) {
        float: none;
        width: 100%;
      }
    }
    .makeup-list :is(#torrents1, #torrents2), .makeup-list .makeup-browser,
    .makeup-details #main_tartalom > :is(.fobox_all, .fobox_all_alone) {
      width: 100%;
    }
    .makeup-list :is(#torrents1, #torrents2) > :is(.fobox_tartalom, .fobox_fej, .fobox_fej_t, .fobox_fej_b, .fobox_tartalom_t, .fobox_lab),
    .makeup-list .makeup-browser > :is(.lista_fej, .lista_fej_t, .lista_fej_b, .box_alcimek_all, .box_torrent_all, .lista_lab),
    .makeup-details #main_tartalom :is(.fobox_fej, .fobox_fej_t, .fobox_fej_b, .fobox_tartalom_t, .fobox_tartalom, .fobox_tartalom_alone, .fobox_lab) {
      box-sizing: border-box;
      width: 100%;
    }
    .makeup-list #torrents1 table, .makeup-details #main_tartalom img {
      max-width: 100%;
    }
    .makeup-details #main_tartalom :is(.fobox_tartalom, .torrent_leiras) {
      overflow-wrap: anywhere;
    }
    .makeup-details #main_tartalom .torrent_leiras {
      box-sizing: border-box;
      width: 100%;
    }
    .makeup-details :is(.commentbox_all, .commentbox_fej, .commentbox_tartalom) {
      box-sizing: border-box;
      width: 100%;
    }
    .makeup-wide.makeup-details:not(.makeup-default) .commentbox_fej {
      display: flex;
      align-items: center;
      min-height: 22px;
      height: auto;
      padding: 3px 12px;
      background: #303134;
      border-inline-start: 4px solid #84bd00;
    }
    .makeup-xmas #main_tartalom .commentbox_fej {
      display: flex;
      align-items: center;
      min-height: 23px;
      height: auto;
      padding-block: 3px;
    }
    .makeup-default.makeup-details #main_tartalom :is(.hsz_block, .hsz_jobb_all) {
      display: flow-root;
    }
    .makeup-default.makeup-details #main_tartalom :is(.hsz_jobb_all, .hsz_jobb) {
      float: none;
      width: auto;
    }
    .makeup-default.makeup-details #main_tartalom .hsz_jobb_comment {
      overflow-wrap: anywhere;
    }
    .makeup-default.makeup-details #main_tartalom .hsz_block + .hr_stuff {
      width: 100%;
      background-size: 100% 100%;
    }
    .makeup-details:not(.makeup-default) .hsz_jobb_felso {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 2px 12px;
      position: relative;
      box-sizing: border-box;
      width: 100%;
      height: auto;
      min-height: 23px;
      margin: 0 0 10px;
      padding: 3px 6px;
      text-align: left;
    }
    .makeup-details:not(.makeup-default) .hsz_jobb_felso .hsz_jobb_felso_txt {
      width: auto;
      min-width: 0;
      margin: 0;
      overflow-wrap: anywhere;
    }
    .makeup-details:not(.makeup-default) .hsz_jobb_felso .hsz_jobb_felso_date {
      margin: 0 0 0 auto;
    }
    .makeup-details:not(.makeup-default) .hsz_jobb_felso .hsz_jobb_felso_thumbs {
      order: 1;
      margin: 0;
    }
    .makeup-details:not(.makeup-default) .hsz_jobb .hsz_jobb_comment {
      margin-top: 0;
    }
    .makeup-details:not(.makeup-default) .hsz_jobb {
      display: flow-root;
      float: none;
      width: auto;
    }
    .makeup-list .makeup-browser:not(.makeup-has-covers) {
      --makeup-cover: 0px;
      --makeup-uploader: 100px;
    }
    .makeup-list .makeup-browser .box_alcimek_all,
    .makeup-details #otherlist .box_alcimek_all_mini {
      display: grid;
      grid-template-columns: var(--makeup-type) var(--makeup-columns);
      height: auto;
    }
    .makeup-list .makeup-browser .box_alcimek_all {
      grid-template-columns: var(--makeup-type) var(--makeup-columns) var(--makeup-uploader, 0px);
    }
    .makeup-list .makeup-has-covers .box_alcimek_all {
      grid-template-columns: var(--makeup-cover) var(--makeup-type) var(--makeup-columns);
    }
    .makeup-list .makeup-browser .box_alcimek_all > div,
    .makeup-details #otherlist .box_alcimek_all_mini > div {
      box-sizing: border-box;
      min-width: 0;
      margin: 0;
    }
    :is(.makeup-list .makeup-browser .box_alcimek_all, .makeup-details #otherlist) .alcim {
      width: 100%;
      table-layout: fixed;
    }
    :is(.makeup-list .makeup-browser .box_alcimek_all, .makeup-details #otherlist) .alcim :is(td:first-child, td:last-child) {
      width: 8px;
    }
    :is(.makeup-list .makeup-browser .box_alcimek_all, .makeup-details #otherlist .box_alcimek_all_mini) .alcim td:nth-child(2) > div {
      width: auto;
    }
    .makeup-wide-list .makeup-group {
      grid-template-columns: minmax(0, 1fr);
    }
    .makeup-wide-list .makeup-cover {
      display: none;
    }
    .makeup-group {
      display: grid;
      grid-template-columns: var(--makeup-cover) minmax(0, 1fr);
    }
    .makeup-list:not(.makeup-default) .makeup-has-covers .makeup-cover {
      padding-top: 3px;
    }
    .makeup-list:not(.makeup-default, .makeup-spooky) .makeup-has-covers .makeup-entry .box_alap_img {
      align-self: start;
    }
    .makeup-list:not(.makeup-default) .makeup-has-covers .makeup-entry .box_alap_img :is(a, img) {
      display: block;
    }
    .makeup-list:not(.makeup-default) .makeup-has-covers .makeup-entry .box_alap_img > :is(a, img) {
      margin-inline-start: 2px;
    }
    .makeup-cover img:not([hidden]) {
      display: block;
      width: 100%;
      height: auto;
      margin-bottom: 6px;
    }
    .makeup-group[hidden], .makeup-entry[hidden], .makeup-empty[hidden] {
      display: none;
    }
    .makeup-list .makeup-entry > .box_torrent,
    .makeup-details #otherlist :is(.box_torrent_mini, .box_torrent_mini2) {
      display: grid;
      grid-template-columns: var(--makeup-type) minmax(0, 1fr);
      width: 100%;
      height: auto;
      min-height: 34px;
    }
    .makeup-list .makeup-entry :is(.box_nagy, .box_nagy2),
    .makeup-details #otherlist .box_nagy_mini {
      display: grid;
      align-items: center;
      grid-template-columns: var(--makeup-columns);
      box-sizing: border-box;
      padding: 0;
      margin: 0;
      width: auto;
      height: auto;
      min-width: 0;
    }
    .makeup-list .makeup-browser:not(.makeup-has-covers) .makeup-entry :is(.box_nagy, .box_nagy2) {
      grid-template-columns: var(--makeup-columns) var(--makeup-uploader);
    }
    :is(.makeup-list .makeup-entry :is(.box_nagy, .box_nagy2), .makeup-details #otherlist .box_nagy_mini) > div {
      width: auto;
      min-width: 0;
      margin: 0;
      overflow-wrap: anywhere;
    }
    :is(.makeup-list .makeup-entry, .makeup-details #otherlist) .users_box_sepa {
      display: none;
    }
    :is(.makeup-list .makeup-entry, .makeup-details #otherlist) .box_alap_img {
      position: static;
      box-sizing: border-box;
      grid-column: 1;
      grid-row: 1;
      align-self: center;
      height: auto;
      padding: 2px;
      margin: 0;
      text-align: center;
    }
    .makeup-default.makeup-list .makeup-entry > .box_torrent,
    .makeup-default.makeup-details #otherlist :is(.box_torrent_mini, .box_torrent_mini2) {
      box-sizing: border-box;
      border: 1px solid #828282;
    }
    .makeup-default.makeup-list .makeup-entry > .box_torrent > :is(.box_nagy, .box_nagy2),
    .makeup-default.makeup-details #otherlist .box_nagy_mini {
      border: 0;
    }
    .makeup-default :is(.makeup-entry, #otherlist) .box_alap_img {
      display: grid;
      place-items: center;
      align-self: stretch;
      min-width: 0;
      padding-inline: 1px;
      border-width: 0 1px 0 0;
    }
    .makeup-default .makeup-entry .box_alap_img {
      align-items: start;
      background-color: #616161;
    }
    .makeup-default .makeup-entry .box_torrent:has(> .box_nagy2) > .box_alap_img {
      background-color: #545454;
    }
    :is(.makeup-list .makeup-entry, .makeup-details #otherlist) .box_alap_img img {
      max-width: 100%;
      vertical-align: middle;
    }
    .makeup-brutecore.makeup-list .makeup-entry :is(.box_nagy, .box_nagy2) {
      border-right: 2px solid transparent;
    }
    .makeup-brutecore.makeup-list .makeup-entry :is(.box_nagy, .box_nagy2):hover {
      border-right-color: #84bd00;
    }
    .makeup-list .makeup-entry .tabla_szoveg {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 4px 5px;
    }
    .makeup-list .makeup-entry .makeup-status-icons {
      display: flex;
      flex: none;
      align-items: center;
      gap: 4px;
      margin-inline-start: auto;
    }
    .makeup-spooky.makeup-list .makeup-entry :has(> .tabla_szoveg + .makeup-status-icons) {
      display: grid;
      grid-template-columns: minmax(0, 1fr) max-content;
    }
    .makeup-spooky.makeup-list .makeup-entry .tabla_szoveg {
      grid-column: 1;
    }
    .makeup-spooky.makeup-list .makeup-entry .makeup-status-icons {
      grid-column: 2;
      grid-row: 1;
      align-self: center;
      flex-direction: row-reverse;
      min-inline-size: 48px;
      padding-inline-end: 5px;
      margin-inline-start: 0;
    }
    .makeup-spooky.makeup-list .makeup-entry .makeup-status-icons > :not(.torrent_hidden) {
      scale: 0.9;
    }
    .makeup-list .makeup-entry .makeup-status-icons > .torrent_new {
      order: -1;
    }
    .makeup-spooky.makeup-list .makeup-entry .makeup-status-icons > .torrent_new {
      order: 1;
    }
    .makeup-list .makeup-entry .makeup-status-icons > * {
      flex: none;
      margin: 0;
    }
    .makeup-list .makeup-entry :is(.torrent_konyvjelzo, .torrent_konyvjelzo2) {
      flex: none;
      margin: 0;
    }
    .makeup-list .makeup-entry :is(.torrent_txt, .torrent_txt2),
    .makeup-details #otherlist .box_txt_ownfree {
      width: auto;
      min-width: 0;
      margin: 0;
      padding: 4px 5px;
      overflow: visible;
    }
    .makeup-list .makeup-entry :is(.torrent_txt, .torrent_txt2) {
      padding: 0;
    }
    :is(.makeup-list .makeup-entry :is(.torrent_txt, .torrent_txt2), .makeup-details #otherlist .box_txt_ownfree) :is(a, nobr) {
      white-space: normal;
      overflow-wrap: anywhere;
      max-width: 100%;
    }
    :is(.makeup-list .makeup-entry :is(.torrent_txt, .torrent_txt2), .makeup-details #otherlist .box_txt_ownfree) a[href*="action=details"] {
      font-size: 13px;
      line-height: 1.35;
    }
    .makeup-details #otherlist {
      box-sizing: border-box;
    }
    .makeup-details #otherlist :is(.lista_mini_all, .box_torrent_all, .box_alcimek_all_mini, .box_torrent_mini, .box_torrent_mini2),
    .makeup-details #otherlist :has(.lista_mini_all, .box_alcimek_all_mini, .box_torrent_mini, .box_torrent_mini2) {
      box-sizing: border-box;
      width: 100% !important;
      max-width: 100% !important;
      margin-inline: 0 !important;
      padding-inline: 0 !important;
    }
    .makeup-details #otherlist table:not(.alcim) {
      border-spacing: 0 !important;
    }
    .makeup-details #otherlist .lista_mini_fej {
      background-repeat: no-repeat !important;
      background-size: 100% 100% !important;
    }
    .makeup-details #otherlist,
    .makeup-details:not(.makeup-default) .hsz_jobb_felso {
      position: relative;
      left: var(--makeup-panel-offset, 0px);
      right: auto;
      width: var(--makeup-panel-width, 100%) !important;
      max-width: none;
      margin-inline: 0 !important;
    }
    .makeup-details #otherlist :is(.box_nagy_mini, .box_nev_mini_ownfree, .box_txt_ownfree, .box_nev_ownfree) {
      width: auto !important;
    }
    .makeup-details #otherlist .box_nev_ownfree {
      text-align: left;
    }
    .makeup-list .makeup-entry :is(.torrent_lenyilo, .torrent_lenyilo2) {
      margin: 0;
    }
    .makeup-list .makeup-entry :is(.torrent_lenyilo_lehetoseg, .torrent_lenyilo_tartalom, .torrent_leiras, .hr_stuff) {
      box-sizing: border-box;
      width: 100%;
    }
    .makeup-list .makeup-entry .torrent_lenyilo_tartalom {
      overflow-x: auto;
    }
    .makeup-list .makeup-entry .torrent_lenyilo_tartalom .banner {
      zoom: 50%;
    }
    .makeup-spooky {
      --makeup-spooky-extra: clamp(0px, calc(100vw - 1007px), 253px);
      --makeup-spooky-panel-width: calc(907px + var(--makeup-spooky-extra));
      /* Match the width of the painted frame to the panels while keeping the artwork's height. */
      background-size: calc(1700px + var(--makeup-spooky-extra) * 1.8743) 1076px;
    }
    .makeup-spooky #main_all {
      width: calc(975px + var(--makeup-spooky-extra));
    }
    .makeup-spooky #main {
      width: calc(973px + var(--makeup-spooky-extra));
    }
    .makeup-spooky #menu_bg {
      width: calc(768px + var(--makeup-spooky-extra) * .847);
      padding-left: calc(135px + var(--makeup-spooky-extra) * .149);
    }
    .makeup-spooky #infosav {
      width: calc(740px + var(--makeup-spooky-extra) * .816);
      padding-left: calc(140px + var(--makeup-spooky-extra) * .154);
    }
    .makeup-spooky #infosav_adatok {
      width: calc(580px + var(--makeup-spooky-extra) * .816);
    }
    .makeup-spooky #footer_bg {
      width: calc(947px + var(--makeup-spooky-extra));
      background-size: 100% 100%;
    }
    .makeup-spooky #footer_center {
      width: calc(747px + var(--makeup-spooky-extra));
    }
    .makeup-spooky #main_tartalom :is(.fobox_fej, .fobox_fej_alone, .fobox_lab, .fobox_lab_alone, .commentbox_fej, .commentbox_lab, .lista_fej) {
      background-size: 100% auto;
    }
    .makeup-spooky #main_tartalom :is(.fobox_tartalom, .fobox_tartalom_alone, .commentbox_tartalom) {
      background-size: 100% auto;
    }
    .makeup-spooky-site #main_tartalom {
      width: var(--makeup-spooky-panel-width);
      margin-inline: auto;
    }
    .makeup-spooky-site #main_tartalom > :is(.userbox_all, .lista_mini_all) {
      box-sizing: border-box;
      width: 100%;
    }
    .makeup-spooky-site #main_tartalom .feltoltes_doboz {
      width: 180px;
    }
    .makeup-spooky-site #main_tartalom .feltoltes_box > input.beviteliMezo[type="text"] {
      box-sizing: border-box;
      width: min(100%, 508px);
    }
    .makeup-spooky-site #main_tartalom .feltoltes_box :is(textarea, select, iframe) {
      box-sizing: border-box;
      max-width: 100%;
    }
    .makeup-spooky-site #main_tartalom :is(.box_alcimek_all:has(.box_users_varos), .box_felhasznalok:has(.box_telepules)) {
      box-sizing: border-box;
      width: auto;
      height: auto;
      margin-inline: 5px;
    }
    .makeup-spooky-site :is(.box_alcimek_all:has(.box_users_varos),
        .box_felhasznalok :is(.box_nagy_users, .box_nagy2_users):has(.box_telepules)) {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      align-items: center;
    }
    .makeup-spooky-site .box_alcimek_all:has(.box_users_varos) > div {
      box-sizing: border-box;
      width: auto;
      height: auto;
      margin: 0;
    }
    .makeup-spooky-site .box_alcimek_all:has(.box_users_varos) .alcim {
      width: 100%;
      table-layout: fixed;
    }
    .makeup-spooky-site .box_alcimek_all:has(.box_users_varos) .alcim :is(td:first-child, td:last-child) {
      display: none;
    }
    .makeup-spooky-site .box_alcimek_all:has(.box_users_varos) .alcim td:nth-child(2) > div {
      width: auto;
      overflow-wrap: anywhere;
    }
    .makeup-spooky-site .box_felhasznalok :is(.box_nagy_users, .box_nagy2_users):has(.box_telepules) {
      float: none;
      width: 100%;
      height: auto;
      min-height: 34px;
    }
    .makeup-spooky-site .box_felhasznalok :is(.box_nev_users, .box_rang, .box_regtime, .box_lastvisit, .box_telepules) {
      width: auto;
      min-width: 0;
      margin: 0;
      padding: 4px 6px;
      overflow-wrap: anywhere;
    }
    .makeup-spooky-site .box_felhasznalok:has(.box_telepules) .users_box_sepa {
      display: none;
    }
    .makeup-spooky.makeup-profile #profile_top {
      min-height: 0;
      padding: 5px 10px;
      line-height: 1.4;
    }
    .makeup-spooky.makeup-profile #profile_top .profile_top_c {
      padding-inline: 0;
    }
    .makeup-spooky.makeup-profile #profil1 > .fobox_tartalom:has(> #profil_left + #profil_right) {
      display: grid;
      grid-template-columns: 274px minmax(0, 1fr);
      gap: 20px;
      align-items: start;
      padding: 6px 14px 14px;
    }
    .makeup-spooky.makeup-profile #profil1 :is(#profil_left, #profil_right) {
      float: none;
      width: auto;
      min-width: 0;
      margin: 0;
    }
    .makeup-spooky.makeup-profile #profil_avatar img {
      max-width: 100%;
      height: auto;
    }
    .makeup-spooky.makeup-profile #profil_left .userbox_tartalom_mini:has(> :is(.profil_jobb_elso, .profil_jobb_elso2)) {
      display: grid;
      grid-template-columns: 60px minmax(0, 1fr);
      column-gap: 8px;
      align-items: baseline;
      overflow-wrap: anywhere;
    }
    .makeup-spooky.makeup-profile #profil_left .userbox_tartalom_mini:has(> .profil_jobb_elso2) {
      grid-template-columns: 140px minmax(0, 1fr);
    }
    .makeup-spooky.makeup-profile #profil_left :is(.profil_jobb_elso, .profil_jobb_elso2) {
      float: none;
      width: auto;
    }
    .makeup-spooky.makeup-profile #profil_left .profil_jobb_valaszto {
      grid-column: 1 / -1;
      margin: 3px 0;
    }
    .makeup-spooky.makeup-profile #profil_right :is(.box_alcimek_all, .box_alcimek_all_mini):has(.box_profil_arany),
    .makeup-spooky.makeup-profile #profil_right :is(.box_torrent_mini, .box_torrent_mini2):has(.box_profil_arany2) {
      margin-inline: 0;
    }
    .makeup-spooky.makeup-profile #profil_right .box_alcimek_all_mini:has(.box_profil_arany) > div {
      height: auto;
    }
    .makeup-spooky.makeup-profile #profil_right :is(.box_alcimek_all, .box_alcimek_all_mini):has(.box_profil_arany) .alcim :is(td:first-child, td:last-child),
    .makeup-spooky.makeup-profile #profil_right .box_nagy_mini:has(.box_profil_arany2) > .users_box_sepa {
      display: none;
    }
    .makeup-spooky.makeup-site-page #main_all #main_tartalom :is(.fobox_all, .fobox_all_alone, .lista_all, .commentbox_all) {
      width: var(--makeup-spooky-panel-width);
    }
    .makeup-spooky.makeup-site-page #main_all #main_tartalom .box_forumtopic_all {
      width: calc(var(--makeup-spooky-panel-width) + 15px);
    }
    .makeup-spooky.makeup-site-page #main_tartalom :is(.fobox_fej, .fobox_fej_alone) {
      min-height: 40px;
      background-size: 100% auto;
    }
    .makeup-spooky.makeup-site-page {
      --makeup-forum-columns: minmax(0, 1fr) 78px 92px 245px;
      --makeup-request-columns: minmax(0, 1fr) 76px 60px 86px 104px 104px 90px;
    }
    .makeup-spooky.makeup-forum #main_tartalom :is(.fobox_fej, .lista_fej, .fobox_lab) {
      background-size: 100% 100%;
      background-repeat: no-repeat;
    }
    .makeup-spooky.makeup-forum .lista_all:has(.box_forum_tema) {
      background-color: #000;
    }
    .makeup-spooky.makeup-forum .lista_all:has(.box_forum_tema) > .lista_lab {
      height: 7px;
      background: url(https://static.ncore.pro/styles/spooky/fobox_lab.png) center / 100% 100% no-repeat;
    }
    .makeup-spooky.makeup-forum :is(.box_forum_utolso, .box_forum_utolso_txt) {
      text-align: right;
      padding-inline: 8px;
    }
    .makeup-spooky:is(.makeup-forum, .makeup-details) .hsz_block:has(> .hsz_bal + .hsz_jobb_all) {
      display: grid;
      grid-template-columns: min(160px, 24%) minmax(0, 1fr);
      column-gap: 8px;
      margin-inline: 4px;
      overflow-wrap: anywhere;
      align-items: start;
    }
    .makeup-spooky:is(.makeup-forum, .makeup-details) .hsz_block > .hsz_bal {
      width: 100%;
      margin: 0;
    }
    .makeup-spooky:is(.makeup-forum, .makeup-details) .hsz_jobb_felso {
      min-height: 0;
      padding: 2px 0 6px;
      margin-bottom: 8px;
    }
    .makeup-spooky:is(.makeup-forum, .makeup-details) .hsz_jobb_felso .hsz_jobb_felso_txt {
      flex: 1 1 140px;
    }
    .makeup-spooky:is(.makeup-forum, .makeup-details) .hsz_jobb .hsz_jobb_comment {
      margin-inline: 0;
      margin-top: 0;
    }
    .makeup-spooky:is(.makeup-forum, .makeup-details) :is(.hsz_jobb_edit, .hsz_jobb_edit_last) {
      margin-inline-start: 0;
    }
    .makeup-spooky.makeup-forum form[name="uj_hozzaszolas"] .szerkesztes_box > table,
    .makeup-spooky.makeup-forum form[name="uj_hozzaszolas"] .hsz_textarea {
      width: 100%;
    }
    .makeup-spooky.makeup-forum form[name="uj_hozzaszolas"] .textarea_fancy {
      box-sizing: border-box;
      width: 100%;
      height: 100%;
    }
    .makeup-spooky.makeup-forum form[name="uj_hozzaszolas"] .hsz_iconok_table {
      margin-inline: 0;
    }
    .makeup-spooky.makeup-forum form[name="uj_hozzaszolas"] > center {
      display: flex;
      justify-content: flex-end;
      padding: 14px 5px 4px;
    }
    .makeup-spooky.makeup-forum form[name="uj_hozzaszolas"] > center > br {
      display: none;
    }
    .makeup-spooky.makeup-forum form[name="uj_hozzaszolas"] .g_mehet {
      display: block;
      border: 0;
      padding: 0;
      background-size: 100% 100%;
      background-repeat: no-repeat;
      cursor: pointer;
    }
    .makeup-spooky.makeup-forum .forum_fobox_lab {
      background-size: 100% 100% !important;
      background-repeat: no-repeat !important;
    }
    .makeup-spooky.makeup-forum .box_alcimek_all:has(.box_forum_tema) {
      width: 100%;
      margin-inline: 0;
    }
    .makeup-spooky.makeup-forum .box_alcimek_all:has(.box_forum_tema) > div {
      box-sizing: border-box;
      height: auto;
    }
    .makeup-spooky.makeup-forum .box_alcimek_all:has(.box_forum_tema) .alcim :is(td:first-child, td:last-child) {
      display: none;
    }
    .makeup-spooky.makeup-forum .box_forum:has(.box_forum_tema_txt) {
      margin-inline: 0;
      border-block: 0;
      border-bottom: 1px solid #1f0d03;
    }
    .makeup-spooky.makeup-forum .box_forum > :is(.box_nagy_forum_right, .box_nagy2_forum_right) {
      box-shadow: none;
    }
    .makeup-spooky.makeup-forum .box_forum_tema_txt2,
    .makeup-spooky.makeup-forum .hsz_jobb_felso {
      width: 100%;
    }
    .makeup-spooky-requests #main_tartalom :is(.box_alcimek_all:has(.box_keres_nev), .box_keresek_all) {
      width: auto;
      margin-inline: 5px 3px;
    }
    .makeup-spooky-requests .box_alcimek_all:has(.box_keres_nev) {
      height: auto;
    }
    .makeup-spooky-requests .box_torrent_keresek:has(.box_nev_keres) {
      margin-inline: 0;
    }
    .makeup-spooky-requests .box_torrent_keresek > :is(.box_nagy, .box_nagy2) > .users_box_sepa {
      display: none;
    }
    .makeup-spooky-requests .box_nev_keres .torrent_txt_keres {
      float: none;
      width: auto;
    }
    .makeup-spooky-requests .box_ideje_keres {
      white-space: nowrap;
    }
    .makeup-spooky.makeup-list :is(#torrents1, #torrents2, .makeup-browser),
    .makeup-spooky.makeup-details #main_tartalom > :is(.fobox_all, .fobox_all_alone, .commentbox_all) {
      width: var(--makeup-spooky-panel-width);
    }
    .makeup-spooky :is(#torrents1, #details1, #details2) > .fobox_fej {
      height: 40px;
    }
    .makeup-spooky:is(.makeup-list, .makeup-details) {
      --makeup-cover: calc(96px + var(--makeup-spooky-extra) * 32 / 253);
      --makeup-type: 56px;
      --makeup-columns: minmax(0, 1fr) 83px 76px repeat(3, 36px);
    }
    .makeup-spooky.makeup-details #otherlist .box_alcimek_all_mini > div:first-child .alcim :is(td:first-child, td:last-child) {
      display: none;
    }
    .makeup-spooky.makeup-details #otherlist .box_alcimek_all_mini > div:first-child .alcim {
      white-space: nowrap;
    }
    .makeup-spooky.makeup-details .hsz_avatar img {
      display: block;
      max-width: 100%;
      height: auto;
    }
    .makeup-spooky.makeup-details .hsz_block + .hr_stuff {
      width: 100%;
    }
    .makeup-spooky.makeup-details #main_tartalom .commentbox_tartalom {
      background-repeat: repeat-y;
    }
    .makeup-spooky.makeup-details #main_tartalom :is(.commentbox_fej, .commentbox_lab) {
      background-size: 100% 100%;
      background-repeat: no-repeat;
    }
    .makeup-spooky.makeup-details .torrent_leiras {
      width: 750px;
      max-width: 100%;
    }
    .makeup-spooky.makeup-list .makeup-browser > :is(.box_alcimek_all, .box_torrent_all) {
      width: auto;
    }
    .makeup-spooky.makeup-list #main_tartalom .makeup-has-covers .makeup-cover {
      padding-top: 2px;
    }
    .makeup-spooky.makeup-list .makeup-entry > .box_torrent {
      margin-inline: 0;
    }
    .makeup-spooky.makeup-list .makeup-browser > .lista_fej.makeup-browser-header {
      min-height: 37px;
      padding-inline-start: 70px;
    }
    .makeup-list .makeup-browser > .makeup-browser-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px 12px;
      height: auto;
      min-height: 36px;
      padding: 5px 12px;
    }
    .makeup-browser-title {
      font-weight: 700;
    }
    .makeup-release-feedback:not(:empty) {
      margin: 4px 8px;
      text-align: right;
    }
    .makeup-release-filters {
      margin: 1px 8px 8px;
    }
    .makeup-release-filters summary {
      cursor: pointer;
      width: fit-content;
    }
    .makeup-release-filter-body {
      display: grid;
    }
    .makeup-release-filter-body > div {
      min-height: 0;
      overflow: clip;
    }
    @media (prefers-reduced-motion: no-preference) {
      :is(.makeup-release-filters, .makeup-blocklist-panel details)[open] > .makeup-release-filter-body {
        animation: makeup-open-filters 180ms ease-out;
      }
    }
    @keyframes makeup-open-filters {
      from { grid-template-rows: 0fr; }
      to { grid-template-rows: 1fr; }
    }
    .makeup-release-filter-fields {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      gap: 6px 10px;
      margin-top: 6px;
    }
    .makeup-release-filter-fields select.makeup-button {
      color-scheme: dark;
      appearance: auto;
    }
    .makeup-series-filter-fields {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 10px;
      flex-basis: 100%;
    }
    .makeup-series-filter-fields[hidden] {
      display: none;
    }
    .makeup-release-filter-fields label[hidden] {
      display: none;
    }
    .makeup-release-filter-fields label {
      display: grid;
      gap: 3px;
    }
    .makeup-group-actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }
    .makeup-group-info {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, max-content);
      align-items: center;
      padding-block: 5px;
    }
    .makeup-group-info > .siterank {
      display: flex;
      align-items: baseline;
      margin-inline: 8px 6px;
      gap: 4px;
      min-width: 0;
      max-width: 100%;
      white-space: nowrap;
    }
    .makeup-group-info > .makeup-group-actions {
      grid-column: 2;
      margin-inline: 0 8px;
    }
    .makeup-group-info > .siterank > span[title] {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .makeup-group-info > .siterank > .infolink {
      flex-shrink: 0;
    }
    .makeup-group-actions {
      white-space: nowrap;
      justify-content: flex-end;
    }
    .makeup-list button {
      cursor: pointer;
    }
    .makeup-button {
      color: inherit;
      background: color-mix(in srgb, currentColor 12%, transparent);
      border: 1px solid color-mix(in srgb, currentColor 45%, transparent);
      border-radius: 4px;
      font: inherit;
      font-weight: 700;
      padding: 4px 10px;
    }
    .makeup-hide-split {
      position: relative;
      display: inline-flex;
    }
    .makeup-hide-split > .makeup-button:first-child {
      border-start-end-radius: 0;
      border-end-end-radius: 0;
    }
    .makeup-hide-split > .makeup-button + .makeup-button {
      border-inline-start: 0;
      border-start-start-radius: 0;
      border-end-start-radius: 0;
    }
    .makeup-blocklist-panel {
      position: absolute;
      inset: calc(100% + 4px) 0 auto auto;
      z-index: 20;
      box-sizing: border-box;
      width: min(390px, 85vw);
      max-height: 55vh;
      overflow: auto;
      padding: 10px;
      color: inherit;
      background: var(--makeup-options-panel, #252525);
      border: 1px solid color-mix(in srgb, currentColor 45%, transparent);
      border-radius: 4px;
    }
    .makeup-blocklist-panel:not([hidden]) {
      display: flex;
      flex-direction: column;
    }
    .makeup-blocklist-search {
      box-sizing: border-box;
      width: 100%;
      padding: 4px 6px;
      margin-bottom: 6px;
      color: inherit;
      background: transparent;
      border: 1px solid color-mix(in srgb, currentColor 45%, transparent);
    }
    .makeup-blocklist-panel ul {
      min-height: 0;
      max-height: 32vh;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 0;
      margin: 0 0 8px;
      list-style: none;
    }
    .makeup-blocklist-panel li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-block: 4px;
      overflow-wrap: anywhere;
    }
    .makeup-blocklist-panel li > span {
      min-width: 0;
      white-space: normal;
    }
    .makeup-blocklist-panel li > button {
      flex-shrink: 0;
      white-space: nowrap;
    }
    .makeup-blocklist-panel li[hidden] {
      display: none;
    }
    .makeup-blocklist-panel details {
      flex-shrink: 0;
    }
    .makeup-blocklist-panel textarea {
      box-sizing: border-box;
      display: block;
      width: 100%;
      margin-block: 6px;
      color: inherit;
      background: transparent;
    }
    .makeup-blocklist-panel button[type="submit"] {
      display: block;
      margin-inline-start: auto;
    }
    .makeup-blocklist-fallback {
      position: relative;
      text-align: right;
      padding: 4px;
    }
    .makeup-button:hover:not(:disabled),
    .makeup-button[aria-expanded="true"] {
      background: color-mix(in srgb, currentColor 22%, transparent);
    }
    .makeup-group:not(.makeup-filtering) .makeup-disc-hint {
      display: none;
    }
    .makeup-disc-hint {
      flex: none;
      margin-inline: 4px;
      cursor: help;
    }
    .makeup-button.makeup-filter-reset {
      font-size: 0.95em;
      padding: 3px 8px;
    }
    .makeup-button:disabled {
      cursor: default;
      opacity: 0.65;
    }
    .makeup-empty {
      padding: 8px;
    }
  `;
  document.head.append(style);
  if (theme === 'xmas' && document.body.classList.contains('makeup-request-details')) {
    document.querySelectorAll('.keres_nev[title]').forEach(showFullTitle);
  }
  if (theme === 'xmas' && location.pathname === '/requests.php') {
    document.querySelectorAll('.box_nev_keres a[title]').forEach(showFullTitle);
  }
  if (!isTorrents || (!isDetails && !$originalRows.length)) return;

  function showFullTitle(link) {
    if (!link.title) return;
    const label = link.querySelector('nobr') || link;
    if (link.title !== label.textContent.trim()) label.textContent = link.title;
  }

  if (isDetails) {
    const otherVersions = document.getElementById('otherlist');
    if (otherVersions) {
      const showOtherTitles = () => otherVersions.querySelectorAll('.box_txt_ownfree ' + detailLink).forEach(showFullTitle);
      showOtherTitles();
      new MutationObserver(showOtherTitles).observe(otherVersions, { childList: true, subtree: true });
    }
    alignDetailPanels(otherVersions);
    return;
  }

  function collapseThankYouList() {
    const thanks = document.getElementById('ncoreKoszonetAjax');
    const panel = thanks?.closest('.torrent_leiras');
    if (!panel) return;

    for (const node of panel.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent = node.textContent.replace(/Akik (?:eddig )?megköszönték:\s*/i, '');
      }
    }
    while (panel.firstElementChild?.matches('br')) panel.firstElementChild.remove();

    const updateList = () => {
      const profiles = thanks.querySelectorAll('a[href*="profile.php?id="]').length;
      if (!profiles) return;

      const list = document.createElement('details');
      list.className = 'makeup-thanks-list';
      const label = document.createElement('summary');
      label.textContent = `Megköszönték (${profiles})`;
      const names = document.createElement('div');
      const button = thanks.querySelector('.g_koszi')?.closest('a');
      const buttonRow = button?.closest('p') || button;
      for (const node of [...thanks.childNodes]) {
        if (node !== buttonRow && !node.contains(buttonRow)) names.append(node);
      }
      list.append(label, names);
      thanks.prepend(list);
    };

    updateList();
    // nCore replaces this container's contents after the native thank-you action.
    const observer = new MutationObserver(() => {
      observer.disconnect();
      updateList();
      observer.observe(thanks, { childList: true });
    });
    observer.observe(thanks, { childList: true });
  }

  function alignDetailPanels(otherVersions) {
    const selector = '.fobox_tartalom, .fobox_tartalom_alone, .commentbox_tartalom';
    const panels = new Map();
    const elements = document.querySelectorAll((isDefaultTheme || isSpooky) ? '#otherlist' : '.hsz_jobb_felso, #otherlist');

    for (const element of elements) {
      let panel = element.closest('#main_tartalom');
      // Use the outer panel even when nCore nests the list inside another content box.
      for (let parent = element.parentElement; parent && parent.id !== 'main_tartalom'; parent = parent.parentElement) {
        if (parent.matches(selector)) panel = parent;
      }
      if (!panel) continue;
      if (!panels.has(panel)) panels.set(panel, []);
      panels.get(panel).push(element);
    }

    function align() {
      const positions = [];
      for (const [panel, children] of panels) {
        const { paddingLeft, paddingRight } = getComputedStyle(panel);
        const leftInset = parseFloat(paddingLeft);
        const left = panel.getBoundingClientRect().left + panel.clientLeft + leftInset;
        const width = panel.clientWidth - leftInset - parseFloat(paddingRight);
        if (width <= 0) continue;
        for (const child of children) positions.push({ child, left, width });
      }
      for (const { child, width } of positions) {
        child.style.setProperty('--makeup-panel-width', width + 'px');
        child.style.removeProperty('--makeup-panel-offset');
      }
      const offsets = positions.map(({ child, left }) => left - child.getBoundingClientRect().left);
      positions.forEach(({ child }, index) => {
        child.style.setProperty('--makeup-panel-offset', offsets[index] + 'px');
      });
    }

    align();
    const observer = new ResizeObserver(align);
    for (const panel of panels.keys()) observer.observe(panel);
    if (otherVersions) observer.observe(otherVersions);
  }

  function torrentId(link) {
    return link?.getAttribute('href')?.match(/[?&]id=(\d+)(?:[&#]|$)/)?.[1];
  }

  const releaseLink = 'a[onclick^="torrent("]';
  const torrentRows = $originalRows.get().map((row) => {
    const $row = $(row);
    const link = row.querySelector(releaseLink);
    return {
      row,
      id: torrentId(link),
      detail: $row.nextUntil('.box_torrent', '.torrent_lenyilo, .torrent_lenyilo2').first()[0],
      imdbId: (($row.find('.infolink').attr('href') || '').match(/\/(ev\d{7}\/\d{4}(?:-\d)?|(?:ch|co|ev|nm|tt)\d{7,})/i) || [])[1]?.toLowerCase() || '',
      cover: (($row.find('img.infobar_ico').attr('onmouseover') || '').match(/'([^']*)'/) || [])[1],
      title: link ? link.title || link.textContent.trim() : '',
      uploaded: Date.parse(($row.find('.box_feltoltve2').html() || '').replace(/<br\s*\/?>/i, 'T')),
    };
  });

  const torrentIds = new Set(torrentRows.map((torrent) => torrent.id));
  const hasCovers = !wideList && torrentRows.some(torrent => torrent.imdbId || torrent.cover);
  const $browser = $list.closest('.lista_all').addClass('makeup-browser').toggleClass('makeup-has-covers', hasCovers).toggleClass('makeup-wide-list', wideList);
  const $headings = $browser.children('.box_alcimek_all');
  if (hasCovers) {
    $headings.prepend(`
      <div class="box_alap">
        <table class="alcim"><tbody><tr>
          <td><div class="alcim_bal"></div></td>
          <td>Borító</td>
          <td><div class="alcim_jobb"></div></td>
        </tr></tbody></table>
      </div>
    `);
    $headings.children('.box_alap_utolso').remove();
    $headings.children('.box_alap').last().removeClass('box_alap').addClass('box_alap_utolso');
  }

  const hideCoverless = GM_getValue(hideCoverlessKey, false);
  const $header = $browser.children('.lista_fej').addClass('makeup-browser-header');
  $header.contents().wrapAll('<span class="makeup-browser-title"></span>');
  const $empty = $('<div class="makeup-empty" hidden>A szűrők az összes itteni találatot elrejtik.</div>');
  const imdbRulePattern = /^((?:ch|co|ev|nm|tt)\d{7,}(?:\/\d{4}(?:-\d)?)?)(?:\s+\((.*)\))?$/i;
  const blocklistKey = 'blocklist';
  let blocklist = blocklistEnabled ? GM_getValue(blocklistKey, '') : '';
  let blockedIds = new Set();
  let blockedKeywords = [];
  let activeBlocklistButton;
  const imdbYearRequests = new Map();
  let imdbYearQueue = Promise.resolve();
  const $blocklistPanel = $(`
    <div class="makeup-blocklist-panel" id="makeup-blocklist-panel" hidden>
      <input class="makeup-blocklist-search" type="search" aria-label="Keresés a tiltólistában" placeholder="Cím, év vagy IMDb-azonosító" hidden>
      <ul></ul>
      <p class="makeup-blocklist-status" role="status"></p>
      <details>
        <summary>Kézi szabályok</summary>
        <div class="makeup-release-filter-body"><div>
          <form>
            <label for="makeup-blocklist-rules">Kulcsszó vagy IMDb-azonosító, soronként egy</label>
            <textarea id="makeup-blocklist-rules" rows="4"></textarea>
            <button type="submit" class="makeup-button">Mentés</button>
          </form>
        </div></div>
      </details>
    </div>
  `);
  const $blocklistFallback = $('<div class="makeup-blocklist-fallback" hidden>');
  if (blocklistEnabled) {
    $blocklistPanel.find('input[type="search"]').on('input', filterBlocklist);
    addBlocklistTrigger($blocklistFallback, 'Tiltólista ▾');
    $blocklistPanel.find('form').on('submit', event => {
      event.preventDefault();
      saveBlocklist($blocklistPanel.find('textarea').val());
    });
    $(document).on('click', event => {
      // A restore click can replace the clicked row before it bubbles to the document.
      if (activeBlocklistButton && !event.originalEvent?.composedPath().includes(activeBlocklistButton.parentElement)
          && !activeBlocklistButton.parentElement.contains(event.target)) closeBlocklist();
    }).on('keydown', event => {
      if (event.key === 'Escape' && activeBlocklistButton) {
        const button = activeBlocklistButton;
        closeBlocklist();
        button.focus();
      }
    });
    readBlocklist();
  }
  const collapsedReleaseLimit = 5;
  const groups = [];
  const failedCovers = new Set();
  let coverRefreshFrame;

  // Preserve the existing group order, including for entries without an IMDb ID.
  const byImdb = new Map();
  for (const torrent of torrentRows) {
    if (!byImdb.has(torrent.imdbId)) byImdb.set(torrent.imdbId, []);
    byImdb.get(torrent.imdbId).push(torrent);
  }

  const orderedGroups = wideList ? torrentRows.map(torrent => [torrent]) : [...byImdb.values()];
  const sortBy = params.get('miszerint');
  if (hasCovers && (!sortBy || sortBy === 'fid') && params.get('hogyan') !== 'ASC') {
    orderedGroups.sort((a, b) => Math.min(...b.map((t) => t.uploaded)) - Math.min(...a.map((t) => t.uploaded)));
  }

  $list.children().detach();
  for (const torrents of orderedGroups) {
    if (torrents[0].imdbId) {
      addGroup(torrents);
    } else {
      for (const torrent of torrents) addGroup([torrent]);
    }
  }
  $list.append($empty);
  if (blocklistEnabled) $list.append($blocklistFallback);
  refreshTorrentList();

  function normalizeTitle(title) {
    return title.normalize('NFD').toLowerCase().replace(/\p{M}+/gu, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  function readBlocklist() {
    blockedIds = new Set();
    blockedKeywords = [];
    for (const line of blocklist.split(/\r?\n/)) {
      const match = line.trim().match(imdbRulePattern);
      if (match) blockedIds.add(match[1].toLowerCase());
      else {
        const keyword = normalizeTitle(line);
        if (keyword) blockedKeywords.push(keyword);
      }
    }
  }

  function saveBlocklist(value) {
    blocklist = value.trim();
    GM_setValue(blocklistKey, blocklist);
    readBlocklist();
    if (activeBlocklistButton) {
      keepFilterPosition(activeBlocklistButton, () => {
        refreshTorrentList();
        if (activeBlocklistButton) renderBlocklist();
      });
    } else {
      refreshTorrentList();
    }
  }

  function renderBlocklist() {
    const $titles = $blocklistPanel.children('ul');
    const scrollTop = $titles.scrollTop();
    $titles.empty();
    for (const line of blocklist.split(/\r?\n/)) {
      const rule = line.trim();
      const match = rule.match(imdbRulePattern);
      if (!match) continue;
      const [, id, savedTitle] = match;
      const savedYear = savedTitle?.match(/^(.*?)(?:,\s*((?:19|20)\d{2})|\s+\(((?:19|20)\d{2})\))$/);
      const group = groups.find(entry => entry.imdbId?.toLowerCase() === id.toLowerCase());
      const title = savedYear?.[1] || savedTitle || group?.blocklistTitle;
      const year = savedYear?.[2] || savedYear?.[3] || group?.blocklistYear;
      const label = title || 'Ismeretlen cím';
      const $label = $('<span>').text(year ? label + ' (' + year + ')' : label);
      const $item = $('<li>').attr('data-imdb-id', id).append($label).appendTo($titles);
      if (!year) lookupBlocklistYear(id).then(imdbYear => {
        if (imdbYear && $label[0].isConnected) {
          $label.text(label + ' (' + imdbYear + ')');
          filterBlocklist();
        }
      });
      $('<button type="button" class="makeup-button">Visszaállítás</button>').appendTo($item).on('click', () => {
        const oldButtons = $titles.find('li:not([hidden]) > button').get();
        const index = oldButtons.indexOf($item.children('button')[0]);
        saveBlocklist(blocklist.split(/\r?\n/).filter(entry => entry.trim() !== rule).join('\n'));
        if (activeBlocklistButton && !$titles.children().length) {
          const trigger = activeBlocklistButton;
          closeBlocklist();
          const focusTarget = trigger.closest('[hidden]')
            ? $list.find('[aria-controls="makeup-blocklist-panel"]:visible')[0]
            : trigger;
          focusTarget?.focus({ preventScroll: true });
          return;
        }
        if (activeBlocklistButton) {
          const buttons = $titles.find('li:not([hidden]) > button').get();
          const search = $blocklistPanel.find('input[type="search"]:not([hidden])')[0];
          (buttons[Math.min(index, buttons.length - 1)] || search || activeBlocklistButton).focus({ preventScroll: true });
        }
      });
    }
    filterBlocklist();
    $titles.scrollTop(scrollTop);
    $blocklistPanel.find('textarea').val(blocklist);
  }

  function lookupBlocklistYear(id) {
    id = id.toLowerCase();
    if (!/^tt\d{7,}$/.test(id) || typeof GM_xmlhttpRequest !== 'function') return Promise.resolve();
    const cacheKey = 'blocklistImdbYear:' + id;
    const cached = GM_getValue(cacheKey, null);
    if (Number.isInteger(cached)) return Promise.resolve(cached);
    if (!imdbYearRequests.has(id)) {
      const request = imdbYearQueue.then(() => new Promise(resolve => {
        GM_xmlhttpRequest({
          method: 'GET',
          url: 'https://v3.sg.media-imdb.com/suggestion/t/' + id + '.json',
          anonymous: true,
          timeout: 5000,
          responseType: 'json',
          onload(response) {
            const matches = response.response?.d;
            const year = response.status === 200 && Array.isArray(matches)
              ? matches.find(entry => entry.id === id)?.y
              : undefined;
            if (Number.isInteger(year) && year >= 1800 && year <= 2100) {
              GM_setValue(cacheKey, year);
              resolve(year);
            } else {
              resolve();
            }
          },
          onerror: () => resolve(),
          ontimeout: () => resolve(),
          onabort: () => resolve(),
        });
      })).catch(() => undefined);
      imdbYearRequests.set(id, request);
      imdbYearQueue = request;
    }
    return imdbYearRequests.get(id);
  }

  function filterBlocklist() {
    const $search = $blocklistPanel.find('input[type="search"]');
    const query = normalizeTitle($search.val());
    const $items = $blocklistPanel.find('li');
    $search.prop('hidden', $items.length < 8 && !$search.val());
    let matches = 0;
    $items.each(function () {
      const match = normalizeTitle(this.firstElementChild.textContent + ' ' + this.dataset.imdbId).includes(query);
      this.hidden = !match;
      if (match) matches++;
    });
    const emptyMessage = blocklist.trim() ? 'Még nincs elrejtett cím.' : 'Üres a tiltólista.';
    $blocklistPanel.children('.makeup-blocklist-status')
      .text($items.length ? 'Nincs találat a tiltólistában.' : emptyMessage)
      .prop('hidden', matches > 0);
  }

  function closeBlocklist() {
    activeBlocklistButton?.setAttribute('aria-expanded', 'false');
    activeBlocklistButton = undefined;
    $blocklistPanel.prop('hidden', true).detach();
    $blocklistPanel.find('input[type="search"]').val('');
    $blocklistPanel.children('ul').scrollTop(0);
    updateBlocklistFallback();
  }

  function addBlocklistTrigger($parent, label) {
    $('<button type="button" class="makeup-button" aria-label="Tiltólista" aria-expanded="false" aria-controls="makeup-blocklist-panel">')
      .text(label).appendTo($parent).on('click', function () {
        const wasOpen = activeBlocklistButton === this;
        closeBlocklist();
        if (wasOpen) return;
        activeBlocklistButton = this;
        this.setAttribute('aria-expanded', 'true');
        renderBlocklist();
        if (!$blocklistPanel.find('li').length) {
          $blocklistPanel.children('details').prop('open', true);
        }
        $blocklistPanel.appendTo($parent).prop('hidden', false);
      });
  }

  function updateBlocklistFallback() {
    const anchoredHere = activeBlocklistButton?.parentElement === $blocklistFallback[0];
    const hasVisibleTrigger = groups.some(group => group.hasBlocklistTrigger && !group.element.hidden);
    $blocklistFallback.prop('hidden', !anchoredHere && (hasVisibleTrigger || !blocklist));
  }

  function usableCover(cover) {
    return cover && !failedCovers.has(cover);
  }

  function refreshTorrentList() {
    let visibleRows = 0;
    let showGroup = false;
    for (const group of groups) {
      const groupCover = group.entries.find((entry) => usableCover(entry.cover))?.cover;
      const hideWithoutCover = hideCoverless && !groupCover;
      const blocked = blockedIds.has(group.imdbId?.toLowerCase());
      const allowedEntries = new Set(hideWithoutCover || blocked ? [] : group.entries.filter(entry =>
        !blockedKeywords.some(keyword => entry.normalizedTitle.includes(keyword))
      ));
      let activeFilters = [];
      if (group.releaseFilters) {
        const previous = group.filterableEntries;
        group.filterableEntries = allowedEntries;
        if (previous?.size !== allowedEntries.size ||
            [...allowedEntries].some(entry => !previous.has(entry))) {
          refreshReleaseFilters(group);
        }
        activeFilters = selectedReleaseFilters(group);
      }
      const filtering = activeFilters.length > 0;
      group.element.classList.toggle('makeup-filtering', filtering);
      const showOtherVersions = filtering || group.showOtherVersions;
      if (group.versionsButton) {
        group.versionsButton.hidden = filtering;
        const expanded = Boolean(showOtherVersions);
        const label = expanded ? 'További kiadások elrejtése' : 'További kiadások';
        if (group.versionsButton.textContent !== label) group.versionsButton.textContent = label;
        group.versionsButton.setAttribute('aria-expanded', String(expanded));
      }
      let eligible = 0;
      let matched = 0;
      let firstCover;
      for (const entry of group.entries) {
        const eligibleEntry = allowedEntries.has(entry) && (showOtherVersions ||
          (!entry.additionalVersion && (!group.versionsButton || eligible < collapsedReleaseLimit)));
        if (eligibleEntry) eligible++;
        entry.element.hidden = !eligibleEntry || !matchesReleaseFilters(entry, activeFilters);
        if (entry.element.hidden) continue;
        matched++;
        const even = visibleRows++ % 2 === 0;
        entry.rowClasses?.toggle('box_nagy', even);
        entry.rowClasses?.toggle('box_nagy2', !even);
        entry.detailClasses?.toggle('torrent_lenyilo2', even);
        entry.detailClasses?.toggle('torrent_lenyilo', !even);
        if (usableCover(entry.cover)) firstCover ||= entry.cover;
      }
      group.element.hidden = !matched && !(group.releaseFilters && eligible);
      showGroup ||= !group.element.hidden;
      if (group.releaseCount) {
        const label = `${matched} / ${eligible} kiadás`;
        if (group.releaseCount.textContent !== label) group.releaseCount.textContent = label;
      }
      if (group.cover) {
        firstCover ||= groupCover;
        if (firstCover && group.cover.getAttribute('src') !== firstCover) group.cover.src = firstCover;
        if (!firstCover) group.cover.removeAttribute('src');
        group.cover.hidden = !firstCover;
      }
    }
    if (blocklistEnabled) {
      updateBlocklistFallback();
      if (activeBlocklistButton?.closest('[hidden]')) closeBlocklist();
    }
    $empty.prop('hidden', showGroup);
  }

  function addGroup(torrents) {
    const first = torrents[0];
    const $group = $('<div class="makeup-group">').appendTo($list);
    const $cover = $('<div class="makeup-cover">').appendTo($group);
    const $content = $('<div>').appendTo($group);
    const $entries = $('<div>').appendTo($content);
    const group = { imdbId: first.imdbId, element: $group[0], entries: [] };
    groups.push(group);

    if (hasCovers && (first.imdbId || first.cover)) {
      group.cover = $('<img alt="" hidden>').appendTo($cover)[0];
      group.cover.addEventListener('error', () => {
        const failed = group.cover.getAttribute('src');
        if (!failed || failedCovers.has(failed)) return;
        failedCovers.add(failed);
        if (!coverRefreshFrame) {
          coverRefreshFrame = requestAnimationFrame(() => {
            coverRefreshFrame = undefined;
            refreshTorrentList();
          });
        }
      });
    }

    const catalogTitle = blocklistEnabled && first.imdbId && torrents.map(({ row }) => row.querySelector('.siterank span[title]')?.title.trim()).find(Boolean);
    const $rank = first.imdbId && !wideList ? $(first.row).find('.siterank').first().detach() : $();
    for (const torrent of torrents) addEntry(group, $entries, torrent);

    if (!first.imdbId || wideList) return;

    $rank.find('span[title]').each(function () { $(this).text(this.title); });
    const $info = $('<div class="makeup-group-info">').append($rank).appendTo($content);
    const source = torrents.find((torrent) => torrent.id);
    group.canLoadVersions = Boolean(source);
    if (releaseFiltersEnabled) group.filterPanel = createReleaseFilters(group, $content[0]);
    const $actions = $('<div class="makeup-group-actions">').appendTo($info);
    if (source) {
      const $feedback = $('<div class="makeup-release-feedback" role="status">').appendTo($content);
      const $button = $('<button type="button" class="makeup-button">További kiadások</button>').appendTo($actions);
      group.versionsButton = $button[0];
      const load = () => loadOtherVersions(group, $entries, source.id, $button, $feedback);
      $button.on('click', () => {
        group.showOtherVersions = $button.attr('aria-expanded') !== 'true';
        keepFilterPosition(group.versionsButton, refreshTorrentList);
        if (group.showOtherVersions && !group.versionsLoaded) load();
      });
      group.filterPanel?.addEventListener('toggle', () => {
        if (group.filterPanel.open && !group.versionsLoaded) load();
      });
    }

    if (blocklistEnabled) {
      group.hasBlocklistTrigger = true;
      const release = first.title.match(/^(.+?)[ ._-]+(?:((?:19|20)\d{2})[ ._-]+)?(?:S\d{1,2}(?:E\d{1,3})?|\d{3,4}[pi]|UHD|BluRay|WEB(?:[ ._-]?(?:DL|Rip))?|BDRip|DVDRip)\b/i);
      group.blocklistTitle = (catalogTitle || release?.[1].replace(/[._]+/g, ' ') || first.title).trim();
      const $split = $('<div class="makeup-hide-split">').appendTo($actions);
      $('<button type="button" class="makeup-button">Tartalom elrejtése</button>').appendTo($split).on('click', () => {
        const { blocklistTitle: title, blocklistYear: year } = group;
        const label = [title, year && !title.endsWith('(' + year + ')') ? year : ''].filter(Boolean).join(', ');
        saveBlocklist([blocklist, label ? first.imdbId + ' (' + label + ')' : first.imdbId].filter(Boolean).join('\n'));
        const nextTrigger = $list.find('[aria-controls="makeup-blocklist-panel"]:visible')[0];
        nextTrigger?.focus();
      });
      addBlocklistTrigger($split, '▾');
    }
  }

  function seriesTags(title) {
    const standard = title.match(/\bS(\d{1,2})((?:[._ -]?E\d{1,3})*)(?:[._ ]*-[._ ]*E?(\d{1,3}))?(?![\p{L}\p{N}])/iu);
    const alternate = standard ? null : title.match(/\b(\d{1,2})x(\d{1,3})(?![\p{L}\p{N}])/iu);
    if (!standard && !alternate) return { season: [], episode: [] };

    const season = String(Number((standard || alternate)[1]));
    const episodes = standard
      ? [...standard[2].matchAll(/E(\d+)/gi)].map(match => Number(match[1]))
      : [Number(alternate[2])];
    if (episodes.length && standard?.[3]) {
      const end = Number(standard[3]);
      for (let next = episodes.at(-1) + 1; next <= end; next++) episodes.push(next);
    }
    return { season: [season], episode: episodes.length ? episodes.map(String) : ['Teljes évad'] };
  }

  function releaseTeam(title) {
    const suffix = title.trim().match(/-([a-z0-9][a-z0-9._]*)$/i)?.[1];
    if (!suffix) return [];
    // A hyphen inside technical tags (such as DoVi-HDR) can mimic the team separator.
    const team = suffix.replace(/^(?:(?:hdr(?:10p(?:lus)?)?|hevc|avc|x26[456]|hun|eng)[._]+)+/i, '');
    return team.length <= 30 ? [team.toUpperCase()] : [];
  }

  function releaseTags(title) {
    const words = normalizeTitle(title);
    const bluRay = /\b(?:blu ?ray|uhd ?bd)\b/.test(words);
    const discSize = /\b(?:uhd ?)?bd ?(?:25|50|66|100)\b/.test(words);
    const discRip = /\b(?:uhd ?)?(?:bd ?rip|br ?rip)\b/.test(words);
    const fullDisc = /\b(?:bdmv|bd ?iso|full disc|complete (?:uhd )?(?:blu ?ray|bd|disc)|full (?:uhd )?(?:blu ?ray|bd))\b/.test(words)
      || ((bluRay || discSize) && /\biso\b/.test(words));
    const remux = /\bremux\b/.test(words);
    const encode = discRip || (bluRay && !discSize && /\b(?:x264|x265|x266|av1)\b/.test(words))
      || ((bluRay || discSize || fullDisc) && /\b(?:re ?encode|encode)\b/.test(words));
    const inferredDisc = discSize && !fullDisc && !remux && !encode;
    const edition = remux ? ['REMUX'] : fullDisc || inferredDisc ? ['Teljes lemez'] : encode ? ['Encode'] : [];
    const hdr = [
      /\b(?:hdr10plus|hdr10p)\b|\bhdr10\+/i.test(title) && 'HDR10+',
      /\bhdr10\b(?!\+)/i.test(title) && 'HDR10',
      /\bhdr\b/.test(words) && 'HDR',
      /\b(?:dv|dovi|dolby vision)\b/.test(words) && 'Dolby Vision',
      /\bhlg\b/.test(words) && 'HLG',
    ].filter(Boolean);
    return {
      ...seriesTags(title),
      resolution: words.match(/\b(?:480|576|720|1080|1440|2160|4320)p\b|\b1080i\b/g)
        || (/\b(?:uhd|4k)\b/.test(words) ? ['2160p'] : []),
      source: [
        (bluRay || discSize || discRip || fullDisc) && 'Blu-ray',
        /\bweb ?dl\b/.test(words) && 'WEB-DL',
        /\bweb ?rip\b/.test(words) && 'WEBRip',
        /\bhdtv\b/.test(words) && 'HDTV',
      ].filter(Boolean),
      edition,
      inferredDisc,
      hdr: hdr.length ? hdr : ['SDR'],
      team: releaseTeam(title),
    };
  }

  function matchesReleaseFilters(entry, filters) {
    return filters.every(({ key, value }) => entry.tags[key].includes(value));
  }

  function selectedReleaseFilters(group) {
    return group.releaseFilters
      .map(({ key, select }) => ({ key, value: select.value }))
      .filter(({ value }) => value);
  }

  function keepFilterPosition(anchor, update) {
    const top = anchor.getBoundingClientRect().top;
    update();
    if (!anchor.getClientRects().length) return;
    const shift = anchor.getBoundingClientRect().top - top;
    if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
  }

  function createReleaseFilters(group, content) {
    const panel = document.createElement('details');
    panel.className = 'makeup-release-filters';
    const summary = document.createElement('summary');
    summary.textContent = 'Szűrők';
    const fields = document.createElement('div');
    fields.className = 'makeup-release-filter-fields';
    const seriesFields = document.createElement('div');
    seriesFields.className = 'makeup-series-filter-fields';
    group.seriesFields = seriesFields;
    group.releaseFilters = Object.entries({
      season: 'Évad',
      episode: 'Epizód',
      resolution: 'Felbontás',
      source: 'Forrás',
      edition: 'Kiadás',
      hdr: 'Dinamika',
      team: 'Release',
    }).map(([key, title]) => {
      const label = document.createElement('label');
      label.textContent = title;
      const select = document.createElement('select');
      select.className = 'makeup-button';
      select.setAttribute('aria-label', title);
      label.append(select);
      (key === 'season' || key === 'episode' ? seriesFields : fields).append(label);
      return { key, select, label };
    });
    group.releaseCount = document.createElement('span');
    group.releaseCount.setAttribute('role', 'status');
    fields.prepend(seriesFields);
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'makeup-button makeup-filter-reset';
    reset.textContent = 'Alaphelyzet';
    reset.addEventListener('click', () => {
      keepFilterPosition(reset, () => {
        for (const { select } of group.releaseFilters) select.value = '';
        refreshReleaseFilters(group);
        refreshTorrentList();
      });
    });
    fields.append(reset, group.releaseCount);
    const [{ select: season }, { select: episode }] = group.releaseFilters;
    fields.addEventListener('change', event => {
      if (event.target.tagName !== 'SELECT') return;
      keepFilterPosition(event.target, () => {
        if (event.target === season) episode.value = '';
        refreshReleaseFilters(group);
        refreshTorrentList();
      });
    });
    const body = document.createElement('div');
    body.className = 'makeup-release-filter-body';
    const clip = document.createElement('div');
    clip.append(fields);
    body.append(clip);
    panel.append(summary, body);
    content.append(panel);
    return panel;
  }

  function refreshReleaseFilters(group) {
    let hasOptions = false;
    const [{ select: season }] = group.releaseFilters;
    const allEntries = [...group.filterableEntries];
    const draft = [];
    let matchingEntries = allEntries;
    for (const filter of selectedReleaseFilters(group)) {
      const matches = matchingEntries.filter(entry => matchesReleaseFilters(entry, [filter]));
      if (matches.length) {
        draft.push(filter);
        matchingEntries = matches;
      }
    }

    for (const { key, select, label } of group.releaseFilters) {
      const selected = draft.find(filter => filter.key === key)?.value || '';
      const constraints = draft.filter(filter =>
        filter.key !== key && !(key === 'season' && filter.key === 'episode'));
      const entries = key === 'episode' && !season.value ? [] :
        allEntries.filter(entry => matchesReleaseFilters(entry, constraints));
      const available = new Set(entries.flatMap(({ tags }) => tags[key]));
      const values = key === 'hdr'
        ? ['SDR', 'HDR', 'HDR10', 'HDR10+', 'Dolby Vision', 'HLG'].filter(value => available.has(value))
        : [...available].sort((a, b) => a.localeCompare(b, 'hu', { numeric: true }));
      select.replaceChildren(new Option('Mindegy', ''), ...values.map(value => new Option(value, value)));
      select.value = selected;
      label.hidden = key === 'episode' ? !season.value : !values.length;
      hasOptions ||= values.length > 0;
    }
    group.seriesFields.hidden = season.options.length < 2;
    group.filterPanel.hidden = !group.canLoadVersions && (allEntries.length < 2 || !hasOptions);
  }

  function releaseYear(title) {
    const [name, tags] = title.split(/[ ._-]+(?:S\d{1,2}(?:E\d{1,3})?|\d{3,4}[pi]|UHD|BluRay|WEB(?:[ ._-]?(?:DL|Rip))?|BDRip|DVDRip)\b/i, 2);
    if (tags === undefined) return;
    // Take the last year before the release tags to handle titles that contain a year themselves.
    const years = [...name.matchAll(/(?:[ ._-]+\(?|\()((?:19|20)\d{2})(?=$|[ ._)-])/g)];
    return years.at(-1)?.[1];
  }

  function addEntry(group, $target, torrent, additionalVersion = false) {
    if (blocklistEnabled && group.imdbId) group.blocklistYear ||= releaseYear(torrent.title);
    const $row = $(torrent.row);
    const link = torrent.row.querySelector(releaseLink);
    if (link) {
      showFullTitle(link);
      if (theme === 'brutecore') {
        const label = link.querySelector('nobr') || link;
        const parts = label.textContent.split(/(?<=[._])/);
        label.replaceChildren();
        parts.forEach((part, index) => {
          if (index) label.append(document.createElement('wbr'));
          label.append(part);
        });
      }
    }
    const titleBar = torrent.row.querySelector('.tabla_szoveg');
    const tags = releaseTags(torrent.title);
    if (tags?.inferredDisc && titleBar) {
      const hint = document.createElement('span');
      hint.className = 'makeup-disc-hint';
      hint.title = 'Valószínűleg teljes lemez a kiadás neve alapján.';
      hint.setAttribute('aria-label', hint.title);
      hint.textContent = 'ⓘ';
      titleBar.append(hint);
    }
    if (titleBar) {
      const badges = titleBar.parentElement.querySelectorAll(
        '.torrent_new, .torrent_ok, .torrent_unchecked, .torrent_err, .torrent_gold, .torrent_hidden'
      );
      if (badges.length) {
        const statusIcons = document.createElement('span');
        statusIcons.className = 'makeup-status-icons';
        statusIcons.append(...badges);
        if (isSpooky) titleBar.after(statusIcons);
        else titleBar.append(statusIcons);
      }
    }
    if (hasCovers) $row.find('.box_feltolto2').remove();
    if (group.imdbId && !wideList) $row.find('.siterank').remove();
    if (wideList) {
      torrent.row.querySelectorAll('.siterank span[title]').forEach(showFullTitle);
    }
    if (group.cover && torrent.cover) {
      $row.find('.infobar').remove();
      $row.on('mouseenter', () => {
        if (!usableCover(torrent.cover) || group.cover.getAttribute('src') === torrent.cover) return;
        group.cover.src = torrent.cover;
        group.cover.hidden = false;
      });
    }
    const $extra = $row.find('.torrent_txt_also');
    if (!$extra.children().length) {
      $extra.remove();
      $row.find('.torrent_txt').removeClass('torrent_txt').addClass('torrent_txt2');
    }

    const $entry = $('<div class="makeup-entry">').prop('hidden', additionalVersion).append(torrent.row, torrent.detail).appendTo($target);
    group.entries.push({
      element: $entry[0],
      additionalVersion,
      rowClasses: $row.children('.box_nagy, .box_nagy2')[0]?.classList,
      detailClasses: torrent.detail?.classList,
      cover: torrent.cover,
      tags,
      normalizedTitle: normalizeTitle(torrent.title),
    });
  }

  function loadOtherVersions(group, $entries, id, $button, $feedback) {
    if ($button.prop('disabled')) return;
    const loadError = 'A verziók lekérése sikertelen. Próbáld újra.';
    $button.prop('disabled', true);
    $feedback.text('Betöltés…');

    $.get('ajax.php', { action: 'other_versions', id: group.imdbId.slice(2), fid: id, details: 1 }, null, 'html')
      .done((html) => {
        const response = new DOMParser().parseFromString(html, 'text/html');
        const rows = response.querySelectorAll('.box_torrent_mini, .box_torrent_mini2');
        const initialLength = group.entries.length;
        let hasRelease = false;
        for (const row of rows) {
          const link = row.querySelector('.box_txt_ownfree a[href*="action=details"], .torrent_txt_mini a[href*="action=details"], .torrent_txt_mini2 a[href*="action=details"]')
            || row.querySelector('a[href*="torrents.php?action=details"]:not([href*="peers="])');
          const versionId = torrentId(link);
          if (!versionId) continue;
          hasRelease = true;
          if (torrentIds.has(versionId)) continue;

          addEntry(group, $entries, createVersion(row, link, versionId), true);
          torrentIds.add(versionId);
        }

        if (!hasRelease && (rows.length || (html.trim() && !response.querySelector('.lista_mini_error, .lista_mini_all')))) {
          $feedback.text(loadError);
          return;
        }
        group.versionsLoaded = true;
        const added = group.entries.length - initialLength;
        if (added) {
          const focused = document.activeElement;
          const panel = group.filterPanel;
          const anchor = focused === group.versionsButton ? focused
            : panel?.open && (panel.contains(focused) ? focused : panel.firstElementChild);
          const bounds = anchor && anchor.getBoundingClientRect();
          if (bounds && bounds.bottom > 0 && bounds.top < window.innerHeight) {
            keepFilterPosition(anchor, refreshTorrentList);
          } else {
            refreshTorrentList();
          }
        }
        $feedback.text(added ? `Új verziók betöltve: ${added}` : 'Nincs új verzió.');
      })
      .fail(() => $feedback.text(loadError))
      .always(() => $button.prop('disabled', false));
  }

  function createVersion(source, link, id) {
    const title = link.title || link.textContent.trim();
    const $row = $(`
      <div class="box_torrent">
        <div class="box_alap_img"></div>
        <div class="box_nagy2">
          <div class="box_nev2">
            <div class="tabla_szoveg">
              <div class="torrent_konyvjelzo2" style="cursor:pointer"></div>
              <div class="torrent_txt2"><a></a></div>
            </div>
          </div>
          <div class="box_feltoltve2"></div><div class="box_meret2"></div>
          <div class="box_d2"></div><div class="box_s2"></div><div class="box_l2"></div>
        </div>
      </div>
    `);
    $row.find('.torrent_txt2 a').attr({
      href: 'torrents.php?action=details&id=' + id,
      onclick: `torrent(${id}); return false;`,
      title,
    }).text(title);
    $row.find('.torrent_konyvjelzo2').attr('onclick', `konyvjelzo('${id}');`);

    const icon = source.querySelector('.box_alap_img img');
    if (icon) {
      $('<img>').attr({ src: icon.getAttribute('src'), alt: icon.alt, title: icon.title })
        .appendTo($row.find('.box_alap_img'));
    }
    const uploaded = source.querySelector('.box_feltoltve_other_short, .box_feltoltve2_short, .box_feltoltve2');
    if (uploaded) {
      const $date = $row.find('.box_feltoltve2');
      for (const part of uploaded.childNodes) {
        $date.append(part.nodeName === 'BR' ? $('<br>') : document.createTextNode(part.textContent));
      }
    }
    for (const column of ['.box_meret2', '.box_d2', '.box_s2', '.box_l2']) {
      $row.find(column).text(source.querySelector(column)?.textContent.trim() || '');
    }
    const detail = $('<div class="torrent_lenyilo" style="display:none">').attr('id', id)[0];
    return { row: $row[0], detail, title };
  }
})();
