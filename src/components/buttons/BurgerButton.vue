<template>
    <button class="burger"
        
        aria-label="Main Menu"
    >
        <svg width="100%" height="100%" viewBox="0 0 100 100">
            <path class="burger__line line1" d="M 20,29.000046 H 80.000231 C 80.000231,29.000046 94.498839,28.817352 94.532987,66.711331 94.543142,77.980673 90.966081,81.670246 85.259173,81.668997 79.552261,81.667751 75.000211,74.999942 75.000211,74.999942 L 25.000021,25.000058" />
            <path class="burger__line line2" d="M 20,50 H 80" />
            <path class="burger__line line3" d="M 20,70.999954 H 80.000231 C 80.000231,70.999954 94.498839,71.182648 94.532987,33.288669 94.543142,22.019327 90.966081,18.329754 85.259173,18.331003 79.552261,18.332249 75.000211,25.000058 75.000211,25.000058 L 25.000021,74.999942" />
        </svg>
    </button>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.burger {
    --burger-size: var(--space-10);
    --burger-color: var(--color-text);
    --burger-hover-color: var(--color-accent);
    --burger-stroke-width: 6;
    --burger-duration: 600ms;
    --burger-ease: cubic-bezier(.4, 0, .2, 1);

    position: relative;
    z-index: var(--z-burger);
    background-color: transparent;
    border: none;
    cursor: pointer;
    display: flex;
    padding: 0;
    width: var(--burger-size);
    height: var(--burger-size);

    &:hover {
        --burger-color: var(--burger-hover-color);
    }

    &__line {
        fill: none;
        stroke: var(--burger-color);
        stroke-width: var(--burger-stroke-width);
        transition: stroke-dasharray var(--burger-duration) var(--burger-ease),
        stroke-dashoffset var(--burger-duration) var(--burger-ease),
        stroke var(--duration);
    }

    @media screen and (min-width: 1024px) {
        display: none;
    }
}

.line1 {
  stroke-dasharray: 60 207;
  stroke-width: var(--burger-stroke-width);
}

.line2 {
  stroke-dasharray: 60 60;
  stroke-width: var(--burger-stroke-width);
}

.line3 {
  stroke-dasharray: 60 207;
  stroke-width: var(--burger-stroke-width);
}

.opened {

    .line1 {
        stroke-dasharray: 90 207;
        stroke-dashoffset: -134;
        stroke-width: var(--burger-stroke-width);
    }

    .line2 {
        stroke-dasharray: 1 60;
        stroke-dashoffset: -30;
        stroke-width: var(--burger-stroke-width);
    }

    .line3 {
        stroke-dasharray: 90 207;
        stroke-dashoffset: -134;
        stroke-width: var(--burger-stroke-width);
    }

}
</style>