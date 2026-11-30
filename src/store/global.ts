import { defineStore } from 'pinia';

export const useGlobalStore = defineStore('global', {
  state: () => ({
    isLoading: false,
    isDarkMode: true,
    isMobile: false,
    isSidebarOpen: true,
    isThemeEditorOpen: false,
  }),
  getters: {
    getIsLoading: (state) => state.isLoading,
    getIsDarkMode: (state) => state.isDarkMode,
    getIsMobile: (state) => state.isMobile,
    getIsSidebarOpen: (state) => state.isSidebarOpen,
    getIsThemeEditorOpen: (state) => state.isThemeEditorOpen,
  },
  actions: {
    setLoading(loading: boolean) {
      this.isLoading = loading;
    },
    toggleLoading() {
      this.isLoading = !this.isLoading;
    },
    toggleDarkMode() {
      this.isDarkMode = !this.isDarkMode;
      // The class has to sit on <html> (`:root`), not <body>: component tokens
      // are declared on `:root` and resolve their `var(--color-…)` references
      // against that same element. A theme class further down the tree would
      // never reach them. See the note at the top of `styles/global/_theme.scss`.
      document.documentElement.classList.toggle('light', !this.isDarkMode);
    },
    setDarkMode(value: boolean) {
      this.isDarkMode = value;
    },
    setMobile(isMobile: boolean) {
      this.isMobile = isMobile;
    },
    toggleMobile() {
      this.isMobile = !this.isMobile;
    },
    toggleSidebar() {
      this.isSidebarOpen = !this.isSidebarOpen;
    },
    setSidebar(value: boolean) {
      this.isSidebarOpen = value;
    },
    hideSidebar() {
      this.isSidebarOpen = false;
    },
    toggleThemeEditor(isOpen?: boolean) {
      this.isThemeEditorOpen = isOpen !== undefined ? isOpen : !this.isThemeEditorOpen;
    },
    setThemeEditor(value: boolean) {
      this.isThemeEditorOpen = value;
    },
  },
});
