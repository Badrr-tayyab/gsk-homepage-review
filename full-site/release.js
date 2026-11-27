(() => {
  const config = window.GSKRelease || {};
  if (config.trackDonation) document.addEventListener('click', event => {
    const link = event.target.closest('a.gift-cta,a.nav-donate,a.mobile-donate,a.footer-donate,.closing a');
    if (!link || typeof window.gtag !== 'function') return;
    const placement = link.matches('.gift-cta') ? 'donation_panel' : link.matches('.nav-donate,.mobile-donate') ? 'header' : 'closing';
    window.gtag('event', 'gsk_donate_click', { placement });
  }, { capture: true });
  const rail = document.querySelector('.voices .voice-window');
  if (rail) {
    rail.tabIndex = 0;
    const move = (direction) => {
      const card = rail.querySelector('.voice-card');
      if (!card) return;
      const rtl = getComputedStyle(rail).direction === 'rtl';
      rail.scrollBy({ left: direction * (rtl ? -1 : 1) * (card.getBoundingClientRect().width + 14), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };
    document.querySelector('[data-voice-back]')?.addEventListener('click', () => move(-1));
    document.querySelector('[data-voice-next]')?.addEventListener('click', () => move(1));
  }
  document.querySelectorAll('[data-notice-id]').forEach(notice => {
    const key = 'gsk-notice-' + notice.dataset.noticeId;
    try { if (sessionStorage.getItem(key)) notice.remove(); } catch {}
    notice.querySelector('button')?.addEventListener('click', () => {
      try { sessionStorage.setItem(key, '1'); } catch {}
      notice.remove();
    });
  });
  const grid = document.querySelector('[data-photo-grid]');
  const dialog = document.querySelector('[data-update-dialog]');
  let sort = 'latest', page = 1, pending = false, trigger, requestSerial = 0;
  const text = (tag, value, className) => {
    const node = document.createElement(tag);
    node.textContent = value || '';
    if (className) node.className = className;
    return node;
  };
  const api = async (path, options) => {
    const [route, query] = path.split('?', 2);
    const endpoint = new URL(config.api, location.href);
    if (endpoint.searchParams.has('rest_route')) {
      endpoint.searchParams.set('rest_route', endpoint.searchParams.get('rest_route') + route);
    } else {
      endpoint.pathname += route;
    }
    new URLSearchParams(query).forEach((value, key) => endpoint.searchParams.set(key, value));
    const response = await fetch(endpoint, options);
    if (!response.ok) throw new Error('This update is unavailable. Please try again.');
    return response.json();
  };
  const close = () => dialog?.close();
  dialog?.querySelector('[data-close-dialog]').addEventListener('click', close);
  dialog?.addEventListener('close', () => {
    dialog.querySelectorAll('iframe').forEach(frame => frame.remove());
    trigger?.focus({ preventScroll: true });
    if (new URL(location.href).searchParams.has('photo-update')) {
      const url = new URL(location.href);
      url.searchParams.delete('photo-update');
      history.replaceState(null, '', url);
    }
  });
  const openAlbum = async (id, button) => {
    trigger = button;
    const target = dialog.querySelector('[data-update-detail]');
    target.replaceChildren(text('p', 'Loading photos…'));
    dialog.showModal();
    const url = new URL(location.href);
    url.searchParams.set('photo-update', id);
    history.replaceState(null, '', url);
    dialog.scrollTop = 0;
    try {
      const album = config.albums ? config.albums.find(item => item.id === id) : await api('albums/' + id);
      target.replaceChildren(text('h2', album.title), text('time', album.date));
      const description = document.createElement('div');
      description.className = 'update-description';
      // Description is sanitized by WordPress before the API response.
      description.innerHTML = album.description || '';
      target.append(description);
      if (album.credit) target.append(text('p', album.credit));
      const gallery = document.createElement('div');
      gallery.className = 'detail-masonry';
      for (const photo of album.photos || []) {
        const figure = document.createElement('figure');
        const img = new Image();
        img.src = photo.url;
        img.alt = photo.alt || album.title;
        img.loading = 'lazy';
        figure.append(img);
        if (photo.caption) figure.append(text('figcaption', photo.caption));
        gallery.append(figure);
      }
      target.append(gallery);
      if (!config.albums) api('albums/' + id + '/view', { method: 'POST' }).catch(() => {});
    } catch (error) { target.replaceChildren(text('p', error.message)); }
  };
  const load = async (reset = false) => {
    if (pending && !reset) return;
    const serial = ++requestSerial;
    pending = true;
    const status = document.querySelector('[data-photo-status]');
    const more = document.querySelector('[data-load-photos]');
    status.textContent = 'Loading photo updates…';
    more.disabled = true;
    if (reset) { page = 1; grid.replaceChildren(); }
    try {
      let data;
      if (config.albums) {
        const sorted = [...config.albums].sort((a, b) => sort === 'views' ? (b.views || 0) - (a.views || 0) : sort === 'oldest' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
        data = { items: sorted.slice((page - 1) * 18, page * 18), more: sorted.length > page * 18 };
      } else data = await api('albums?sort=' + sort + '&page=' + page);
      if (serial !== requestSerial) return;
      for (const album of data.items.filter(item => item.cover)) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'photo-card';
        const img = new Image();
        img.src = album.cover;
        img.alt = album.alt || album.title;
        img.loading = 'lazy';
        card.append(img, text('strong', album.title), text('time', album.date));
        card.addEventListener('click', () => openAlbum(album.id, card));
        grid.append(card);
      }
      status.textContent = grid.children.length ? '' : 'Photo updates will appear here when the team publishes them.';
      more.hidden = !data.more;
      page++;
    } catch (error) { status.textContent = error.message; }
    finally { if (serial === requestSerial) { pending = false; more.disabled = false; } }
  };
  if (grid) {
    load();
    const selected = new URL(location.href).searchParams.get('photo-update');
    if (/^\d+$/.test(selected || '')) openAlbum(Number(selected), null);
    document.querySelector('[data-load-photos]').addEventListener('click', () => load());
    document.querySelectorAll('[data-sort]').forEach(button => button.addEventListener('click', () => {
      sort = button.dataset.sort;
      document.querySelectorAll('[data-sort]').forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
      load(true);
    }));
  }
  if (dialog) document.querySelectorAll('[data-video-url]').forEach(card => card.addEventListener('click', event => {
    const url = new URL(card.dataset.videoUrl);
    const host = url.hostname.replace(/^www\./, '');
    const path = url.pathname.split('/').filter(Boolean);
    const id = host === 'youtu.be' ? path[0] : host === 'youtube.com' ? url.searchParams.get('v') || (['shorts', 'embed', 'live'].includes(path[0]) ? path[1] : '') : '';
    if (!/^[A-Za-z0-9_-]{11}$/.test(id || '') || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    trigger = card;
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
    frame.title = 'YouTube video';
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    dialog.querySelector('[data-update-detail]').replaceChildren(frame);
    dialog.showModal();
  }));
  document.querySelector('[data-video-pause]')?.addEventListener('click', event => {
    const paused = document.querySelector('.daily-videos').classList.toggle('paused');
    event.currentTarget.textContent = paused ? 'Play videos' : 'Pause videos';
  });
  document.querySelectorAll('[data-location]').forEach(button => button.addEventListener('click', () => {
    const data = JSON.parse(button.dataset.location);
    const detail = document.querySelector('.atlas-detail');
    document.querySelectorAll('[data-location]').forEach(pin => pin.setAttribute('aria-pressed', String(pin.dataset.locationId === button.dataset.locationId)));
    const exit = text('button', 'Close ×');
    exit.type = 'button';
    exit.addEventListener('click', () => {
      detail.hidden = true;
      document.querySelectorAll('[data-location]').forEach(pin => pin.setAttribute('aria-pressed', 'false'));
      button.focus({ preventScroll: true });
    });
    const body = document.createElement('div');
    body.innerHTML = data.description;
    detail.replaceChildren(exit, text('h3', data.title), text('p', data.area), body);
    if (data.figure && data.label && data.period) detail.append(text('p', data.figure + ' ' + data.label + ' · ' + data.period));
    detail.hidden = false;
  }));
})();
