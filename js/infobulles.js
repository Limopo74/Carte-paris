const BUTTON = 'button, [role="button"], input:is([type="button"], [type="submit"], [type="reset"]), a:is(.btn, .menu-row), summary';
const HOLD_MS = 480;
const TOUCH_VISIBLE_MS = 2600;
const MARGIN = 8;

const control = (element) => element instanceof Element ? element.closest(BUTTON) : null;
const clean = (text) => text?.replace(/\s+/g, ' ').trim() || '';
const byId = (ids) => clean(ids?.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' '));

function labelOf(button) {
  return clean(button.getAttribute('aria-label')) || byId(button.getAttribute('aria-labelledby')) ||
    clean(button.querySelector('.menu-title, .item-name, .more-name')?.textContent) ||
    clean(button.innerText || button.value);
}

export function installTooltips() {
  const bubble = document.createElement('div');
  bubble.id = 'buttonTooltip';
  bubble.className = 'button-tooltip';
  bubble.setAttribute('role', 'tooltip');
  bubble.hidden = true;
  document.body.append(bubble);

  let anchor = null;
  let previousDescription = null;
  let hold = null;
  let blockedClick = null;
  let dismissal = 0;
  let focusByKeyboard = true;
  let hoverLeave = 0;
  const canHover = window.matchMedia('(any-hover: hover)');
  const observer = new MutationObserver(() => {
    if (anchor && (!anchor.isConnected || !anchor.getClientRects().length)) hide();
  });

  function hide() {
    clearTimeout(dismissal);
    clearTimeout(hoverLeave);
    observer.disconnect();
    bubble.hidden = true;
    if (anchor && previousDescription !== null) {
      if (previousDescription) anchor.setAttribute('aria-describedby', previousDescription);
      else anchor.removeAttribute('aria-describedby');
    }
    anchor = null;
    previousDescription = null;
  }

  function show(button) {
    if (!button.getClientRects().length) return false;
    const name = labelOf(button);
    const native = clean(button.getAttribute('title'));
    if (native) {
      button.dataset.tooltip = native;
      if (!name) button.setAttribute('aria-label', native);
      button.removeAttribute('title');
    }
    const text = clean(button.dataset.tooltip) || name;
    if (!text) return false;

    hide();
    anchor = button;
    bubble.textContent = text;
    if (name && text !== name) {
      previousDescription = button.getAttribute('aria-describedby') ?? '';
      button.setAttribute('aria-describedby', [previousDescription, bubble.id].filter(Boolean).join(' '));
    }
    bubble.hidden = false;

    const rect = button.getBoundingClientRect();
    const maxWidth = document.documentElement.clientWidth - MARGIN;
    const maxHeight = document.documentElement.clientHeight - MARGIN;
    const left = rect.left + (rect.width - bubble.offsetWidth) / 2;
    const top = rect.bottom + MARGIN + bubble.offsetHeight <= maxHeight
      ? rect.bottom + MARGIN : rect.top - MARGIN - bubble.offsetHeight;
    bubble.style.left = `${Math.max(MARGIN, Math.min(left, maxWidth - bubble.offsetWidth))}px`;
    bubble.style.top = `${Math.max(MARGIN, Math.min(top, maxHeight - bubble.offsetHeight))}px`;
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    return true;
  }

  function cancelHold() {
    if (hold) clearTimeout(hold.timer);
    hold = null;
  }

  function showHold() {
    if (hold && show(hold.button)) {
      blockedClick = hold.button;
      dismissal = setTimeout(hide, TOUCH_VISIBLE_MS);
    }
  }

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch' || !canHover.matches) return;
    if (bubble.contains(event.target)) { clearTimeout(hoverLeave); return; }
    const button = control(event.target);
    if (button && control(event.relatedTarget) !== button) show(button);
  });

  document.addEventListener('pointerout', (event) => {
    if (event.pointerType === 'touch' || !canHover.matches || !anchor ||
        (control(event.target) !== anchor && !bubble.contains(event.target)) ||
        anchor === control(event.relatedTarget) || bubble.contains(event.relatedTarget) ||
        (focusByKeyboard && anchor === document.activeElement)) return;
    hoverLeave = setTimeout(hide, 160);
  });

  bubble.addEventListener('pointerenter', () => clearTimeout(hoverLeave));

  document.addEventListener('focusin', (event) => {
    const button = control(event.target);
    if (button && focusByKeyboard) show(button);
  });
  document.addEventListener('focusout', (event) => {
    if (anchor === control(event.target)) hide();
  });

  document.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) return;
    focusByKeyboard = false;
    cancelHold();
    blockedClick = null;
    hide();
    const button = control(event.target);
    if (event.pointerType !== 'touch' || !button || button.matches(':disabled, [data-long-press]')) return;
    hold = { button, id: event.pointerId, x: event.clientX, y: event.clientY, timer: setTimeout(showHold, HOLD_MS) };
  }, { capture: true, passive: true });

  document.addEventListener('pointermove', (event) => {
    if (hold?.id === event.pointerId && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > 10) {
      cancelHold();
      hide();
    }
  }, { capture: true, passive: true });
  for (const type of ['pointerup', 'pointercancel']) {
    document.addEventListener(type, (event) => {
      if (hold?.id === event.pointerId) cancelHold();
    }, { capture: true, passive: true });
  }

  document.addEventListener('contextmenu', (event) => {
    if (hold && control(event.target) === hold.button) {
      event.preventDefault();
      clearTimeout(hold.timer);
      showHold();
    }
  }, true);

  document.addEventListener('click', (event) => {
    if (blockedClick && event.detail > 0 && control(event.target) === blockedClick) {
      event.preventDefault();
      event.stopImmediatePropagation();
      blockedClick = null;
      return;
    }
    hide();
  }, true);

  document.addEventListener('keydown', (event) => {
    focusByKeyboard = true;
    if (event.key === 'Escape') { cancelHold(); hide(); }
  }, true);
  const reset = () => { cancelHold(); hide(); };
  window.addEventListener('resize', reset);
  window.addEventListener('scroll', reset, true);
}
