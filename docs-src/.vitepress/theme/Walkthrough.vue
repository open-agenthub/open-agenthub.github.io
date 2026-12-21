<script setup>
import { nextTick, provide, ref } from 'vue'

// One dialog for the whole walkthrough rather than one per step: the native <dialog> opened
// with showModal() traps focus, makes the page behind it inert and closes on Escape by itself,
// so no focus-trap library or key handler is needed.
const dialog = ref(null)
const current = ref(null)
let opener = null

async function open(step, trigger) {
  current.value = step
  opener = trigger
  // The dialog's content only renders once current is set; opening before that render would
  // give showModal() nothing to focus, leaving focus on the bare dialog instead of Close.
  await nextTick()
  dialog.value?.showModal()
}

function close() {
  dialog.value?.close()
}

function onClose() {
  current.value = null
  // Escape, the close button and a backdrop click all end here; without this, keyboard users
  // would land at the top of the page instead of on the screenshot they opened.
  opener?.focus()
  opener = null
}

function onBackdrop(event) {
  if (event.target === dialog.value) close()
}

provide('walkthrough-zoom', open)
</script>

<template>
  <div class="wt">
    <ol class="wt-list" role="list">
      <slot />
    </ol>
    <dialog
      ref="dialog"
      class="wt-dialog"
      :aria-label="current ? `Screenshot: ${current.title}` : undefined"
      @close="onClose"
      @click="onBackdrop"
    >
      <div v-if="current" class="wt-dialog-body">
        <div class="wt-dialog-bar">
          <p class="wt-dialog-title">{{ current.title }}</p>
          <button type="button" class="wt-dialog-close" aria-label="Close the enlarged screenshot" @click="close">
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div class="wt-dialog-image">
          <img
            :class="{ 'wt-img-light': current.srcDark }"
            :src="current.src"
            :alt="current.alt"
            :width="current.width"
            :height="current.height"
          />
          <img
            v-if="current.srcDark"
            class="wt-img-dark"
            :src="current.srcDark"
            :alt="current.alt"
            :width="current.width"
            :height="current.height"
          />
        </div>
      </div>
    </dialog>
  </div>
</template>

<style>
.wt {
  /* A container query, not a media query: the content column is narrower with the sidebar
     open than the viewport suggests, and two columns side by side need real width. */
  container-type: inline-size;
  margin: 32px 0 16px;
}

.vp-doc .wt-list,
.wt-list {
  list-style: none;
  margin: 0;
  padding: 0;
  counter-reset: wt-step;
}

.wt-dialog {
  width: min(1240px, calc(100vw - 24px));
  max-width: none;
  max-height: calc(100dvh - 24px);
  padding: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  box-shadow: var(--vp-shadow-5);
  overflow: hidden;
}

.wt-dialog::backdrop {
  background: rgba(0, 0, 0, 0.66);
}

.wt-dialog-body {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 26px);
}

.wt-dialog-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 4px 4px 16px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.wt-dialog-title {
  margin: 0;
  font-weight: 600;
  line-height: 1.4;
}

.wt-dialog-close {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  font-size: 28px;
  line-height: 1;
  color: var(--vp-c-text-2);
}

.wt-dialog-close:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-default-soft);
}

.wt-dialog-close:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.wt-dialog-image {
  overflow: auto;
  padding: 12px;
}

.wt-dialog-image img {
  display: block;
  margin: 0 auto;
  max-width: 100%;
  height: auto;
}

/* On a phone, fitting the image to the screen would show it no larger than inline; at natural
   size the reader pans across it and can actually read the app's text. */
@media (max-width: 640px) {
  .wt-dialog-image img {
    max-width: none;
  }
}

/* The site's theme switch sets html.dark, which prefers-color-scheme (and so <picture>
   media queries) cannot see: a reader who picked dark on a light system would get the light
   image. Hidden <img loading="lazy"> are not fetched, so the unused variant costs nothing. */
.dark .wt-img-light,
.wt-img-dark {
  display: none !important;
}

.dark .wt-img-dark {
  display: block !important;
}

@media (prefers-reduced-motion: no-preference) {
  .wt-dialog[open] {
    animation: wt-dialog-in 0.16s ease-out;
  }
}

@keyframes wt-dialog-in {
  from {
    opacity: 0;
    transform: scale(0.98);
  }
}
</style>
