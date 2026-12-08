import { ChangeDetectionStrategy, Component } from "@angular/core"
import { RouterLink, RouterOutlet } from "@angular/router"
import { ForesightDirective } from "@foresightjs/angular"
import { PAGES } from "../shared/pages"
import { routeImports } from "./routes"

@Component({
  selector: "app-root",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, ForesightDirective],
  template: `
    <div class="shell">
      <header class="topnav">
        <div class="topnav-inner">
          <span class="topnav-brand">ForesightJS Angular</span>
          <nav class="topnav-links">
            @for (page of pages; track page.id) {
              <a
                [routerLink]="page.path"
                [fsForesight]="routeImports[page.id]"
                [fsForesightName]="'nav-' + page.id"
                class="topnav-link"
              >
                {{ page.label }}
              </a>
            }
          </nav>
        </div>
      </header>
      <router-outlet />
    </div>
  `,
})
export class AppComponent {
  protected readonly pages = PAGES
  protected readonly routeImports = routeImports
}
