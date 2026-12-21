'use strict';

function createStationTimeline(host, stations, startTimes, onSelect) {
  const list = document.createElement('ol');
  const links = stations.map((station, index) => {
    const seconds = Math.floor(startTimes[index]);
    const minute = Math.floor(seconds / 60);
    const second = seconds % 60;
    const item = document.createElement('li');
    const link = document.createElement('a');
    const name = document.createElement('span');
    const time = document.createElement('span');
    const track = document.createElement('span');

    link.href = '/library/#factory-tour/' + station.en.toLowerCase().replaceAll(' ', '-') + '/1';
    name.className = 'timeline-name';
    name.textContent = station.name;
    time.className = 'timeline-time';
    time.textContent = minute + ':' + String(second).padStart(2, '0');
    track.className = 'timeline-track';
    track.setAttribute('aria-hidden', 'true');
    link.setAttribute('aria-label', station.title + ', starting at ' + time.textContent);
    link.append(time, track, name);
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      onSelect(index);
    });
    item.append(link);
    list.append(item);
    return link;
  });
  host.replaceChildren(list);

  let previous = -1;
  return function update(active, fraction) {
    const link = links[active];
    if (!link) return;
    if (previous !== active) {
      for (const [index, anchor] of links.entries()) {
        if (index === active) anchor.setAttribute('aria-current', 'step');
        else anchor.removeAttribute('aria-current');
        anchor.classList.toggle('is-complete', index < active);
        anchor.style.removeProperty('--station-progress');
      }
      previous = active;

      // Reveal the new station without moving the page or interrupting manual browsing between changes.
      if (host.scrollWidth > host.clientWidth) {
        const box = host.getBoundingClientRect();
        const target = link.getBoundingClientRect();
        if (target.left < box.left) host.scrollLeft += target.left - box.left - 2;
        else if (target.right > box.right) host.scrollLeft += target.right - box.right + Math.min(30, target.width / 3);
      }
    }
    link.style.setProperty('--station-progress', String(Math.min(1, Math.max(0, fraction || 0))));
  };
}
