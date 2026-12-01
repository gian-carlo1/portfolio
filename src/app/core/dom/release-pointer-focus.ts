/**
 * Drops focus after a mouse/touch click so the control does not stay highlighted.
 * Keyboard activation (`event.detail === 0`) keeps focus for accessibility.
 */
export function releasePointerFocus(event: MouseEvent): void {
  if (event.detail > 0 && event.currentTarget instanceof HTMLElement) {
    event.currentTarget.blur();
  }
}
