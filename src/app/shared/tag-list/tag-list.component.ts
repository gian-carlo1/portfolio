import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** A row of technology tags: `<div appTagList [tags]="project.tags"></div>`. */
@Component({
  selector: 'div[appTagList]',
  template: `
    @for (tag of tags(); track tag) {
      <span class="tech-tag">{{ tag }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tag-row' },
})
export class TagListComponent {
  readonly tags = input.required<readonly string[]>();
}
