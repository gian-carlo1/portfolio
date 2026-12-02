import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { BUILD_STORY_META } from '../../data/build-story-content';
import { BUILD_HISTORY } from '../../data/build-story-history';
import { BuildStoryPageComponent } from './build-story-page.component';

describe('BuildStoryPageComponent', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(BuildStoryPageComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should render one h1 and the four chapters in order', () => {
    const main = render();

    expect(main.querySelectorAll('h1').length).toBe(1);
    expect(Array.from(main.querySelectorAll('section[id]')).map((s) => s.id)).toEqual([
      'setup',
      'workflow',
      'cicd',
      'agents',
    ]);
  });

  it('should draw the stack, git graph, pipeline and agent loop diagrams', () => {
    const main = render();

    expect(main.querySelectorAll('[appStackDiagram] .layer').length).toBe(4);
    expect(main.querySelectorAll('.git-graph .branch').length).toBe(
      BUILD_HISTORY.stats.featBranches + BUILD_HISTORY.stats.fixBranches
    );
    expect(main.querySelectorAll('[appPipelineDiagram] .step').length).toBe(6);
    expect(main.querySelectorAll('.agent-loop .node').length).toBe(5);
  });

  it('should give its chapter links full paths, so they stay on this page', () => {
    const hrefs = Array.from(render().querySelectorAll('.toc a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([
      '/how-its-built#setup',
      '/how-its-built#workflow',
      '/how-its-built#cicd',
      '/how-its-built#agents',
    ]);
  });

  it('should set its own meta description', () => {
    render();
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(BUILD_STORY_META.description);
  });
});
