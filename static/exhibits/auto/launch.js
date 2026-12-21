'use strict';

// The tour lives inside Library. Load its document only when the visitor enters.
(() => {
  const dialog = document.getElementById('factory-dialog');
  const entry = document.querySelector('.library-category--factory');
  const markup = document.getElementById('factory-document');
  const body = dialog.querySelector('.factory-screen');
  const target = /^#factory-tour(?:\/|$)/;
  let opener;
  let frame;
  function openTour() {
    if (dialog.open) {
      frame?.contentWindow.dispatchEvent(new Event('factoryroute'));
      return;
    }
    const theme = document.documentElement.dataset.scheme === 'dark' ? 'dark' : 'light';
    dialog.showModal();
    frame = document.createElement('iframe');
    frame.title = 'From Steel Coil to Car — interactive 3D factory tour';
    frame.srcdoc = '<!doctype html><html lang="en" data-theme="' + theme +
      '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>From Steel Coil to Car</title><link rel="stylesheet" href="/exhibits/auto/studio.css"></head><body>' +
      markup.innerHTML + '</body></html>';
    frame.addEventListener('load', () => {
      if (!frame) return;
      const doc = frame.contentDocument;
      const back = doc.getElementById('returnToLibrary');
      if (!back) return;
      back.onclick = closeTour;
      doc.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !e.defaultPrevented && !doc.querySelector('dialog[open]')) {
          e.preventDefault();
          closeTour();
        }
      });
      back.focus({preventScroll:true});
    });
    body.replaceChildren(frame);
  }
  function closeTour() {
    if (target.test(location.hash)) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    if (dialog.open) dialog.close();
    body.replaceChildren();
    frame = null;
    (opener || entry).focus({preventScroll:true});
    opener = null;
  }
  function sync() {
    if (target.test(location.hash)) openTour();
    else if (dialog.open) closeTour();
  }
  for (const link of document.querySelectorAll('a[href="#factory-tour"]')) {
    link.addEventListener('click', e => {
      if (e.button || e.altKey || e.metaKey || e.shiftKey || e.ctrlKey) return;
      e.preventDefault();
      opener = link;
      history.pushState({factoryTour:true}, '', link.hash);
      openTour();
    });
  }
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    const doc = frame?.contentDocument;
    if (doc?.body.classList.contains('focus-view')) doc.getElementById('focusView').click();
    else closeTour();
  });
  window.addEventListener('hashchange', sync);
  sync();
})();
