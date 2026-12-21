<script setup>
import { computed, inject } from 'vue'
import { withBase } from 'vitepress'

const props = defineProps({
  title: { type: String, required: true },
  id: { type: String, required: true },
  src: { type: String, required: true },
  srcDark: { type: String, default: '' },
  alt: { type: String, required: true },
  width: { type: [Number, String], required: true },
  height: { type: [Number, String], required: true }
})

const zoom = inject('walkthrough-zoom', null)

// Paths are written like Markdown images (/img/...); the site lives under /docs/, which
// Markdown images get automatically and component props do not.
const image = computed(() => ({
  title: props.title,
  alt: props.alt,
  width: props.width,
  height: props.height,
  src: withBase(props.src),
  srcDark: props.srcDark ? withBase(props.srcDark) : ''
}))

function open(event) {
  zoom?.(image.value, event.currentTarget)
}
</script>

<template>
  <li class="wt-step">
    <span class="wt-marker" aria-hidden="true"></span>
    <div class="wt-text">
      <h3 :id="id" class="wt-title" tabindex="-1">
        {{ title }}
        <a class="header-anchor" :href="`#${id}`" :aria-label="`Permalink to ${title}`">&#8203;</a>
      </h3>
      <slot />
    </div>
    <figure class="wt-figure">
      <button type="button" class="wt-zoom" @click="open">
        <span class="visually-hidden">Enlarge screenshot: </span>
        <img
          :class="srcDark ? 'wt-img-light' : 'wt-img-only'"
          :src="image.src"
          :alt="alt"
          :width="width"
          :height="height"
          loading="lazy"
          decoding="async"
        />
        <img
          v-if="srcDark"
          class="wt-img-dark"
          :src="image.srcDark"
          :alt="alt"
          :width="width"
          :height="height"
          loading="lazy"
          decoding="async"
        />
        <span class="wt-zoom-hint" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="11" cy="11" r="6" />
            <path d="M20 20l-4.5-4.5M11 8.5v5M8.5 11h5" />
          </svg>
        </span>
      </button>
    </figure>
  </li>
</template>

<style>
.wt-step {
  --wt-marker: 40px;
  counter-increment: wt-step;
  position: relative;
  display: grid;
  grid-template-columns: var(--wt-marker) minmax(0, 1fr);
  column-gap: 16px;
  padding-bottom: 48px;
}

.vp-doc .wt-list > .wt-step + .wt-step {
  margin-top: 0;
}

/* The thread: each step draws the segment from its own marker to the next one, so the line
   starts at the first number and stops at the last instead of running past either end. */
.wt-step:not(:last-child)::before {
  content: '';
  position: absolute;
  left: calc(var(--wt-marker) / 2 - 1px);
  top: calc(var(--wt-marker) / 2);
  bottom: calc(var(--wt-marker) / -2);
  width: 2px;
  background: linear-gradient(var(--vp-c-brand-1), var(--vp-c-brand-2));
  opacity: 0.45;
}

.wt-step:last-child {
  padding-bottom: 0;
}

.wt-marker {
  grid-column: 1;
  grid-row: 1 / span 2;
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: var(--wt-marker);
  height: var(--wt-marker);
  border-radius: 50%;
  background: var(--vp-c-brand-3);
  color: var(--vp-c-white);
  font-weight: 700;
  font-size: 16px;
  /* A ring in the page colour keeps the line from touching the number. */
  box-shadow: 0 0 0 4px var(--vp-c-bg);
}

.wt-marker::before {
  content: counter(wt-step);
}

.wt-text {
  grid-column: 2;
  min-width: 0;
}

.vp-doc .wt-title {
  margin: 6px 0 8px;
  padding-top: 0;
  border-top: 0;
  font-size: 20px;
  line-height: 28px;
}

.vp-doc .wt-text p {
  margin: 8px 0;
}

.wt-figure {
  grid-column: 2;
  margin: 12px 0 0;
  min-width: 0;
}

.wt-zoom {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
  box-shadow: var(--vp-shadow-2);
  cursor: zoom-in;
}

.wt-zoom img {
  display: block;
  width: 100%;
  height: auto;
}

/* Some screens exist only as light captures; full brightness would glare on a dark page. */
.dark .wt-img-only {
  filter: brightness(0.85);
}

.wt-zoom:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.wt-zoom-hint {
  position: absolute;
  right: 8px;
  bottom: 8px;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  opacity: 0.9;
}

@media (prefers-reduced-motion: no-preference) {
  .wt-zoom {
    transition: box-shadow 0.2s ease, transform 0.2s ease;
  }

  .wt-zoom:hover {
    transform: translateY(-2px);
  }
}

.wt-zoom:hover {
  box-shadow: var(--vp-shadow-3);
}

/* Wide: the thread runs down the middle, text on one side and the screenshot on the other,
   swapping sides every step. Below this width the screenshots would shrink to thumbnails,
   so the narrow layout keeps the thread on the left and stacks text over image. */
@container (min-width: 860px) {
  .wt-step {
    grid-template-columns: minmax(0, 1fr) var(--wt-marker) minmax(0, 1fr);
    column-gap: 28px;
    padding-bottom: 64px;
  }

  .wt-step:not(:last-child)::before {
    left: calc(50% - 1px);
    bottom: calc(var(--wt-marker) / -2);
  }

  .wt-marker {
    grid-column: 2;
    grid-row: 1;
  }

  .wt-text {
    grid-column: 1;
    grid-row: 1;
  }

  .wt-figure {
    grid-column: 3;
    grid-row: 1;
    margin: 0;
  }

  .wt-step:nth-child(even) .wt-text {
    grid-column: 3;
  }

  .wt-step:nth-child(even) .wt-figure {
    grid-column: 1;
  }
}
</style>
