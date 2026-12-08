<script setup lang="ts">
import { RouterLink, RouterView } from "vue-router"
import { PAGES } from "../shared/pages"
import { routeImports } from "./router"
</script>

<template>
  <div class="shell">
    <header class="topnav">
      <div class="topnav-inner">
        <span class="topnav-brand">ForesightJS Vue</span>
        <nav class="topnav-links">
          <RouterLink
            v-for="page in PAGES"
            :key="page.id"
            v-foresight="{ callback: routeImports[page.id], name: `nav-${page.id}` }"
            :to="page.path"
            class="topnav-link"
          >
            {{ page.label }}
          </RouterLink>
        </nav>
      </div>
    </header>
    <RouterView />
  </div>
</template>
