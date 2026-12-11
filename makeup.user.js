// ==UserScript==
// @name         nCore Makeup Extra (test)
// @namespace    https://github.com/hajosattila/ncore-makeup-extra
// @version      0.6.91
// @description  Userscript az nCore-hoz dinamikus keresővel, szélesebb felülettel és IMDb-alapú torrentcsoportosítással.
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
// @downloadURL  https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/experimental/makeup.user.js
// @updateURL    https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/experimental/makeup.user.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/jquery/1.11.3/jquery.min.js
// @grant        GM_log
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

/* DEVNOTE:
   Due to greasemonkey, it needs the "require-jquery", but with it added, the page's fancybox stopped working on chrome
   needed to add "grant GM_log" which somehow fixes the issue.
*/

(function () {
  'use strict';

  if (!document.getElementById('main_all')) return;

  const theme = [...document.querySelectorAll('link[rel~="stylesheet"][href]')]
    .map(({ href }) => new URL(href).pathname.match(/^\/styles\/(default|brutecore|ncold|nspring)\//i)?.[1]?.toLowerCase())
    .find(Boolean);

  const enabledKey = 'makeupEnabled';
  const enabled = GM_getValue(enabledKey, true);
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
  toggleStyle.textContent = `
    :is(#fej_fejlec, #fej_fejlec_bg):has(> .makeup-toggle) {
      position: relative;
    }
    .makeup-toggle {
      box-sizing: border-box;
      padding: 3px 8px;
      border: 1px solid #838383;
      border-radius: 3px;
      background: #282828;
      color: #eee;
      font: 600 11px/1.3 sans-serif;
      cursor: pointer;
    }
    :is(#fej_fejlec, #fej_fejlec_bg) > .makeup-toggle {
      position: absolute;
      right: 8px;
      bottom: 8px;
    }
    #fej_fejlec_bg > .makeup-toggle {
      right: max(24px, calc((100% - 1160px) / 2 + 8px));
    }
    .makeup-toggle-active {
      border-color: #9abb74;
    }
    .makeup-toggle:hover {
      background: #444;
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
  document.head.append(toggleStyle);
  const banner = document.getElementById('fej_fejlec');
  const header = theme === 'brutecore'
    ? document.getElementById('fej_fejlec_bg') || banner
    : banner;
  if (header) header.append(toggle);
  else document.getElementById('main_all').prepend(toggle);

  if (!enabled) return;

  const isDefaultTheme = theme === 'default' || theme === 'ncold' || theme === 'nspring';

  const params = new URLSearchParams(location.search);
  const isTorrents = location.pathname === '/torrents.php';
  const isDetails = isTorrents && params.get('action') === 'details';
  if (isDetails) collapseThankYouList();
  if (!theme) return;

  const $list = isTorrents ? $('.box_torrent_all').first() : $();
  const releaseFilters = { season: '', episode: '', resolution: '', source: '', edition: '', hdr: '', team: '' };
  let refreshSearchFilters;
  let updateVisibleTorrents;
  const detailLink = 'a[href*="torrents.php?action=details"][title]';

  document.body.classList.add('makeup-wide');
  if (location.pathname === '/helpdesk.php') document.body.classList.add('makeup-helpdesk');
  if (location.pathname === '/profile.php') document.body.classList.add('makeup-profile');
  if (isDetails) document.body.classList.add('makeup-details');
  else if ($list.children('.box_torrent').length) document.body.classList.add('makeup-list');
  else document.body.classList.add('makeup-site-page');
  if (isDefaultTheme) {
    document.body.classList.add('makeup-default');
    if (location.pathname === '/forum.php') document.body.classList.add('makeup-forum');
    if (location.pathname === '/requests.php' && params.get('action') === 'details') {
      document.body.classList.add('makeup-request-details');
    }
  }

  const style = document.createElement('style');
  style.textContent = `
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
    .makeup-default :is(#container, #container_in, #div_body) {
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
    .makeup-helpdesk #main_tartalom .commentbox_fej {
      display: flex;
      align-items: center;
      height: auto;
      min-height: 34px;
      padding: 4px 15px;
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
      border-block: 1px solid #828282;
    }
    .makeup-default.makeup-site-page .box_torrent_keresek > :is(.box_nagy, .box_nagy2):has(.box_nev_keres) {
      border: 0;
      box-shadow: inset -1px 0 #828282;
    }
    .makeup-default.makeup-site-page .box_torrent_keresek > :is(.box_nagy, .box_nagy2):has(.box_nev_keres) > .users_box_sepa {
      display: none;
    }
    .makeup-default.makeup-site-page .box_torrent_keresek:has(.box_nev_keres) > .box_alap_img {
      display: grid;
      place-items: center;
      align-self: stretch;
      border-block: 0;
      background-color: #616161;
    }
    .makeup-default.makeup-site-page .box_torrent_keresek:has(> .box_nagy2 > .box_nev_keres) > .box_alap_img {
      background-color: #545454;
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
    .makeup-forum .hsz_bal {
      width: min(168px, 24%);
      margin: 0 10px 0 0;
    }
    .makeup-forum .hsz_jobb_all {
      display: flow-root;
    }
    .makeup-forum .hsz_jobb {
      float: none;
      width: auto;
    }
    .makeup-forum .hsz_jobb_felso_ico {
      margin: 0;
    }
    .makeup-forum .hsz_jobb_felso {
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
    .makeup-forum .hsz_jobb_felso_txt {
      flex: 1 1 140px;
      min-width: 0;
      width: auto;
      margin: 0;
    }
    .makeup-forum .hsz_jobb_felso_date {
      margin: 0 0 0 auto;
    }
    .makeup-forum .hsz_jobb_felso_thumbs {
      order: 1;
      margin: 0;
    }
    .makeup-forum .hsz_jobb_comment {
      margin-inline: 0;
    }
    .makeup-forum :is(.hsz_avatar_also, .hr_stuff, .hsz_iconok, .hsz_textarea, .textarea_fancy),
    .makeup-forum :is(.hsz_avatar, .hsz_jobb_comment) :is(img, iframe, video) {
      box-sizing: border-box;
      max-width: 100%;
    }
    .makeup-forum :is(.hsz_avatar, .hsz_jobb_comment) img {
      height: auto;
    }
    .makeup-forum .hr_stuff {
      width: 100%;
    }
    .makeup-forum :is(.hr_stuff, .hsz_avatar_also) {
      background-size: 100% 100%;
    }
    .makeup-forum .hsz_iconok {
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
    .makeup-group {
      display: grid;
      grid-template-columns: var(--makeup-cover) minmax(0, 1fr);
    }
    .makeup-list:not(.makeup-default) .makeup-has-covers .makeup-cover {
      padding-top: 3px;
    }
    .makeup-list:not(.makeup-default) .makeup-has-covers .makeup-entry .box_alap_img {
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
    .makeup-list .makeup-entry .tabla_szoveg {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 4px 5px;
    }
    .makeup-list .makeup-entry .tabla_szoveg > .torrent_new {
      flex: none;
      margin: 0 0 0 auto;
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
    .makeup-group-info {
      display: grid;
      grid-template-columns: var(--makeup-type) var(--makeup-columns) var(--makeup-uploader, 0px);
      gap: 6px 0;
      padding-block: 5px;
    }
    .makeup-group-info > .siterank {
      display: flex;
      grid-column: 1 / 3;
      align-items: baseline;
      margin-inline: 8px 6px;
      gap: 4px;
      min-width: 0;
      max-width: 100%;
      white-space: nowrap;
    }
    .makeup-group-info > .siterank > span[title] {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .makeup-group-info > .siterank > .infolink {
      flex-shrink: 0;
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
    .makeup-button:hover:not(:disabled),
    .makeup-button[aria-expanded="true"] {
      background: color-mix(in srgb, currentColor 22%, transparent);
    }
    .makeup-disc-hint {
      flex: none;
      margin-inline: 4px;
      cursor: help;
    }
    #kereses_mezo .makeup-search-release-filters[hidden],
    #kereses_mezo .makeup-search-release-filters [hidden],
    #kereses_mezo .makeup-search-category-row[hidden],
    #kereses_mezo .makeup-search-original {
      display: none !important;
    }
    #kereses_mezo .makeup-search-panel {
      display: grid;
      gap: 12px;
      padding: 12px clamp(12px, 2vw, 24px) 16px;
      text-align: left;
    }
    #kereses_mezo .makeup-search-category-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-start;
      gap: 8px;
      min-width: 0;
    }
    #kereses_mezo .makeup-search-main-categories {
      gap: 8px 10px;
    }
    #kereses_mezo .makeup-search-main-categories .makeup-button {
      font-size: 1.15em;
      min-height: 34px;
      padding: 6px 14px;
    }
    #kereses_mezo .makeup-search-query {
      display: grid;
      grid-template-columns: minmax(0, 640px) minmax(0, 1fr);
      gap: 6px 12px;
    }
    #kereses_mezo .makeup-search-query #mire {
      box-sizing: border-box;
      width: 100%;
      min-height: 34px;
      padding-inline: 10px;
    }
    #kereses_mezo .makeup-search-query [role="status"] {
      min-height: 1.4em;
      min-width: 1px;
      line-height: 1.4;
    }
    #kereses_mezo .makeup-search-release-filters {
      display: grid;
      gap: 12px;
      padding-top: 12px;
      border-top: 1px solid color-mix(in srgb, currentColor 18%, transparent);
    }
    #kereses_mezo .makeup-search-technical-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 12px 28px;
    }
    #kereses_mezo .makeup-search-release-filters label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    @media (max-width: 760px) {
      #kereses_mezo .makeup-search-query {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    #kereses_mezo .makeup-search-category-row .makeup-button {
      white-space: nowrap;
    }
    #kereses_mezo .makeup-search-category-row .makeup-button[aria-pressed="true"] {
      background: color-mix(in srgb, currentColor 28%, transparent);
      border-color: currentColor;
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
  if (isTorrents && !isDetails) addSearchCategoryButtons();
  if (!isTorrents || (!isDetails && !$list.length)) return;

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
    const panel = document.createElement('div');
    panel.className = 'makeup-search-panel';
    panel.append(searchRow, bar, filters);
    table.after(panel);
    advancedTable?.classList.add('makeup-search-original');
    form.querySelector('#cimkek_lista')?.classList.add('makeup-search-original');
    const searchTarget = form.querySelector('select[name="miben"]');
    if (searchTarget) searchTarget.value = 'name';
    const tagsInput = form.querySelector('#tags');
    if (tagsInput) tagsInput.value = '';
    const inverseTags = form.querySelector('input[name="inverz_tags"]');
    if (inverseTags) inverseTags.checked = false;
    table.classList.add('makeup-search-original');

    let active;
    let selected;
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

    const releaseRow = document.createElement('div');
    releaseRow.className = 'makeup-search-release-filters';
    filters.after(releaseRow);
    const technicalRow = document.createElement('div');
    technicalRow.className = 'makeup-search-technical-buttons';
    releaseRow.append(technicalRow);
    const buttonFields = [
      ['resolution', 'Felbontás', ['480p', '576p', '720p', '1080i', '1080p', '1440p', '2160p', '4320p']],
      ['hdr', 'Dinamika', ['SDR', 'HDR', 'HDR10', 'HDR10+', 'Dolby Vision', 'HLG']],
    ].map(([key, title, values]) => {
      const row = document.createElement('div');
      row.className = 'makeup-search-category-row';
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', title);
      const label = document.createElement('strong');
      label.textContent = title;
      row.append(label);
      technicalRow.append(row);
      const options = ['', ...values].map(value => {
        const control = button(row, value || 'Mindegy', () => {
          releaseFilters[key] = value;
          refreshSearchFilters();
          updateVisibleTorrents?.();
        });
        return { value, control };
      });
      return { key, row, options };
    });

    const episodeRow = document.createElement('div');
    episodeRow.className = 'makeup-search-category-row';
    releaseRow.prepend(episodeRow);
    const extraRow = document.createElement('div');
    extraRow.className = 'makeup-search-category-row';
    releaseRow.append(extraRow);
    const selectFields = [
      ['season', 'Évad', episodeRow],
      ['episode', 'Epizód', episodeRow],
      ['source', 'Forrás', extraRow],
      ['edition', 'Kiadás', extraRow],
      ['team', 'Release', extraRow],
    ].map(([key, title, row]) => {
      const label = document.createElement('label');
      label.textContent = title + ' ';
      const control = document.createElement('select');
      control.className = 'makeup-button';
      control.setAttribute('aria-label', title);
      control.addEventListener('change', () => {
        releaseFilters[key] = control.value;
        if (key === 'season') releaseFilters.episode = '';
        refreshSearchFilters();
        updateVisibleTorrents?.();
      });
      label.append(control);
      row.append(label);
      return { key, control, label };
    });

    let currentTags = [];
    refreshSearchFilters = tags => {
      if (tags) currentTags = tags;
      const series = active?.section.id === 'sorozat_resz';
      const video = series || active?.section.id === 'filmek_resz';

      // Reconcile selections against the new results in the same order as the stable filters.
      let matching = currentTags;
      for (const [key, value] of Object.entries(releaseFilters)) {
        if (!value) continue;
        const candidates = matching.filter(tags => tags[key].includes(value));
        if (candidates.length) matching = candidates;
        else releaseFilters[key] = '';
      }

      const selectedFilters = Object.entries(releaseFilters).filter(([, value]) => value);
      function availableValues(key) {
        if (key === 'episode' && !releaseFilters.season) return new Set();
        const constraints = selectedFilters.filter(([other]) =>
          other !== key && !(key === 'season' && other === 'episode'));
        return new Set(currentTags
          .filter(tags => matchesReleaseFilters(tags, constraints))
          .flatMap(tags => tags[key]));
      }

      for (const { key, row, options } of buttonFields) {
        const available = availableValues(key);
        row.hidden = !available.size;
        for (const { value, control } of options) {
          control.hidden = Boolean(value) && !available.has(value);
          control.setAttribute('aria-pressed', String(releaseFilters[key] === value));
        }
      }
      for (const { key, control, label } of selectFields) {
        const values = [...availableValues(key)].sort((a, b) => a.localeCompare(b, 'hu', { numeric: true }));
        label.hidden = !values.length;
        const options = ['', ...values];
        if (options.length !== control.options.length ||
            options.some((value, index) => value !== control.options[index].value)) {
          control.replaceChildren(new Option('Mindegy', ''), ...values.map(value => new Option(value, value)));
        }
        control.value = releaseFilters[key];
      }
      episodeRow.hidden = !series || episodeRow.querySelectorAll('label:not([hidden])').length === 0;
      extraRow.hidden = extraRow.querySelectorAll('label:not([hidden])').length === 0 && !selectedFilters.length;
      technicalRow.hidden = buttonFields.every(({ row }) => row.hidden);
      releaseRow.hidden = !video || !currentTags.length;
    };
    button(extraRow, 'Alaphelyzet', () => {
      clearReleaseFilters();
      refreshSearchFilters();
      updateVisibleTorrents?.();
    });

    function clearReleaseFilters() {
      for (const key of Object.keys(releaseFilters)) releaseFilters[key] = '';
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
          selected = selected === type ? undefined : type;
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
      selected = initial.types.find(({ input }) => input.checked || input.value === mode.value);
    } else {
      active = categories.find(({ link }) => new URL(link.href).searchParams.get('csoport_listazas') === params.get('csoport_listazas'));
    }
    const originalMode = initial || active ? 'all' : mode.value;

    function selectCategory(category) {
      active = category;
      selected = undefined;
      clearReleaseFilters();
      sync();
      reload();
    }

    function sync() {
      refreshSearchFilters();
      filters.hidden = !active;
      allButton.setAttribute('aria-pressed', String(!active));
      for (const category of categories) {
        category.button.setAttribute('aria-pressed', String(active === category));
        category.row.hidden = active !== category;
        category.input.checked = active === category;
        for (const type of category.types) {
          type.input.checked = active === category && (!selected || selected === type);
          type.button.setAttribute('aria-pressed', String(active === category && selected === type));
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
        renderTorrentBrowser($(browser).find('.box_torrent_all').first(), new URL(response.url).searchParams);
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
    const elements = document.querySelectorAll(isDefaultTheme ? '#otherlist' : '.hsz_jobb_felso, #otherlist');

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

  renderTorrentBrowser($list, params);

  function matchesReleaseFilters(tags, filters) {
    return filters.every(([key, value]) => tags[key].includes(value));
  }

  function renderTorrentBrowser($list, params) {
    const $originalRows = $list.children('.box_torrent');
    updateVisibleTorrents = undefined;
    if (!$originalRows.length) {
      refreshSearchFilters?.([]);
      return;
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
    const hasCovers = torrentRows.some((torrent) => torrent.imdbId);
    const $browser = $list.closest('.lista_all').addClass('makeup-browser').toggleClass('makeup-has-covers', hasCovers);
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

    const $empty = $('<div class="makeup-empty" hidden>Ezen az oldalon nincs a szűrőknek megfelelő találat.</div>');
    const groups = [];

    // Preserve the existing group order, including for entries without an IMDb ID.
    const byImdb = new Map();
    for (const torrent of torrentRows) {
      if (!byImdb.has(torrent.imdbId)) byImdb.set(torrent.imdbId, []);
      byImdb.get(torrent.imdbId).push(torrent);
    }

    const orderedGroups = [...byImdb.values()];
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
    refreshSearchFilters?.(groups.flatMap(group => group.entries.map(entry => entry.tags)));
    updateVisibleTorrents = applyReleaseFilters;
    applyReleaseFilters();

    function normalizeTitle(title) {
      return title.normalize('NFD').toLowerCase().replace(/\p{M}+/gu, '')
        .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    }

    function applyReleaseFilters() {
      const activeFilters = Object.entries(releaseFilters).filter(([, value]) => value);
      let visibleRows = 0;
      for (const group of groups) {
        let firstCover;
        let hasMatch = false;
        for (const entry of group.entries) {
          entry.element.hidden = !matchesReleaseFilters(entry.tags, activeFilters);
          if (entry.element.hidden) continue;
          hasMatch = true;
          firstCover ||= entry.cover;
          const even = visibleRows++ % 2 === 0;
          entry.rowClasses?.toggle('box_nagy', even);
          entry.rowClasses?.toggle('box_nagy2', !even);
          entry.detailClasses?.toggle('torrent_lenyilo2', even);
          entry.detailClasses?.toggle('torrent_lenyilo', !even);
        }
        group.element.hidden = !hasMatch;
        if (group.cover) {
          firstCover ||= group.entries.find(entry => entry.cover)?.cover;
          if (firstCover && group.cover.getAttribute('src') !== firstCover) group.cover.src = firstCover;
          group.cover.hidden = !firstCover;
        }
      }
      $empty.prop('hidden', visibleRows > 0);
    }

    function addGroup(torrents) {
      const first = torrents[0];
      const $group = $('<div class="makeup-group">').appendTo($list);
      const $cover = $('<div class="makeup-cover">').appendTo($group);
      const $content = $('<div>').appendTo($group);
      const $entries = $('<div>').appendTo($content);
      const group = { imdbId: first.imdbId, element: $group[0], entries: [] };
      groups.push(group);

      if (first.imdbId) {
        group.cover = $('<img alt="">').appendTo($cover)[0];
      }

      const $rank = first.imdbId ? $(first.row).find('.siterank').first().detach() : $();
      for (const torrent of torrents) addEntry(group, $entries, torrent);

      if (!first.imdbId) return;

      $rank.find('span[title]').each(function () { $(this).text(this.title); });
      $('<div class="makeup-group-info">').append($rank).appendTo($content);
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

    function addEntry(group, $target, torrent) {
      const $row = $(torrent.row);
      const link = torrent.row.querySelector(releaseLink);
      if (link) showFullTitle(link);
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
      const newBadge = torrent.row.querySelector('.box_nev2 .torrent_new');
      if (titleBar && newBadge) titleBar.append(newBadge);
      if (hasCovers) $row.find('.box_feltolto2').remove();
      if (group.imdbId) {
        $row.find('.siterank').remove();
        if (torrent.cover) {
          $row.find('.infobar').remove();
          $row.on('mouseenter', () => { group.cover.src = torrent.cover; group.cover.hidden = false; });
        }
      }
      const $extra = $row.find('.torrent_txt_also');
      if (!$extra.children().length) {
        $extra.remove();
        $row.find('.torrent_txt').removeClass('torrent_txt').addClass('torrent_txt2');
      }

      const $entry = $('<div class="makeup-entry">').append(torrent.row, torrent.detail).appendTo($target);
      group.entries.push({
        element: $entry[0],
        rowClasses: $row.children('.box_nagy, .box_nagy2')[0]?.classList,
        detailClasses: torrent.detail?.classList,
        cover: torrent.cover,
        tags,
      });
    }

  }
})();
