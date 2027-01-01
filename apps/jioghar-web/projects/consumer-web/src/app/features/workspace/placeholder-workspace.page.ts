import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-placeholder-workspace-page',
  standalone: true,
  template: `
    <section class="jg-card">
      <h1>{{ title }}</h1>
      <p>Screen {{ uxId }} — authenticated workspace connected to JioGhar API.</p>
    </section>
  `,
  styles: [`
    .jg-card {
      background: #ffffff;
      border: 1px solid #dde4df;
      border-radius: 16px;
      padding: 20px;
    }
  `]
})
export class PlaceholderWorkspacePageComponent {
  private readonly route = inject(ActivatedRoute);
  readonly title = this.route.snapshot.data['title'] ?? 'Workspace';
  readonly uxId = this.route.snapshot.data['uxId'] ?? '';
}
