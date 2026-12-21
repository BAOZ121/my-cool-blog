'use strict';

(() => {
  const el = id => document.getElementById(id);
  const canvas = el('drawing'), ctx = canvas.getContext('2d');
  const progress = el('progress'), stepNav = el('steps');
  const slugs = stations.map(s => s.en.toLowerCase().replaceAll(' ', '-'));
  const duration = 6;
  const scope = el('playScope');
  let tourDuration = 0;
  const stationStarts = detail.map(steps => {
    const start = tourDuration;
    tourDuration += steps.length * duration;
    return start;
  });
  let station = -1, step = -1, time = 0, playing = false, speed = 1;
  let frame = 0, previous = 0, zoomed = false, pan = {x: 0, y: 0}, drag = null;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hash = (s, j) => '#factory-tour/' + slugs[s] + '/' + (j + 1);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const updateTimeline = createStationTimeline(el('stationTimeline'), stations, stationStarts, index => {
    select(index, 0, 'push', playing);
  });
  const viewer = document.querySelector('.viewer'), grid = el('cameraGrid');
  const panes = new Map([...grid.querySelectorAll('.camera-pane')].map((pane,i) => {
    pane.dataset.slot = i;
    return [pane.dataset.camera, pane];
  }));
  let mode = '3d';
  function cameraChanged(name, scale) {
    el('cameraPreset').value = name;
    el('zoomLevel').value = Math.round(scale * 100) + '%';
  }
  // The two 3D views own independent cameras and buffers. Promotion only changes
  // their layout, so it never resets a camera or starts another playback clock.
  const equipment = createEquipmentOverlay({
    redraw: draw,
    inspect(index) {
      if (mode !== '3d') chooseMode('3d');
      cameras['3d'].focus(index);
    }
  });
  const cameras = {
    '3d': createOrbitViewer(el('orbitCanvas'), cameraChanged, {onProject: equipment.project}),
    detail: createOrbitViewer(el('detailCanvas'), cameraChanged, {workshop:false})
  };
  function chooseMode(next, focus=false) {
    const target = panes.get(next);
    if (!target || target.hidden) return;
    const old = panes.get(mode);
    old.dataset.slot = target.dataset.slot;
    target.dataset.slot = '0';
    mode = next;
    for (const [id, pane] of panes) {
      const large = id === mode;
      pane.classList.toggle('is-main', large);
      pane.querySelector('.promote').hidden = large;
      const surface = pane.querySelector('canvas');
      surface.tabIndex = large ? 0 : -1;
      surface.inert = !large;
    }
    target.querySelector('.camera-head').append(el('viewTools'));
    el('cameraRow').hidden = el('orbitHint').hidden = mode === '2d';
    el('sectionTools').hidden = el('panHint').hidden = mode !== '2d';
    if (mode !== '2d') drag = null;
    const active = cameras[mode];
    if (active) cameraChanged(active.view, active.zoom);
    if (focus) target.querySelector('canvas').focus({preventScroll:true});
    draw();
  }
  for (const [id,pane] of panes) {
    pane.hidden = id === '2d' ? !ctx : !cameras[id].available;
    pane.querySelector('.promote').onclick = event => chooseMode(id, event.detail === 0);
  }
  const available = [...panes].filter(([,pane])=>!pane.hidden);
  grid.dataset.count = available.length;
  el('equipmentToggle').hidden = !cameras['3d'].available;
  el('smaller').onclick = () => cameras[mode].magnify(.8);
  el('larger').onclick = () => cameras[mode].magnify(1.25);
  el('resetCamera').onclick = () => cameras[mode].preset('iso', true);
  el('cameraPreset').onchange = e => cameras[mode].preset(e.target.value);

  function focusView(on) {
    const button = el('focusView');
    // Reserve the player space while it is enlarged, so exiting restores the same scroll position.
    if (on) viewer.parentElement.style.setProperty('--player-height', viewer.offsetHeight + 'px');
    else viewer.parentElement.style.removeProperty('--player-height');
    document.body.classList.toggle('focus-view', on);
    for (const node of document.querySelectorAll('.mast, .intro, .workspace > aside')) node.inert = on;
    const label = on ? 'Restore' : 'Expand';
    button.querySelector('span').textContent = label;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? label + ' (Esc)' : label;
    if (!on) button.focus({preventScroll:true});
    draw();
  }
  el('focusView').onclick = () => focusView(!document.body.classList.contains('focus-view'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('focus-view')) {
      e.preventDefault();
      focusView(false);
    }
  });

  function draw() {
    if (station < 0) return;
    // All three views sample exactly the same action and phase on every update,
    // including a paused seek, a resize and a transition to the next station.
    const phase = time / duration;
    cameras['3d'].set(station, step, phase);
    cameras.detail.set(station, step, phase);
    if (!ctx || !canvas.clientWidth || !canvas.clientHeight) return;
    const dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1),
      Math.sqrt(3500000/(canvas.clientWidth*canvas.clientHeight)));
    const w = Math.round(canvas.clientWidth*dpr), h = Math.round(canvas.clientHeight*dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    // Fit the same 900 × 440 drawing in either slot, without stretching circular parts.
    const scale = Math.min(w / 900, h / 440);
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, (w - 900*scale)/2, (h - 440*scale)/2);
    if (zoomed) {
      ctx.translate(450 + pan.x, 220 + pan.y);
      ctx.scale(1.85, 1.85); ctx.translate(-450, -220);
    }
    drawStudioBackground(ctx);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    studioDraw[station](ctx, step, phase);
    ctx.restore();
  }

  function timeText(value) {
    const seconds = Math.floor(value);
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }
  function totalDuration() {
    if (scope.value === 'tour') return tourDuration;
    return scope.value === 'station' ? duration * detail[station].length : duration;
  }
  function stationTime() { return step * duration + time; }
  function playhead() {
    if (scope.value === 'tour') return stationStarts[station] + stationTime();
    return scope.value === 'station' ? stationTime() : time;
  }
  function seekTo(position) {
    let local = clamp(position, 0, totalDuration());
    if (scope.value === 'step') { time = local; return; }
    let nextStation = station;
    if (scope.value === 'tour') {
      nextStation = 0;
      while (nextStation + 1 < stationStarts.length && stationStarts[nextStation + 1] <= local) nextStation++;
      local -= stationStarts[nextStation];
    }
    const nextStep = Math.min(Math.floor(local / duration), detail[nextStation].length - 1);
    const changedStation = station !== nextStation;
    time = local - nextStep * duration;
    if (changedStation || step !== nextStep) {
      station = nextStation; step = nextStep;
      if (changedStation) displayStation();
      displayStep('replace');
    }
  }
  function syncTransport() {
    const elapsed = playhead(), total = totalDuration();
    updateTimeline(station, stationTime() / (duration * detail[station].length));
    const current = timeText(elapsed) + ' / ' + timeText(total);
    progress.value = Math.round(elapsed / total * 1000);
    progress.setAttribute('aria-valuetext', stations[station].title + ', step ' + (step + 1) + ', ' + elapsed.toFixed(1) + ' of ' + total + ' seconds');
    if (el('clock').value !== current) el('clock').value = current;
    const idleLabel = scope.value === 'step' ? 'Play' : 'Play';
    const replayLabel = {tour:'Replay', station:'Replay', step:'Replay'}[scope.value];
    const playLabel = playing ? 'Pause' : elapsed >= total ? replayLabel : time > 0 ? 'Resume' : idleLabel;
    if (el('playText').textContent !== playLabel) el('playText').textContent = playLabel;
    el('play').classList.toggle('playing', playing);
  }
  function stop() {
    playing = false;
    cancelAnimationFrame(frame); frame = 0; previous = 0;
  }
  function tick(now) {
    frame = 0;
    if (!playing || document.hidden) return;
    seekTo(playhead() + (now - previous) / 1000 * speed);
    previous = now;
    if (playhead() >= totalDuration()) stop();
    draw(); syncTransport();
    if (playing) frame = requestAnimationFrame(tick);
  }
  function start() {
    if (!available.length) return;
    if (playhead() >= totalDuration()) seekTo(0);
    equipment.onPlay();
    playing = true; previous = performance.now();
    syncTransport();
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resetZoom() {
    zoomed = false; pan = {x: 0, y: 0}; drag = null;
    setZoomUi();
  }
  function setZoomUi() {
    canvas.classList.toggle('zoomed', zoomed);
    el('zoom').textContent = zoomed ? 'Reset zoom' : 'Zoom in';
    el('zoom').setAttribute('aria-pressed', String(zoomed));
    el('panHint').textContent = zoomed ? 'Drag to pan' : 'Zoom in and drag to pan';
  }
  function buildSteps() {
    stepNav.replaceChildren();
    detail[station].forEach(([name, , part], j) => {
      const a = document.createElement('a'); a.href = '/library/' + hash(station, j);
      const number = document.createElement('span'); number.className = 'num';
      number.textContent = String(j + 1).padStart(2, '0');
      const copy = document.createElement('span'), title = document.createElement('strong'), component = document.createElement('small');
      title.textContent = name; component.textContent = part;
      copy.append(title, component); a.append(number, copy);
      a.addEventListener('click', e => {
        if (e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
        e.preventDefault(); select(station, j, 'push', !reducedMotion.matches);
        if (matchMedia('(max-width:800px)').matches) viewer.scrollIntoView({block:'start'});
      });
      stepNav.append(a);
    });
  }
  function select(s, j, historyMode, autoplay) {
    stop();
    const stationChanged = s !== station;
    station = s; step = j; time = 0; resetZoom();
    if (stationChanged) {
      for (const camera of Object.values(cameras)) camera.preset('iso', true);
      displayStation();
    }
    displayStep(historyMode);
    draw(); syncTransport(); if (autoplay) start();
  }
  function displayStation() {
    buildSteps();
    equipment.setStation(station);
    const stage = stations[station];
    el('stationTitle').textContent = stage.title;
    el('sourceTitle').textContent = stage.title;
    el('sourceList').replaceChildren(...stage.links.map(([name, url]) => {
      const item = document.createElement('li'), link = document.createElement('a');
      link.textContent = name + ' ↗';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      item.append(link);
      return item;
    }));
  }
  function displayStep(historyMode) {
    const s = station, j = step;
    if (historyMode && parent.location.hash !== hash(s,j)) {
      // Keep Library as a single history entry, even during continuous playback.
      parent.history.replaceState(parent.history.state, '', hash(s, j));
    }
    const [name, description] = detail[s][j];
    [...stepNav.children].forEach((a, index) => {
      if (index === j) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    el('stepTitle').textContent = name; el('observation').textContent = description;
    el('stepCount').textContent = 'Step ' + (j + 1) + ' / 5';
    canvas.setAttribute('aria-label', stations[s].name + ' · ' + name + ', animated cross-section');
    for (const id of ['3d','detail']) {
      const pane = panes.get(id);
      pane.querySelector('canvas').setAttribute('aria-label', stations[s].name + ' · ' + name + ' · ' +
        pane.getAttribute('aria-label') + '. Arrow keys rotate, plus and minus zoom, and 0 resets the camera.');
    }
    document.title = name + ' · ' + stations[s].title + ' | DEX Factory Tour';
  }
  function restore() {
    const [slug, part] = parent.location.hash.slice('#factory-tour/'.length).split('/');
    const s = slugs.indexOf(slug);
    select(s >= 0 ? s : 0, s >= 0 && /^[1-5]$/.test(part) ? Number(part) - 1 : 0, 'replace', false);
  }

  el('play').onclick = () => { if (playing) { stop(); syncTransport(); } else start(); };
  el('restart').onclick = () => { stop(); seekTo(0); draw(); start(); };
  el('slow').onclick = () => {
    speed = speed === 1 ? .5 : 1;
    el('slow').setAttribute('aria-pressed', String(speed === .5));
  };
  scope.onchange = () => {
    const label = {tour:'Full tour progress', station:'Stage progress', step:'Step progress'};
    progress.setAttribute('aria-label', label[scope.value]);
    syncTransport();
  };
  progress.oninput = () => {
    stop(); seekTo(Number(progress.value) * totalDuration() / 1000); syncTransport(); draw();
  };
  el('zoom').onclick = () => {
    zoomed = !zoomed; pan = {x: 0, y: 0}; setZoomUi(); draw();
  };
  canvas.onpointerdown = e => {
    if (mode !== '2d' || !zoomed || e.button !== 0) return;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY}; canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const scale = Math.min(canvas.clientWidth/900,canvas.clientHeight/440);
    pan.x = clamp(pan.x + (e.clientX - drag.x)/scale, -382.5, 382.5);
    pan.y = clamp(pan.y + (e.clientY - drag.y)/scale, -187, 187);
    drag.x = e.clientX; drag.y = e.clientY; draw();
  };
  canvas.onlostpointercapture = () => { drag = null; };
  canvas.addEventListener('keydown', e => {
    if (!zoomed || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    pan.x = clamp(pan.x + (e.key === 'ArrowLeft' ? 45 : e.key === 'ArrowRight' ? -45 : 0), -382.5, 382.5);
    pan.y = clamp(pan.y + (e.key === 'ArrowUp' ? 35 : e.key === 'ArrowDown' ? -35 : 0), -187, 187);
    draw();
  });
  el('readLink').onclick = () => {
    stop();
    syncTransport();
    el('sources').showModal();
  };
  // Route changes are forwarded by the Library host.
  window.addEventListener('factoryroute', restore);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stop(); syncTransport(); }
  });
  if (!available.length) {
    el('play').disabled = el('restart').disabled = el('slow').disabled = el('zoom').disabled = progress.disabled = true;
    const note = document.createElement('p');
    note.textContent = 'Your browser cannot display the animation. Select a step for its description or open Sources.'; grid.replaceWith(note);
  }
  if (available.length) chooseMode(available[0][0]);
  restore();
  window.addEventListener('atlasthemechange', draw);
  const resize = new ResizeObserver(draw);
  for (const pane of panes.values()) resize.observe(pane.querySelector('.pane-image'));
})();
