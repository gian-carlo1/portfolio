import { Component } from '@angular/core';
import { fakeAsync, flushMicrotasks, TestBed, tick } from '@angular/core/testing';
import { ClipboardService } from '../../core/services/clipboard.service';
import { COPIED_FEEDBACK_MS, CopyToClipboardDirective } from './copy-to-clipboard.directive';

@Component({
  imports: [CopyToClipboardDirective],
  template: `<button type="button" [appCopyToClipboard]="text">Copy</button>`,
})
class HostComponent {
  text = 'hello@example.com';
}

describe('CopyToClipboardDirective', () => {
  let copy: jasmine.Spy<(text: string) => Promise<boolean>>;

  beforeEach(() => {
    copy = jasmine.createSpy('copy');
    TestBed.configureTestingModule({
      providers: [{ provide: ClipboardService, useValue: { copy } }],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button') as HTMLButtonElement;
    return { fixture, button };
  }

  it('should copy the bound text and flash the copied class', fakeAsync(() => {
    copy.and.resolveTo(true);
    const { fixture, button } = render();

    button.click();
    flushMicrotasks();
    fixture.detectChanges();

    expect(copy).toHaveBeenCalledWith('hello@example.com');
    expect(button.classList).toContain('copied');

    tick(COPIED_FEEDBACK_MS);
    fixture.detectChanges();
    expect(button.classList).not.toContain('copied');
  }));

  it('should not show feedback when copying fails', fakeAsync(() => {
    copy.and.resolveTo(false);
    const { fixture, button } = render();

    button.click();
    flushMicrotasks();
    fixture.detectChanges();

    expect(button.classList).not.toContain('copied');
  }));
});
