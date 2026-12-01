import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ClipboardService } from './clipboard.service';

describe('ClipboardService', () => {
  it('should write the text to the clipboard in the browser', async () => {
    TestBed.configureTestingModule({});
    const writeText = spyOn(navigator.clipboard, 'writeText').and.resolveTo();

    await expectAsync(TestBed.inject(ClipboardService).copy('hello')).toBeResolvedTo(true);
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('should report failure when clipboard access is denied', async () => {
    TestBed.configureTestingModule({});
    spyOn(navigator.clipboard, 'writeText').and.rejectWith(new DOMException('denied', 'NotAllowedError'));

    await expectAsync(TestBed.inject(ClipboardService).copy('hello')).toBeResolvedTo(false);
  });

  it('should not touch the clipboard on the server', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const writeText = spyOn(navigator.clipboard, 'writeText');

    await expectAsync(TestBed.inject(ClipboardService).copy('hello')).toBeResolvedTo(false);
    expect(writeText).not.toHaveBeenCalled();
  });
});
