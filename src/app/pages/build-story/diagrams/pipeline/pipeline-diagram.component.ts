import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../../../core/i18n/language.service';
import { PIPELINE_HUMAN_BEFORE } from '../../../../data/build-story-content';
import { DIAGRAM_ICON_PATHS } from '../diagram-icons';

/** Every change's path from issue to production, with the human sign-off on the track. */
@Component({
  selector: 'div[appPipelineDiagram]',
  template: `
    <ol class="pipe">
      @for (step of story().pipelineSteps; track step.title; let i = $index) {
        @if (i === humanBefore) {
          <li class="human">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icons.person" /></svg>
            {{ story().pipelineHuman }}
          </li>
        }
        <li class="step" [class.deploy]="step.deploy">
          <span class="step-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path [attr.d]="icons[step.icon]" /></svg>
          </span>
          <span class="step-index" aria-hidden="true">{{ '0' + (i + 1) }}</span>
          <h3>{{ step.title }}</h3>
          @if (step.code) {
            <code class="step-code">{{ step.code }}</code>
          }
          @if (step.badge) {
            <span class="step-badge">{{ step.badge }}</span>
          }
          @if (step.checks) {
            <ul class="checks">
              @for (check of step.checks; track check) {
                <li>{{ check }}</li>
              }
            </ul>
          }
          @if (step.description) {
            <p>{{ step.description }}</p>
          }
        </li>
      }
    </ol>
    <span class="packet" aria-hidden="true"></span>
    <span class="packet" aria-hidden="true"></span>
    <span class="packet" aria-hidden="true"></span>
    <div class="zones" aria-hidden="true">
      @for (zone of story().pipelineZones; track zone) {
        <span>{{ zone }}</span>
      }
    </div>
  `,
  styleUrl: './pipeline-diagram.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'surface-card pipeline' },
})
export class PipelineDiagramComponent {
  protected readonly story = inject(LanguageService).story;
  protected readonly humanBefore = PIPELINE_HUMAN_BEFORE;
  protected readonly icons = DIAGRAM_ICON_PATHS;
}
