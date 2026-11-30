<template>
    <div class="sections">
        <ComponentPreview
            title="Textfield"
            import-path="@/components/fields/Textfield.vue"
            description="The single-line input. Bound with v-model and styled entirely from the shared --fields-* tokens."
            stage-width="420px"
            :api="textfieldApi"
            :code="textfieldCode"
        >
            <div class="stack">
                <Textfield v-model="name" label="First name" placeholder="Your first name" name="first-name" />
                <Textfield v-model="email" label="Email" type="email" placeholder="example@mail.com" name="email" required />
                <Textfield
                    v-model="broken"
                    label="With an error"
                    name="broken"
                    error-message="This field is required"
                />
            </div>

            <template #controls>
                <span class="control">model: <code>{{ name || '""' }}</code></span>
            </template>
        </ComponentPreview>

        <ComponentPreview
            title="Selectbox"
            import-path="@/components/fields/Selectbox.vue"
            description="A single-choice dropdown that replaces the native select so the options can be themed. Closes on pick and on an outside click."
            stage-width="420px"
            :api="selectboxApi"
            :code="selectboxCode"
        >
            <Selectbox
                v-model="country"
                name="country"
                label="Country"
                :options="countries"
                required
            />

            <template #controls>
                <span class="control">model: <code>{{ country || '""' }}</code></span>
            </template>
        </ComponentPreview>

        <ComponentPreview
            title="Multibox"
            import-path="@/components/fields/Multibox.vue"
            description="Multi-select with search and a select-all footer. Selected values are tracked by `trackBy`, and the label shown comes from `displayKey`."
            stage-width="420px"
            :api="multiboxApi"
            :code="multiboxCode"
        >
            <Multibox
                v-model="hobbies"
                label="Hobbies"
                :options="hobbyOptions"
                placeholder="Select items"
            />

            <template #controls>
                <span class="control">model: <code>[{{ hobbies.join(', ') }}]</code></span>
            </template>
        </ComponentPreview>

        <ComponentPreview
            title="Checkbox"
            import-path="@/components/fields/Checkbox.vue"
            description="Supports a plain boolean, a custom true/false pair, or an array for grouped checkboxes. The label accepts HTML so it can carry links."
            stage-width="420px"
            :api="checkboxApi"
            :code="checkboxCode"
        >
            <div class="stack">
                <Checkbox v-model="agreed" label="I agree to the terms and conditions" name="terms" />
                <Checkbox v-model="agreed" label="Bound to the same model" name="terms-2" />
                <Checkbox :model-value="false" label="Disabled" name="disabled" disabled />
                <Checkbox v-model="withError" label="With an error" name="error" error="You have to accept this" />
                <div class="stack stack--tight">
                    <Checkbox v-for="tag in tags" :key="tag" v-model="picked" :value="tag" :label="tag" name="tags" />
                </div>
            </div>

            <template #controls>
                <span class="control">agreed: <code>{{ agreed }}</code></span>
                <span class="control">picked: <code>[{{ picked.join(', ') }}]</code></span>
            </template>
        </ComponentPreview>

        <ComponentPreview
            title="Toggle"
            import-path="@/components/fields/Toggle.vue"
            description="A boolean switch. The sidebar's dark-mode control is this component."
            :api="toggleApi"
            :code="toggleCode"
        >
            <Toggle v-model="notifications" label="Email notifications" name="notifications" />
            <Toggle v-model="digest" label="Weekly digest" name="digest" />

            <template #controls>
                <span class="control">notifications: <code>{{ notifications }}</code></span>
            </template>
        </ComponentPreview>

        <ComponentPreview
            title="DropZone"
            import-path="@/components/fields/DropZone.vue"
            description="A drag-and-drop file field. It validates that the drop is an image and emits `upload` with the File — it does not upload anything itself."
            stage-width="420px"
            :api="dropzoneApi"
            :code="dropzoneCode"
        >
            <DropZone
                class="w-full"
                name="avatar"
                accept="image/png, image/jpeg"
                :filename="uploaded"
                @upload="onUpload"
            />

            <template #controls>
                <span class="control">last upload: <code>{{ uploaded || '—' }}</code></span>
            </template>
        </ComponentPreview>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ComponentPreview from '../ComponentPreview.vue';
import Textfield from '@/components/fields/Textfield.vue';
import Selectbox from '@/components/fields/Selectbox.vue';
import Multibox from '@/components/fields/Multibox.vue';
import Checkbox from '@/components/fields/Checkbox.vue';
import Toggle from '@/components/fields/Toggle.vue';
import DropZone from '@/components/fields/DropZone.vue';
import type { PropSpec } from '../registry';

const name = ref('');
const email = ref('');
const broken = ref('');
const country = ref('');
const hobbies = ref<number[]>([2]);
const agreed = ref(false);
const withError = ref(false);
const picked = ref<string[]>([]);
const notifications = ref(true);
const digest = ref(false);
const uploaded = ref('');

const tags = ['design', 'frontend', 'backend'];

const countries = [
    { value: 'pl', text: 'Poland' },
    { value: 'uk', text: 'United Kingdom' },
    { value: 'de', text: 'Germany' },
    { value: 'es', text: 'Spain' },
];

