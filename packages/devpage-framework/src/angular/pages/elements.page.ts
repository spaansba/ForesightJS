import { ChangeDetectionStrategy, Component } from "@angular/core"
import { ELEMENT_SECTIONS } from "../../shared/demo"
import { SectionsComponent } from "../ui"

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionsComponent],
  template: `<main class="page"><app-sections [sections]="sections" /></main>`,
})
export class ElementsPage {
  protected readonly sections = ELEMENT_SECTIONS
}
