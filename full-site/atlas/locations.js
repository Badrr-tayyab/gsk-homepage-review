'use strict';

const modes = [
  { id: 'glow', label: 'Night Lights', icon: 'sun', description: 'Select a glowing marker to open its site profile.' },
  { id: 'atlas', label: 'Paper Atlas', icon: 'map', description: 'Select a numbered pin for a note directly on the map.' },
  { id: 'directory', label: 'Site Directory', icon: 'list', description: 'Search by name or area. The map follows your selection.' },
  { id: 'areas', label: 'By Area', icon: 'layers', description: 'Browse the North, Central, and South area groups.' },
  { id: 'snapshot', label: 'At a Glance', icon: 'grid', description: 'Read every site’s headline numbers at a glance.' },
];

const areas = [
  { name: 'North', color: '#d87b68', text: 'Kitchen and community meal sites', center: [706, 155] },
  { name: 'Central', color: '#d1a050', text: 'Preparation and distribution sites', center: [478, 278] },
  { name: 'South', color: '#7fa38c', text: 'Kitchen and support sites', center: [234, 379] },
];

const sites = [
  { id: 1, name: 'North Kitchen', area: 'North', type: 'Community kitchen', meals: 1400, volunteers: 24, x: 728, y: 138, note: 'Volunteers prepare hot meals in large batches for the surrounding community.' },
  { id: 2, name: 'Coast Kitchen', area: 'North', type: 'Community kitchen', meals: 950, volunteers: 17, x: 647, y: 173, note: 'A rotating volunteer team helps prepare and portion daily meals.' },
  { id: 3, name: 'North Meal Point', area: 'North', type: 'Distribution point', meals: 680, volunteers: 12, x: 681, y: 208, note: 'The distribution team portions prepared meals for collection by local families.' },
  { id: 4, name: 'Market Kitchen', area: 'Central', type: 'Community kitchen', meals: 1100, volunteers: 22, x: 547, y: 221, note: 'The kitchen team coordinates ingredients and cooks for nearby meal points.' },
  { id: 5, name: 'Central Kitchen', area: 'Central', type: 'Community kitchen', meals: 1650, volunteers: 30, x: 510, y: 287, note: 'A larger cooking team prepares hot meals and portions them for distribution.' },
  { id: 6, name: 'Central Meal Point', area: 'Central', type: 'Distribution point', meals: 740, volunteers: 14, x: 430, y: 273, note: 'Volunteers receive prepared food and help serve it at the meal point.' },
  { id: 7, name: 'Central Prep Hub', area: 'Central', type: 'Preparation hub', meals: null, volunteers: 9, x: 394, y: 324, note: 'The team sorts ingredients and packs supplies for the kitchens.' },
  { id: 8, name: 'South Kitchen', area: 'South', type: 'Community kitchen', meals: 1300, volunteers: 23, x: 310, y: 340, note: 'The kitchen serves cooked meals and supports nearby distribution teams.' },
  { id: 9, name: 'South Meal Point', area: 'South', type: 'Distribution point', meals: 560, volunteers: 10, x: 251, y: 391, note: 'Volunteers organize the serving area and portion meals as they arrive.' },
  { id: 10, name: 'South Prep Hub', area: 'South', type: 'Preparation hub', meals: null, volunteers: 8, x: 180, y: 402, note: 'The prep team organizes supplies for kitchen teams in the surrounding area.' },
];

const icons = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 5 9 5 9-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  pin: '<path d="M19 9c0 5-7 11-7 11S5 14 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2.4"/>',
  search: '<circle cx="10" cy="10" r="5.5"/><path d="m14 14 5 5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron: '<path d="m8 5 7 7-7 7"/>',
};

const $ = (selector, scope = document) => scope.querySelector(selector);
const icon = name => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + icons[name] + '</svg>';
const number = value => value == null ? '—' : value.toLocaleString('en');
const index = value => String(value).padStart(2, '0');
const byArea = name => sites.filter(site => site.area === name);
const kitchenCount = sites.filter(site => site.type === 'Community kitchen').length;
const mode = modes.find(item => item.id === (new URLSearchParams(location.search).get('view') || 'atlas')) || modes[0];
const concept = $('#concept');
let selected = sites[0];
let expandedArea = selected.area;
let atlasOpen = true;
let query = '';

$('#views').innerHTML = modes.map((item, i) => '<a class="view" href="?view=' + item.id + '" ' + (item === mode ? 'aria-current="page"' : '') + '><span class="view-index">' + index(i + 1) + '</span>' + icon(item.icon) + '<span>' + item.label + '</span></a>').join('');
$('#modeDescription').textContent = mode.description;

