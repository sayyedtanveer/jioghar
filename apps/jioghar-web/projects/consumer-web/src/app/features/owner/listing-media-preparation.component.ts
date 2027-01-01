import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';

type ListingMediaKind = 'photo' | 'floorPlan';

interface LocalListingMedia {
  id: number;
  kind: ListingMediaKind;
  url: string;
  file: File;
  caption: string;
}

const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maximumBytes = 15 * 1024 * 1024;

@Component({
  selector: 'jg-listing-media-preparation',
  standalone: true,
  template: `
    <section class="jg-panel">
      <h3>Property photos and floor plans</h3>
      <p>Choose only images you have permission to publish. Remove faces, documents, unit numbers and location metadata before selecting them.</p>
      <p class="jg-copy">Files stay in this wizard until you leave it. JPEG, PNG or WebP up to 15 MiB per file.</p>
      <div class="jg-fields">
        <label class="jg-field">Add property photos
          <input type="file" multiple [accept]="acceptedTypes" (change)="addFiles($event, 'photo')"/>
        </label>
        <label class="jg-field">Add floor plan images
          <input type="file" multiple [accept]="acceptedTypes" (change)="addFiles($event, 'floorPlan')"/>
        </label>
      </div>
      @if (error()) { <p role="alert" class="jg-state-error">{{i18n.label(error())}}</p> }
      <p role="status" class="jg-copy">{{ items().length }} selected for local preview</p>
      @for (item of items(); track item.id; let index = $index) {
        <article class="jg-property-card">
          <h4>{{ item.kind === 'photo' ? 'Property photo' :i18n.t('property.floorPlan') }} {{ index + 1 }}</h4>
          <img [src]="item.url" [alt]="item.kind === 'photo' ? 'Selected property photo' : 'Selected floor plan'"
            loading="lazy" (error)="discardUnreadableImage(item.id)"/>
          @if (item.id === coverId()) { <span class="jg-copy">{{i18n.t('gallery.cover')}}</span> }
          <label class="jg-field">Caption for image {{ index + 1 }} (optional)
            <input maxlength="120" [value]="item.caption" (input)="setCaption(item.id, $event)"/>
          </label>
          <div class="jg-actions">
            @if (item.kind === 'photo' && item.id !== coverId()) {
              <button type="button" class="jg-action-secondary" (click)="chooseCover(item.id)">Use image {{ index + 1 }} as cover</button>
            }
            <button type="button" class="jg-action-secondary" [disabled]="index === 0" (click)="move(index, -1)">Move image {{ index + 1 }} earlier</button>
            <button type="button" class="jg-action-secondary" [disabled]="index === items().length - 1" (click)="move(index, 1)">Move image {{ index + 1 }} later</button>
            <button type="button" class="jg-action-secondary" (click)="remove(item.id)">Remove image {{ index + 1 }}</button>
          </div>
        </article>
      }
    </section>
  `,
  styles: [`
    :host([hidden]) { display: none; }
    img { display: block; width: 100%; height: min(50vw, 240px); object-fit: contain; }
  `]
})
export class ListingMediaPreparationComponent {
 readonly i18n=injectLocale(LocaleService);

  private readonly selection = signal<LocalListingMedia[]>([]);
  private readonly chosenCoverId = signal<number | null>(null);
  private nextId = 0;

  readonly acceptedTypes = acceptedImageTypes.join(',');
  readonly items = this.selection.asReadonly();
  readonly count = computed(() => this.selection().length);
  readonly error = signal('');
  readonly coverId = this.chosenCoverId.asReadonly();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      for (const item of this.selection()) URL.revokeObjectURL(item.url);
    });
  }

  addFiles(event: Event, kind: ListingMediaKind): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (files.length === 0) return;

    const selection = [...this.selection()];
    let invalid = 0;
    let duplicate = 0;
    for (const file of files) {
      if (!acceptedImageTypes.includes(file.type) || file.size === 0 || file.size > maximumBytes) {
        invalid++;
      } else if (selection.some(item => item.file.name === file.name &&
        item.file.size === file.size && item.file.lastModified === file.lastModified)) {
        duplicate++;
      } else {
        selection.push({ id: ++this.nextId, kind, file, url: URL.createObjectURL(file), caption: '' });
      }
    }
    this.selection.set(selection);
    if (this.chosenCoverId() === null) {
      this.chosenCoverId.set(selection.find(item => item.kind === 'photo')?.id ?? null);
    }
    this.error.set([
      invalid ? 'Choose nonempty JPEG, PNG or WebP images up to 15 MiB.' : '',
      duplicate ? 'Images already in the selection were skipped.' : ''
    ].filter(Boolean).join(' '));
  }

  setCaption(id: number, event: Event): void {
    const caption = (event.target as HTMLInputElement).value.slice(0, 120);
    this.selection.update(items => items.map(item => item.id === id ? { ...item, caption } : item));
  }

  chooseCover(id: number): void {
    if (this.selection().some(item => item.id === id && item.kind === 'photo')) this.chosenCoverId.set(id);
  }

  move(index: number, direction: -1 | 1): void {
    const next = index + direction;
    const reordered = [...this.selection()];
    if (index < 0 || index >= reordered.length || next < 0 || next >= reordered.length) return;
    [reordered[index], reordered[next]] = [reordered[next], reordered[index]];
    this.selection.set(reordered);
  }

  discardUnreadableImage(id: number): void {
    if (!this.remove(id)) return;
    this.error.set('An unreadable image was removed. Choose a different file.');
  }

  remove(id: number): boolean {
    const item = this.selection().find(candidate => candidate.id === id);
    if (!item) return false;
    const remaining = this.selection().filter(candidate => candidate.id !== id);
    this.selection.set(remaining);
    if (this.chosenCoverId() === id) {
      this.chosenCoverId.set(remaining.find(candidate => candidate.kind === 'photo')?.id ?? null);
    }
    URL.revokeObjectURL(item.url);
    return true;
  }
}
