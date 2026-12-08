import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
  type Signal,
} from "@angular/core"
import { ForesightDirective } from "@foresightjs/angular"
import {
  demoState,
  statsRows,
  viewSections,
  type ButtonSpec,
  type Row,
  type Section,
} from "../shared/demo"
import type { Store } from "../shared/store"

export const injectStore = <T>(store: Store<T>): Signal<T> => {
  const state = signal(store.get())
  inject(DestroyRef).onDestroy(store.subscribe(() => state.set(store.get())))

  return state.asReadonly()
}

@Component({
  selector: "app-rows",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <dl class="rows">
      @for (row of rows(); track row.label) {
        <div>
          <dt>{{ row.label }}</dt>
          <dd [class.on]="row.on">{{ row.value }}</dd>
        </div>
      }
    </dl>
  `,
})
export class RowsComponent {
  readonly rows = input.required<Row[]>()
}

@Component({
  selector: "app-demo-button",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ForesightDirective, RowsComponent],
  host: { class: "contents" },
  template: `
    <button
      type="button"
      [fsForesight]="button().options"
      #f="foresight"
      [class]="'target ' + button().className"
    >
      <span [class]="button().labelClass ?? ''">{{ button().label }}</span>
    </button>
    <app-rows [rows]="statsRows(f.state())" />
  `,
})
export class DemoButtonComponent {
  readonly button = input.required<ButtonSpec>()
  protected readonly statsRows = statsRows
}

@Component({
  selector: "app-sections",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoButtonComponent],
  host: { class: "contents" },
  template: `
    @for (section of views(); track section.title) {
      <section class="section">
        <div class="section-header">
          <h3 class="section-title">{{ section.title }}</h3>
          @if (section.toggle; as toggle) {
            <button type="button" class="btn" (click)="toggle.flip()">{{ toggle.label }}</button>
          }
        </div>
        <div class="cards">
          @for (card of section.cards; track card.title) {
            <article class="card" [class.invisible]="!card.visible">
              <h4 class="card-title">{{ card.title }}</h4>
              @if (card.mounted) {
                <app-demo-button [button]="card.button" />
              } @else {
                <div class="slot-empty">unmounted</div>
              }
              @if (card.description) {
                <p class="card-desc">{{ card.description }}</p>
              }
              @if (card.toggle; as toggle) {
                <button type="button" class="btn" (click)="toggle.flip()">
                  {{ toggle.label }}
                </button>
              }
            </article>
          }
        </div>
      </section>
    }
  `,
})
export class SectionsComponent {
  readonly sections = input.required<Section[]>()
  private readonly state = injectStore(demoState)
  protected readonly views = computed(() => viewSections(this.sections(), this.state()))
}
