import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconName } from '../../shared/icon/icon-paths';
import { IconComponent } from '../../shared/icon/icon.component';

export interface StatusItem {
  readonly icon: IconName;
  readonly label: string;
  readonly value: string;
}

/** Icon + label/value card, e.g. "Working at …": `<article appStatusCard [item]="item"></article>`. */
@Component({
  selector: 'article[appStatusCard]',
  imports: [IconComponent],
  template: `
    <div class="status-icon" aria-hidden="true">
      <svg [appIcon]="item().icon" width="28" height="28"></svg>
    </div>
    <div>
      <p class="status-label">{{ item().label }}</p>
      <p class="status-value">{{ item().value }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'surface-card status-card reveal' },
})
export class StatusCardComponent {
  readonly item = input.required<StatusItem>();
}
