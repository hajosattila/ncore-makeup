// ==UserScript==
// @name         nCore Makeup Extra
// @namespace    https://github.com/hajosattila/ncore-makeup-extra
// @version      0.6.1
// @description  Egy fokkal erősebb smink az nCore-hoz: szélesebb torrentnézet, IMDb-csoportosítás és szerkeszthető tiltólista.
// @author       Victoare
// @match        https://ncore.pro/torrents.php*
// @downloadURL  https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/makeup.user.js
// @updateURL    https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/makeup.user.js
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

  const params = new URLSearchParams(location.search);
  const isDetails = params.get('action') === 'details';
  const $list = $('.box_torrent_all').first();
  const $originalRows = $list.children('.box_torrent');
  if (!isDetails && !$originalRows.length) return;

  const detailLink = 'a[href*="torrents.php?action=details"][title]';
  const storageKey = 'blocklist';
  const layoutClass = isDetails ? 'makeup-details' : 'makeup-list';
  document.body.classList.add(layoutClass);

  const style = document.createElement('style');
  style.textContent = `
    .makeup-list, .makeup-details {
      --makeup-cover: clamp(72px, 10vw, 128px);
      --makeup-type: 58px;
      --makeup-columns: minmax(0, 1fr) clamp(65px, 8vw, 100px)
                        clamp(55px, 7vw, 88px) repeat(3, clamp(22px, 4vw, 42px));
    }
    :is(.makeup-list, .makeup-details) :is(#container, #container_in) {
      width: 100%;
      table-layout: fixed;
      background-position: center top;
    }
    :is(.makeup-list, .makeup-details) :is(#fej_fejlec, #menu_all, #infosav, #footer) {
      max-width: 100%;
    }
    :is(.makeup-list, .makeup-details) #main {
      background-position: center top;
    }
    :is(.makeup-list, .makeup-details) #main_all {
      width: calc(100% - 32px);
      max-width: 1440px;
    }
    .makeup-list #torrents1, .makeup-list .makeup-browser,
    .makeup-details #main_tartalom > :is(.fobox_all, .fobox_all_alone) {
      width: 100%;
    }
    .makeup-list #torrents1 > :is(.fobox_tartalom, .fobox_fej, .fobox_fej_t, .fobox_fej_b, .fobox_tartalom_t, .fobox_lab),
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
    .makeup-cover img {
      display: block;
      width: 100%;
      height: auto;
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
      font-size: 12px;
      line-height: 1.35;
    }
    .makeup-details #otherlist,
    .makeup-details #otherlist :is(.lista_mini_all, .box_torrent_all, .box_alcimek_all_mini, .box_torrent_mini, .box_torrent_mini2) {
      box-sizing: border-box;
      width: 100% !important;
      max-width: 100%;
    }
    .makeup-details #otherlist :is(.box_nagy_mini, .box_nev_mini_ownfree, .box_txt_ownfree, .box_nev_ownfree) {
      width: auto !important;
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
    .makeup-group-info, .makeup-blocklist {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      padding: 5px 8px;
    }
    .makeup-group-info .siterank {
      margin-right: auto;
    }
    .makeup-blocklist summary, .makeup-list button {
      cursor: pointer;
    }
    .makeup-blocklist form {
      margin-top: 6px;
    }
    .makeup-blocklist textarea {
      display: block;
      box-sizing: border-box;
      width: min(100%, 38em);
      margin: 4px 0;
      font: inherit;
    }
    .makeup-empty {
      padding: 8px;
    }
  `;
  document.head.append(style);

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
    return;
  }

  const releaseLink = 'a[onclick^="torrent("]';
  const torrentRows = $originalRows.get().map((row) => {
    const $row = $(row);
    const link = row.querySelector(releaseLink);
    return {
      row,
      detail: $row.nextAll('.torrent_lenyilo, .torrent_lenyilo2').first()[0],
      imdbId: (($row.find('.infolink').attr('href') || '').match(/\/(ev\d{7}\/\d{4}(?:-\d)?|(?:ch|co|ev|nm|tt)\d{7,})/i) || [])[1]?.toLowerCase() || '',
      cover: (($row.find('img.infobar_ico').attr('onmouseover') || '').match(/'([^']*)'/) || [])[1],
      id: link && new URL(link.href).searchParams.get('id'),
      title: link ? link.title || link.textContent.trim() : '',
      uploaded: Date.parse(($row.find('.box_feltoltve2').html() || '').replace(/<br\s*\/?>/i, 'T')),
    };
  });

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

  let blocklist = GM_getValue(storageKey, '');
  const $settings = $(`
    <div class="makeup-blocklist">
      <details>
        <summary>Tiltólista</summary>
        <form>
          <label for="makeup-blocklist">Kulcsszó vagy IMDb-azonosító, soronként egy</label>
          <textarea id="makeup-blocklist" rows="4" placeholder="Bundesliga&#10;Korean&#10;tt1234567"></textarea>
          <button type="submit">Mentés</button>
        </form>
      </details>
      <span role="status"></span>
    </div>
  `).insertBefore($headings);
  const $editor = $settings.find('textarea').val(blocklist);
  const $status = $settings.find('[role="status"]');
  const $empty = $('<div class="makeup-empty" hidden>A tiltólista az összes itteni találatot elrejti.</div>');
  const groups = [];

  $editor.on('keydown', (event) => event.stopPropagation());
  $settings.find('form').on('submit', (event) => {
    event.preventDefault();
    saveBlocklist($editor.val());
  });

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
  applyBlocklist();

  function normalizeTitle(title) {
    return title.normalize('NFD').toLowerCase().replace(/\p{M}+/gu, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  function saveBlocklist(value) {
    blocklist = value.trim();
    GM_setValue(storageKey, blocklist);
    $editor.val(blocklist);
    applyBlocklist();
  }

  function applyBlocklist() {
    const ids = new Set();
    const keywords = [];
    for (const line of blocklist.split(/\r?\n/)) {
      const rule = line.trim().toLowerCase();
      if (/^(?:ch|co|ev|nm|tt)\d{7,}(?:\/\d{4}(?:-\d)?)?$/.test(rule)) {
        ids.add(rule);
      } else {
        const keyword = normalizeTitle(rule);
        if (keyword) keywords.push(keyword);
      }
    }

    let hiddenCount = 0;
    let visibleRows = 0;
    for (const group of groups) {
      const hideGroup = ids.has(group.imdbId);
      let visible = 0;
      for (const entry of group.entries) {
        const hidden = hideGroup || keywords.some((keyword) => entry.normalizedTitle.includes(keyword));
        entry.element.hidden = hidden;
        if (hidden) {
          hiddenCount++;
        } else {
          const even = visibleRows++ % 2 === 0;
          $(entry.torrent.row).children('.box_nagy, .box_nagy2')
            .toggleClass('box_nagy', even).toggleClass('box_nagy2', !even);
          $(entry.torrent.detail).toggleClass('torrent_lenyilo2', even).toggleClass('torrent_lenyilo', !even);
          visible++;
        }
      }
      group.element.hidden = !visible;
      if (group.cover) {
        const firstCover = group.entries.find((entry) => !entry.element.hidden && entry.torrent.cover);
        if (firstCover) group.cover.src = firstCover.torrent.cover;
        group.cover.hidden = !firstCover;
      }
    }
    $status.text(hiddenCount ? `Elrejtve: ${hiddenCount}` : '');
    $empty.prop('hidden', visibleRows > 0);
  }

  function addGroup(torrents) {
    const first = torrents[0];
    const $group = $('<div class="makeup-group">').appendTo($list);
    const $cover = $('<div class="makeup-cover">').appendTo($group);
    const $entries = $('<div>').appendTo($group);
    const group = { imdbId: first.imdbId, element: $group[0], entries: [] };
    groups.push(group);

    if (first.imdbId) {
      group.cover = $('<img alt="">').appendTo($cover)[0];
    }

    const $rank = first.imdbId ? $(first.row).find('.siterank').first().detach() : $();
    for (const torrent of torrents) addEntry(group, $entries, torrent);

    if (!first.imdbId) return;

    $rank.find('span[title]').each(function () { $(this).text(this.title); });
    const $info = $('<div class="makeup-group-info">').append($rank).appendTo($entries);
    if (first.id) {
      $('<button type="button">Más verziók keresése</button>').appendTo($info).on('click', function () {
        loadOtherVersions(group, $info, first, this);
      });
    }
    $('<button type="button">Csoport letiltása</button>').appendTo($info).on('click', () => {
      const rules = $editor.val().trim();
      saveBlocklist([rules, first.imdbId].filter(Boolean).join('\n'));
    });
  }

  function addEntry(group, $target, torrent, before) {
    const $row = $(torrent.row);
    const link = torrent.row.querySelector(releaseLink);
    if (link) showFullTitle(link);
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

    const $entry = $('<div class="makeup-entry">').append(torrent.row, torrent.detail);
    if (before) $entry.insertBefore($target);
    else $entry.appendTo($target);
    group.entries.push({ element: $entry[0], torrent, normalizedTitle: normalizeTitle(torrent.title) });
  }

  function loadOtherVersions(group, $info, first, button) {
    const $button = $(button).prop('disabled', true).text('Betöltés…');
    $.get('ajax.php', { action: 'other_versions', id: first.imdbId.slice(2), fid: first.id, details: 1 })
      .fail(() => $button.prop('disabled', false).text('Más verziók keresése'))
      .done((data) => {
        const knownIds = new Set(groups.flatMap((item) => item.entries.map((entry) => entry.torrent.id)));
        const $data = $($.parseHTML(data));
        $data.find('.box_torrent_mini2').addBack('.box_torrent_mini2').each(function () {
          const $source = $(this);
          const sourceLink = this.querySelector('.box_txt_ownfree a[href*="action=details"]');
          if (!sourceLink) return;
          const id = new URL(sourceLink.href).searchParams.get('id');
          if (!id || !/^\d+$/.test(id) || knownIds.has(id)) return;
          knownIds.add(id);

          const title = sourceLink.title || sourceLink.textContent.trim();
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
            href: sourceLink.getAttribute('href'),
            onclick: `torrent(${id}); return false;`,
            title,
          }).text(title);
          $row.find('.torrent_konyvjelzo2').attr('onclick', `konyvjelzo('${id}');`);
          $row.find('.box_alap_img').append($source.find('.box_alap_img').contents());
          $row.find('.box_feltoltve2').append($source.find('.box_feltoltve_other_short').contents());
          for (const column of ['.box_meret2', '.box_d2', '.box_s2', '.box_l2']) {
            $row.find(column).append($source.find(column).contents());
          }
          const detail = $('<div class="torrent_lenyilo" style="display:none">').attr('id', id)[0];
          addEntry(group, $info, { row: $row[0], detail, id, title }, true);
        });
        $button.remove();
        applyBlocklist();
      });
  }
})();
