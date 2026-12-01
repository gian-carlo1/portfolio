import { releasePointerFocus } from './release-pointer-focus';

describe('releasePointerFocus', () => {
  let button: HTMLButtonElement;

  beforeEach(() => {
    button = document.createElement('button');
    document.body.appendChild(button);
    button.focus();
  });

  afterEach(() => button.remove());

  function clickWithDetail(detail: number): void {
    button.addEventListener('click', releasePointerFocus, { once: true });
    button.dispatchEvent(new MouseEvent('click', { detail }));
  }

  it('should blur the control after a pointer click', () => {
    clickWithDetail(1);
    expect(document.activeElement).not.toBe(button);
  });

  it('should keep focus after keyboard activation', () => {
    clickWithDetail(0);
    expect(document.activeElement).toBe(button);
  });
});