const land = 'M129 421 Q166 405 217 374 Q325 307 402 246 Q520 160 615 119 Q686 90 723 61 L753 76 L790 126 L777 151 L793 174 L760 203 L721 214 L691 239 L653 251 L615 278 L566 305 L531 319 L504 343 L467 354 L424 377 L394 386 L362 413 L307 428 L258 449 L210 455 L178 449 L151 461 Z';
const coast = 'M122 423 Q166 405 217 374 Q325 307 402 246 Q520 160 615 119 Q686 90 723 61';
const mapArt = '<svg class="cartography" viewBox="0 0 900 500" preserveAspectRatio="none" aria-hidden="true">' +
  '<defs><pattern id="mesh" width="31" height="31" patternUnits="userSpaceOnUse"><path d="M31 0H0v31" class="grid-line" fill="none"/></pattern><pattern id="texture" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8 8 0" class="texture-line"/></pattern><clipPath id="landmask"><path d="' + land + '"/></clipPath></defs>' +
  '<rect width="900" height="500" fill="url(#mesh)"/><g class="sea-lines" fill="none"><path d="M-50 437Q112 409 245 300T485 131 737 -12"/><path d="M-50 409Q112 381 245 272T485 103 737 -40"/><path d="M-50 378Q112 350 245 241T485 72 737 -71"/><path d="M-50 340Q112 312 245 203T485 34 737 -109"/><path d="M-50 291Q112 263 245 154T485 -15 737 -158"/><path d="M-50 235Q112 207 245 98T485 -71 737 -214"/></g>' +
  '<path d="' + land + '" class="land"/><rect width="900" height="500" fill="url(#texture)" clip-path="url(#landmask)"/><path d="' + coast + '" class="coast" fill="none"/>' +
  '<g fill="none" class="boundary"><path d="M583 134Q579 194 653 251"/><path d="M348 287Q368 350 424 377"/></g>' +
  '</svg>';

function markers() {
  const numbered = mode.id === 'atlas' || mode.id === 'directory';
  return sites.map(site => {
    const area = areas.find(item => item.name === site.area);
    return '<button type="button" class="marker ' + (numbered ? 'numbered' : '') + '" data-site="' + site.id + '" aria-label="' + site.name + '" aria-pressed="false" style="--x:' + (site.x / 9) + '%;--y:' + (site.y / 5) + '%;--pin:' + area.color + '"><span>' + (numbered ? index(site.id) : '') + '</span><b class="tip">' + site.name + '</b></button>';
  }).join('');
}

function map() {
  return '<div class="map" aria-label="Schematic location map">' +
    '<div class="map-title">' + icon('pin') + '<span>Gaza location map</span></div>' +
    '<div class="compass" aria-hidden="true">N<span>↑</span></div>' +
    '<div class="map-body">' + mapArt +
    '<span class="sea-label">Mediterranean Sea</span>' +
    '<span class="area-label north">North</span><span class="area-label central">Central</span><span class="area-label south">South</span>' +
    markers() + (mode.id === 'atlas' ? '<aside id="mapNote" class="map-note" aria-live="polite"></aside>' : '') +
    '</div><div class="map-foot"><span><i></i> ' + sites.length + ' sample sites</span><span>Schematic map</span></div></div>';
}

function stats(site) {
  return '<dl class="stats"><div><dt>Meals / day</dt><dd>' + number(site.meals) + '</dd></div><div><dt>Volunteers</dt><dd>' + number(site.volunteers) + '</dd></div></dl>';
}

function profile(site) {
  return '<span class="tag"><i></i>' + site.area + ' · ' + site.type + '</span><h2>' + site.name + '</h2><p>' + site.note + '</p>' + stats(site);
}

function row(site, style) {
  const info = style === 'counts' ? '<strong>' + number(site.meals) + '</strong>' : '<small>' + site.area + ' · ' + site.type + '</small>';
  return '<button type="button" class="site-row" data-site="' + site.id + '" aria-pressed="false"><span class="site-index">' + index(site.id) + '</span><span class="site-label"><b>' + site.name + '</b>' + (style === 'counts' ? '' : info) + '</span>' + (style === 'counts' ? info : icon('chevron')) + '</button>';
}

