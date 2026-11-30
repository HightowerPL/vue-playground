import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import DefaultLayout from './layout/DefaultLayout.vue'
import { router } from './router'
import { OhVueIcon, addIcons } from "oh-vue-icons";
import { MdModeeditoutlineRound, RiDoubleQuotesL, MdSkipnextRound, BiChatLeftQuoteFill, BiArrowRepeat, BiPeopleFill, IoBasketballSharp, FaPeopleArrows, IoPencil, IoPencilSharp, FaChevronDown, FaCat, FaFlag, RiZhihuFill, IoCartSharp, RiHome5Fill, CoTodoist, SiFormstack, FaWpforms, MdAddbox, FaTrash, IoCloseOutline, BiPauseFill, BiPlayFill, BiArrowRightCircleFill, BiTable, BiPuzzleFill, BiPaletteFill, BiCheckLg, BiHeart, BiHeartFill, BiChevronLeft, BiChevronRight, BiXLg, BiArrowsAngleExpand, BiImages, BiFilm, BiBoxArrowUpRight } from "oh-vue-icons/icons";
// @ts-ignore
import SlideUpDown from 'vue-slide-up-down'
import FilledButton from './components/buttons/FilledButton.vue'
import OutlinedButton from './components/buttons/OutlinedButton.vue'
import Checkbox from './components/fields/Checkbox.vue';
import Textfield from './components/fields/Textfield.vue';
import CardTemplate from './components/cards/CardTemplate.vue'
import { initThemeOverrides } from './composables/useThemeEditor'

addIcons(
    MdModeeditoutlineRound,
    RiDoubleQuotesL,
    MdSkipnextRound,
    BiChatLeftQuoteFill,
    BiArrowRepeat,
    BiPeopleFill,
    FaPeopleArrows, 
    IoPencilSharp, 
    IoBasketballSharp, 
    IoPencil, 
    FaChevronDown, 
    FaCat, 
    FaFlag, 
    RiZhihuFill, 
    IoCartSharp, 
    RiHome5Fill, 
    CoTodoist, 
    SiFormstack, 
    FaWpforms, 
    MdAddbox, 
    FaTrash,
    IoCloseOutline,
    BiPauseFill,
    BiPlayFill,
    BiArrowRightCircleFill,
    BiTable,
    BiPuzzleFill,
    BiPaletteFill,
    BiCheckLg,
    BiHeart,
    BiHeartFill,
    BiChevronLeft,
    BiChevronRight,
    BiXLg,
    BiArrowsAngleExpand,
    BiImages,
    BiFilm,
    BiBoxArrowUpRight
);

// Saved token overrides are applied before mount so the first paint already
// carries the custom theme instead of flashing the authored one.
initThemeOverrides()

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.component('default-layout', DefaultLayout);
app.component("OutlinedButton", OutlinedButton);
app.component("FilledButton", FilledButton);
app.component("Checkbox", Checkbox)
app.component("Card", CardTemplate)
app.component("Textfield", Textfield);
app.component('SlideUpDown', SlideUpDown)
app.component("v-icon", OhVueIcon);
app.use(router)
app.mount('#app')