const hobbyOptions = [
    { id: 1, label: 'Basketball' },
    { id: 2, label: 'Photography' },
    { id: 3, label: 'Cooking' },
    { id: 4, label: 'Cycling' },
];

function onUpload(file: File) {
    uploaded.value = file.name;
}

const textfieldApi: PropSpec[] = [
    { name: 'v-model', type: 'string | number', description: 'The field value, via defineModel.' },
    { name: 'label', type: 'string', default: "'Label'" },
    { name: 'name', type: 'string', default: "'textfield'" },
    { name: 'type', type: 'string', default: "'text'", description: 'Native input type.' },
    { name: 'placeholder', type: 'string', default: "'Enter text here'" },
    { name: 'errorMessage', type: 'string', default: "''", description: 'Shown under the field and reddens the border.' },
    { name: 'required', type: 'boolean', default: 'false', description: 'Adds the asterisk and the native required attribute.' },
    { name: 'rows', type: 'string', default: "'2'" },
];

const selectboxApi: PropSpec[] = [
    { name: 'v-model', type: 'string | number', description: 'The selected option value.' },
    { name: 'name', type: 'string', required: true, description: 'Used to group the underlying radio inputs.' },
    { name: 'label', type: 'string', required: true },
    { name: 'options', type: '{ value: string; text: string }[]', required: true },
    { name: 'errorMessage', type: 'string', default: "''" },
    { name: 'required', type: 'boolean', default: 'false' },
];

const multiboxApi: PropSpec[] = [
    { name: 'v-model', type: 'any[]', default: '[]', description: 'Array of the selected options’ trackBy values.' },
    { name: 'options', type: 'Record<string, any>[]', required: true },
    { name: 'label', type: 'string', default: "'Select'" },
    { name: 'placeholder', type: 'string', default: "'Select items'" },
    { name: 'trackBy', type: 'string', default: "'id'", description: 'Option key used as the stored value.' },
    { name: 'displayKey', type: 'string', default: "'label'", description: 'Option key rendered in the list and tags.' },
    { name: 'searchable', type: 'boolean', default: 'true' },
    { name: 'showSelectAll', type: 'boolean', default: 'true' },
];

const checkboxApi: PropSpec[] = [
    { name: 'v-model', type: 'boolean | string | number | (string | number)[]', description: 'Pass an array plus `value` to build a group.' },
    { name: 'value', type: 'string | number | string[]', description: 'This box’s value when the model is an array.' },
    { name: 'label', type: 'string', description: 'Rendered with v-html, so it can contain markup.' },
    { name: 'trueValue', type: 'boolean | string | number', default: 'true' },
    { name: 'falseValue', type: 'boolean | string | number', default: 'false' },
    { name: 'error', type: 'string', description: 'Message shown under the box.' },
    { name: 'disabled', type: 'boolean', default: 'false' },
    { name: 'indeterminate', type: 'boolean', default: 'false' },
];

const toggleApi: PropSpec[] = [
    { name: 'v-model', type: 'boolean', required: true },
    { name: 'label', type: 'string', required: true },
    { name: 'name', type: 'string', required: true, description: 'Also seeds the generated input id.' },
];

const dropzoneApi: PropSpec[] = [
    { name: '@upload', type: '(file: File) => void', description: 'Emitted once the dropped or picked file passes validation.' },
    { name: 'name', type: 'string', default: "'file'" },
    { name: 'accept', type: 'string', description: 'Native accept list; also quoted in the validation message.' },
    { name: 'filename', type: 'string', default: "''", description: 'Marks the zone as filled.' },
    { name: 'label', type: 'string' },
    { name: 'helper', type: 'string' },
];

const textfieldCode = `<Textfield
    v-model="form.email"
    label="Email"
    type="email"
    name="email"
    :error-message="errors.email"
    required
/>`;

const selectboxCode = `<Selectbox
    v-model="form.country"
    name="country"
    label="Country"
    :options="[
        { value: 'pl', text: 'Poland' },
        { value: 'uk', text: 'United Kingdom' },
    ]"
    required
/>`;

const multiboxCode = `<Multibox
    v-model="form.hobbies"
    label="Hobbies"
    :options="hobbyOptions"
    track-by="id"
    display-key="label"
/>`;

const checkboxCode = `<!-- boolean -->
<Checkbox v-model="agreed" label="I agree" name="terms" />

<!-- grouped: the model is an array, each box carries a value -->
<Checkbox
    v-for="tag in tags"
    :key="tag"
    v-model="picked"
    :value="tag"
    :label="tag"
    name="tags"
/>`;

const toggleCode = `<Toggle
    v-model="settings.notifications"
    label="Email notifications"
    name="notifications"
/>`;

const dropzoneCode = `<DropZone
    name="avatar"
    accept="image/png, image/jpeg"
    :filename="file?.name"
    @upload="handleUpload"
/>`;
</script>

<style scoped lang="scss">
.sections {
    display: grid;
    gap: var(--space-10);
}

.stack {
    display: grid;
    gap: var(--space-7);
    width: 100%;

    &--tight {
        gap: var(--space-3);
    }
}

.control {
    font-size: var(--text-xs);
    color: var(--color-text-muted);

    code {
        color: var(--color-accent);
    }
}
</style>
