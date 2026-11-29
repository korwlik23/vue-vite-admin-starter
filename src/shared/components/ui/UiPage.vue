<template>
  <section class="ui-page">
    <slot />
  </section>
</template>

<style scoped>
.ui-page {
  display: grid;
  /* One column that may shrink below its content, so wide tables scroll inside their frame instead of widening the page. */
  grid-template-columns: minmax(0, 1fr);
  width: min(100%, var(--content-wide));
  margin-inline: auto;
  gap: var(--space-6);
}
</style>
