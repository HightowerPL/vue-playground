<template>
   <div 
        class="w-1/2 grid items-start gap-6 h-full bg-gray-800/90 min-w-[80vh]"
    >
            <div class="grid gap-8">
                <h2 class="text-lg">Home</h2>
                <ul class="flex gap-4">
                    <li v-for="(player, index) in teams?.home?.players" :key="index" class="player-radio">
                        <label :for="`player-${player.id}`" class="player-radio__label"># {{  player.number }}</label>
                        <input type="radio" name="player" :value="player.id" :id='`player-${player.id}`' class="player-radio__input">
                    </li>
                </ul>
                <h2 class="text-lg">Away</h2>
                <ul class="flex gap-4">
                    <li v-for="(player, index) in teams?.away?.players" :key="index" class="player-radio">
                        <label :for="`player-${player.id}`" class="player-radio__label"># {{  player.number }}</label>
                        <input type="radio" name="player" :value="player.id" :id='`player-${player.id}`' class="player-radio__input">
                    </li>
                </ul>
            </div>

            <div class="grid grid-cols-4 items-start gap-2 p-4">
                <Checkbox
                    v-model="type"
                    value="2pt"
                    name="type"
                    class="checkbox--green"
                    label="Shot"
                />
                <Checkbox
                    v-model="type"
                    value="3pt"
                    name="type"
                    class="checkbox--green"
                    label="Shot"
                />
                <Checkbox
                    v-model="type"
                    value="rebound"
                    name="type"
                    class="checkbox--green"
                    label="Rebound"
                />
                <Checkbox
                    v-model="type"
                    value="assist"
                    name="type"
                    class="checkbox--green"
                    label="Assist"
                />
            </div>

            <FilledButton 
                class="mt-4 w-full" 
                @click="savePlay"
            >
                Save Play
            </FilledButton>

        </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import Checkbox from '@//components/fields/Checkbox.vue';

defineProps({
    teams: {
        type: Object,
        required: false
    },
    play: {
        type: Object,
        required: true
    }
});

const type = ref('');

const emit = defineEmits(['save-play']);

const savePlay = () => {

 }
</script>

<style lang="scss">
.player-radio {
    &:has(input:checked) .player-radio__label {
        background-color: var(--color-green);
    }

    &__label {
        display: block;
        padding: 8px;
        border: 1px solid white;
        border-radius: 8px;
        font-weight: 700;
        transition: background-color .3s;
        cursor: pointer;
        position: relative;
        cursor: pointer;

        &:hover  {
            background-color: var(--color-green-light)
        }
    }

    &__input {
        display: none;
    }
}
</style>