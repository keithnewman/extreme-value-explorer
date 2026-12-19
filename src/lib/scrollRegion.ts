/**
 * Makes a scrolling box usable from the keyboard (WCAG 2.1.1).
 *
 * Not every browser lets the keyboard reach a scrolling box, so while the
 * box's content overflows it gets tabindex="0" (Tab to it, then scroll with the
 * arrow keys) and a role and name so screen readers say what it is. When the
 * content fits, these are removed so there's no needless stop in the tab order.
 *
 * Usage: <div class="table-scroll" {@attach scrollRegion('Table of probabilities')}>
 */
import type { Attachment } from 'svelte/attachments';

export function scrollRegion(label: string): Attachment<HTMLElement> {
  return (element) => {
    const update = () => {
      const scrollable =
        element.scrollHeight > element.clientHeight + 1 || element.scrollWidth > element.clientWidth + 1;
      if (scrollable) {
        element.tabIndex = 0;
        element.setAttribute('role', 'region');
        element.setAttribute('aria-label', label);
      } else {
        element.removeAttribute('tabindex');
        element.removeAttribute('role');
        element.removeAttribute('aria-label');
      }
    };

    // Check again when the box changes size (e.g. the window is resized) or its
    // content changes (e.g. a table gains a column).
    const resizes = new ResizeObserver(update);
    resizes.observe(element);
    const mutations = new MutationObserver(update);
    mutations.observe(element, { childList: true, subtree: true, characterData: true });
    // A web font arriving (e.g. KaTeX's maths fonts) can widen the content
    // without changing the box's size or its DOM, so check again then too.
    document.fonts.addEventListener('loadingdone', update);
    update();

    return () => {
      resizes.disconnect();
      mutations.disconnect();
      document.fonts.removeEventListener('loadingdone', update);
    };
  };
}
