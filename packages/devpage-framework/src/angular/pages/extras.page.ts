import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
  type AfterViewInit,
  type OnDestroy,
} from "@angular/core"
import {
  ForesightComponent,
  ForesightService,
  type ForesightRegistration,
} from "@foresightjs/angular"
import { createUnregisteredSnapshot } from "js.foresight"
import { demoState, sleep, statsRows } from "../../shared/demo"
import { RowsComponent, injectStore } from "../ui"

const callback = () => sleep(Math.random() * 1000)

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ForesightComponent, RowsComponent],
  template: `
    <main class="page">
      <h1 class="page-title">Angular specific</h1>
      <p class="page-intro">
        The shared pages use the <code>[fsForesight]</code> directive. These cover the component and
        the service.
      </p>
      <div class="cards">
        <article class="card">
          <h4 class="card-title">&lt;foresight&gt;</h4>
          <foresight
            #fc
            [callback]="callback"
            foresightName="component"
            [hitSlop]="20"
            [reactivateAfter]="state().reactivateAfter"
            class="target size-40 bg-sky-200"
          >
            component (hits: {{ fc.state().hitCount }})
          </foresight>
          <app-rows [rows]="statsRows(fc.state())" />
        </article>
        <article class="card">
          <h4 class="card-title">ForesightService</h4>
          <button #manual type="button" class="target size-40 bg-sky-200">
            {{ serviceState().isRegistered ? "registered" : "unregistered" }}
          </button>
          <app-rows [rows]="statsRows(serviceState())" />
          <button type="button" class="btn" (click)="toggleRegistration()">
            {{ serviceState().isRegistered ? "unregister" : "register" }}
          </button>
          <p class="card-desc">Manual register/unregister on an ElementRef.</p>
        </article>
      </div>
    </main>
  `,
})
export class ExtrasPage implements AfterViewInit, OnDestroy {
  protected readonly callback = callback
  protected readonly statsRows = statsRows
  protected readonly state = injectStore(demoState)

  private readonly foresight = inject(ForesightService)
  private readonly manual = viewChild.required<ElementRef<HTMLButtonElement>>("manual")
  private readonly registration = signal<ForesightRegistration | null>(null)
  protected readonly serviceState = computed(
    () => this.registration()?.state() ?? createUnregisteredSnapshot(false)
  )

  ngAfterViewInit() {
    this.register()
  }

  ngOnDestroy() {
    this.registration()?.unregister()
  }

  protected toggleRegistration() {
    if (this.serviceState().isRegistered) {
      this.registration()?.unregister()
    } else {
      this.register()
    }
  }

  private register() {
    this.registration.set(
      this.foresight.register(this.manual().nativeElement, {
        callback,
        name: "service-manual",
        hitSlop: 30,
        reactivateAfter: this.state().reactivateAfter,
      })
    )
  }
}
