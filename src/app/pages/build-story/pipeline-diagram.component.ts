import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PIPELINE_HUMAN_BEFORE, PIPELINE_STEPS, PipelineIcon } from '../../data/build-story-content';

/** Stroke icons drawn on a 24×24 grid. */
const ICON_PATHS: Record<PipelineIcon | 'person', string> = {
  issue: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  agent:
    'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z',
  branch:
    'M4 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 19a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 7v10M18 9c0 5-6 4-11 8.5',
  gates: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4',
  cloud: 'M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.1 4.5 4.5 0 0 0 7 18z',
  globe: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  person: 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0',
};

/** Every change's path from issue to production, with the human sign-off on the track. */
@Component({
  selector: 'div[appPipelineDiagram]',
  template: `
    <ol class="pipe">
      @for (step of steps; track step.title; let i = $index) {
        @if (i === humanBefore) {
          <li class="human">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icons.person" /></svg>
            you confirm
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
      <span>Agentic</span>
      <span>Verification</span>
      <span>Cloudflare Workers</span>
    </div>
  `,
  styleUrl: './pipeline-diagram.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'surface-card pipeline' },
})
export class PipelineDiagramComponent {
  protected readonly steps = PIPELINE_STEPS;
  protected readonly humanBefore = PIPELINE_HUMAN_BEFORE;
  protected readonly icons = ICON_PATHS;
}
