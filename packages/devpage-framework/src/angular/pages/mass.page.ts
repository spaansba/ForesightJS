import { ChangeDetectionStrategy, Component, computed, signal } from "@angular/core"
import { ForesightDirective } from "@foresightjs/angular"
import { clampCount } from "../../shared/demo"

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ForesightDirective],
  template: `
    <main class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Mass performance test</h1>
          <p class="page-intro">
            {{ count().toLocaleString() }} registered elements. Hover to trigger callbacks.
          </p>
        </div>
        <div class="flex items-center gap-4 text-xs">
          <span class="font-mono">{{ hitCount() }} hits</span>
          <label class="flex items-center gap-2">
            Count
            <input
              type="number"
              min="1"
              max="10000"
              class="input"
              [value]="count()"
              (input)="count.set(clampCount(+$any($event.target).value))"
            />
          </label>
          <button type="button" class="btn" (click)="resetTest()">Reset test</button>
        </div>
      </div>
      <div class="flex flex-wrap gap-1">
        @for (i of buttons(); track resetKey() + "-" + i) {
          <button
            type="button"
            [fsForesight]="buttonOptions"
            #f="foresight"
            class="flex items-center justify-center size-10 text-xs font-medium border"
            [class]="
              f.state().status !== 'idle'
                ? 'bg-emerald-500 text-white border-emerald-600'
                : 'bg-white text-gray-700 border-gray-300'
            "
          >
            {{ i }}
          </button>
        }
      </div>
    </main>
  `,
})
export class MassPage {
  protected readonly clampCount = clampCount
  protected readonly count = signal(1000)
  protected readonly hitCount = signal(0)
  protected readonly resetKey = signal(0)
  protected readonly buttons = computed(() => Array.from({ length: this.count() }, (_, i) => i))
  protected readonly buttonOptions = {
    hitSlop: 0,
    callback: () => this.hitCount.update(count => count + 1),
  }

  protected resetTest() {
    this.hitCount.set(0)
    this.resetKey.update(key => key + 1)
  }
}
