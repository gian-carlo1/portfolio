/** Blurs a control after a pointer click; keyboard activation (`event.detail === 0`) keeps focus. */
export function releasePointerFocus(event: MouseEvent): void {
  if (event.detail > 0 && event.currentTarget instanceof HTMLElement) {
    event.currentTarget.blur();
  }
}
