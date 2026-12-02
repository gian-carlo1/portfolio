import { ChangeDetectionStrategy, Component } from '@angular/core';
import { STACK_LAYERS } from '../../../../data/build-story-content';

/** Request path from source code to the visitor, one layer per build or deploy hop. */
@Component({
  selector: 'ol[appStackDiagram]',
  template: `
    @for (layer of stack; track layer.title) {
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
  protected readonly stack = STACK_LAYERS;
}
