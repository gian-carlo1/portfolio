import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../../../core/i18n/language.service';

/** Request path from source code to the visitor, one layer per build or deploy hop. */
@Component({
  selector: 'ol[appStackDiagram]',
  template: `
    @for (layer of story().stackLayers; track layer.title) {
      <li class="layer" [class.edge]="layer.edge">
        <span class="layer-mark" aria-hidden="true">{{ layer.mark }}</span>
        <span>
          <strong>{{ layer.title }}</strong>
          <code>{{ layer.detail }}</code>
        </span>
      </li>
      @if (layer.via) {
        <li class="via">{{ layer.via }}</li>
      }
    }
  `,
  styleUrl: './stack-diagram.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StackDiagramComponent {
  protected readonly story = inject(LanguageService).story;
}