if (mode.id === 'glow') {
  concept.innerHTML = '<div class="layout glow">' + map() +
    '<aside class="profile"><div class="profile-top"><span class="eyebrow">Site profile</span>' + icon('pin') + '</div><div class="profile-body" id="details" aria-live="polite"></div>' +
    '<div class="stepper"><span id="stepCount"></span><div><button type="button" data-step="-1" aria-label="Previous site">←</button><button type="button" data-step="1" aria-label="Next site">→</button></div></div></aside></div>';
} else if (mode.id === 'atlas') {
  concept.innerHTML = '<div class="layout atlas">' + map() +
    '<div id="mobileNote" class="mobile-note" aria-live="polite"></div><div class="atlas-key" aria-label="Map key">' + sites.map(site => row(site, 'key')).join('') + '</div></div>';
} else if (mode.id === 'directory') {
  concept.innerHTML = '<div class="layout directory"><aside class="directory-list"><label class="search">' + icon('search') + '<input type="search" id="siteSearch" placeholder="Search by site or area" aria-label="Search by site or area"></label><p class="result-count" id="resultCount" aria-live="polite"></p><div id="searchList" class="search-list"></div></aside><div>' + map() + '<div class="detail-strip" id="details" aria-live="polite"></div></div></div>';
} else if (mode.id === 'areas') {
  concept.innerHTML = '<div class="layout area-layout"><div class="area-list">' + areas.map(area => '<section class="area-card" style="--area-color:' + area.color + '"><h2><button type="button" data-area="' + area.name + '" aria-expanded="false" aria-controls="area-' + area.name + '"><i></i><span>' + area.name + '<small>' + area.text + '</small></span><span class="area-count">' + byArea(area.name).length + ' sites</span>' + icon('chevron') + '</button></h2><div class="area-sites" id="area-' + area.name + '" hidden>' + byArea(area.name).map(site => row(site, 'area')).join('') + '</div></section>').join('') + '</div><div>' + map() + '<div class="detail-strip" id="details" aria-live="polite"></div></div></div>';
} else {
  concept.innerHTML = '<div class="layout snapshot"><div class="summary"><div>' + icon('pin') + '<strong>' + sites.length + '</strong><span>Sample sites</span></div><div>' + icon('layers') + '<strong>' + areas.length + '</strong><span>Areas</span></div><div>' + icon('sun') + '<strong>' + kitchenCount + '</strong><span>Community kitchens</span></div></div><div class="snapshot-body"><div>' + map() + '</div><aside class="ledger"><div class="ledger-head"><span>Site</span><span>Meals / day</span></div>' + sites.map(site => row(site, 'counts')).join('') + '</aside></div><div class="detail-strip" id="details" aria-live="polite"></div></div>';
}

function updateSearch() {
  const matches = sites.filter(site => [site.name, site.area, site.type].join(' ').toLowerCase().includes(query));
  $('#resultCount').textContent = matches.length + (matches.length === 1 ? ' site' : ' sites');
  $('#searchList').innerHTML = matches.length ? matches.map(site => row(site, 'list')).join('') : '<p class="empty">No sites found. Try an area like North.</p>';
  for (const marker of concept.querySelectorAll('.marker')) {
    marker.classList.toggle('dimmed', !matches.some(site => site.id === Number(marker.dataset.site)));
  }
}

function update() {
  for (const node of concept.querySelectorAll('[data-site]')) {
    const active = Number(node.dataset.site) === selected.id && (mode.id !== 'atlas' || atlasOpen);
    node.setAttribute('aria-pressed', String(active));
  }

  const details = $('#details');
  if (details) details.innerHTML = profile(selected);

  const stepCount = $('#stepCount');
  if (stepCount) stepCount.textContent = 'Site ' + index(sites.indexOf(selected) + 1) + ' / ' + index(sites.length);

  for (const button of concept.querySelectorAll('[data-area]')) {
    const open = button.dataset.area === expandedArea;
    button.setAttribute('aria-expanded', String(open));
    document.getElementById('area-' + button.dataset.area).hidden = !open;
  }

  if (mode.id === 'atlas') {
    const note = '<button type="button" class="close-note" aria-label="Close site note">×</button>' + profile(selected);
    for (const target of [$('#mapNote'), $('#mobileNote')]) {
      target.hidden = !atlasOpen;
      target.innerHTML = atlasOpen ? note : '';
    }
    $('#mapNote').classList.toggle('left-side', selected.x > 465);
  }
}

concept.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;

  if (button.dataset.site) {
    selected = sites.find(site => site.id === Number(button.dataset.site));
    expandedArea = selected.area;
    if (mode.id === 'directory' && button.classList.contains('dimmed')) {
      $('#siteSearch').value = query = '';
      updateSearch();
    }
    atlasOpen = true;
  }

  if (button.dataset.step) {
    const next = (sites.indexOf(selected) + Number(button.dataset.step) + sites.length) % sites.length;
    selected = sites[next];
  }

  if (button.dataset.area) expandedArea = expandedArea === button.dataset.area ? '' : button.dataset.area;

  if (button.classList.contains('close-note')) {
    atlasOpen = false;
    $('.marker[data-site="' + selected.id + '"]').focus();
  }

  update();
});

if (mode.id === 'directory') {
  $('#siteSearch').addEventListener('input', event => {
    query = event.target.value.trim().toLowerCase();
    updateSearch();
    update();
  });
  updateSearch();
}
update();
