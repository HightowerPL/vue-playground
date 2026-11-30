<template>
    <div class="multi-select-dropdown" ref="dropdownRef">
        <label for="" class="form__label">{{  label }}</label>
      <div 
        class="dropdown-header" 
        @click="toggleDropdown"
        :class="{ 'focused': isOpen }"
      >
        <div class="selected-items">
          <span v-if="selectedItems.length === 0" class="placeholder">
            {{ placeholder }}
          </span>
          <div v-else class="selected-tags">
            <span 
              v-for="item in selectedItems" 
              :key="item[trackBy]" 
              class="tag"
            >
              {{ item[displayKey] }}
              <button 
                class="remove-tag" 
                @click.stop="removeItem(item)"
                type="button"
              >
                ×
              </button>
            </span>
          </div>
        </div>
        <dropdownIcon class="arrow" :class="{ 'open': isOpen }"/>
      </div>
      
      <div v-show="isOpen" class="dropdown-content">
        <div v-if="searchable" class="search-box">
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Search..."
            ref="searchInputRef"
            @click.stop
          />
        </div>
        
        <div class="options-list">
          <label 
            v-for="option in filteredOptions" 
            :for="option[trackBy]"
            :key="option[trackBy]"
            class=" checkbox checkbox--green"
            :class="{ 'checked': isSelected(option) }"
          >
            <input 
              type="checkbox" 
              class="checkbox__input"
              :id="option[trackBy]"
              :checked="isSelected(option)"
              @click.stop
              @change="toggleOption(option)"
            />
            <span class="checkbox__label">{{ option[displayKey] }}</span>

          </label>
          
          <div v-if="filteredOptions.length === 0" class="no-results">
            No results found
          </div>
        </div>
        
        <div v-if="showSelectAll" class="dropdown-footer">
          <button class="select-all" @click.stop="selectAll">
            Select All
          </button>
          <button class="clear-all" @click.stop="clearAll">
            Clear All
          </button>
        </div>
      </div>
    </div>
  </template>
  
<script setup lang="ts">
  import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
  import dropdownIcon from '@/assets/icons/dropdown-icon.svg';
  
  interface MultiboxOption {
    [key: string]: any
  }

  const props = defineProps({
    options: {
      type: Array as () => MultiboxOption[],
      required: true
    },
    modelValue: {
      type: Array as () => any[],
      default: () => []
    },
    placeholder: {
      type: String,
      default: 'Select items'
    },
    trackBy: {
      type: String,
      default: 'id'
    },
    displayKey: {
      type: String,
      default: 'label'
    },
    label: {
      type: String,
      default: 'Select'
    },
    searchable: {
      type: Boolean,
      default: true
    },
    showSelectAll: {
      type: Boolean,
      default: true
    }
  })
  
  const emit = defineEmits(['update:modelValue'])
  
  const dropdownRef = ref<HTMLElement | null>(null)
  const searchInputRef = ref<HTMLInputElement | null>(null)
  const isOpen = ref(false)
  const searchQuery = ref('')
  
  // Memoized computation - only recalculates when modelValue or options change
  const selectedItems = computed(() => {
    // Create a Set for O(1) lookup performance instead of O(n) with includes()
    const selectedSet = new Set(props.modelValue);
    return props.options.filter(option =>
      selectedSet.has(option[props.trackBy])
    )
  })

  // Memoized filtered options - only recalculates when searchQuery or options change
  const filteredOptions = computed(() => {
    if (!searchQuery.value) return props.options

    const query = searchQuery.value.toLowerCase()
    // Filter with case-insensitive search
    return props.options.filter(option =>
      option[props.displayKey].toLowerCase().includes(query)
    )
  })

  const toggleDropdown = () => {
    isOpen.value = !isOpen.value
    if (isOpen.value && props.searchable) {
      nextTick(() => {
        searchInputRef.value?.focus()
      })
    }
  }
  
  const toggleOption = (option: MultiboxOption) => {
    const newValue = [...props.modelValue]
    const index = newValue.indexOf(option[props.trackBy])
    
    if (index === -1) {
      newValue.push(option[props.trackBy])
    } else {
      newValue.splice(index, 1)
    }
    
    emit('update:modelValue', newValue)
  }
  
  const removeItem = (item: MultiboxOption) => {
    const newValue = props.modelValue.filter(id => id !== item[props.trackBy])
    emit('update:modelValue', newValue)
  }
  
  // Memoized selection check using Set for O(1) lookup
  const selectedSet = computed(() => new Set(props.modelValue));

  const isSelected = (option: MultiboxOption) => {
    return selectedSet.value.has(option[props.trackBy])
  }
  
  const selectAll = () => {
    const allIds = filteredOptions.value.map(option => option[props.trackBy])
    emit('update:modelValue', allIds)
  }
  
  const clearAll = () => {
    emit('update:modelValue', [])
  }
  
  const handleClickOutside = (event: MouseEvent) => {
    if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
      isOpen.value = false
    }
  }

  onMounted(() => {
    document.addEventListener('click', handleClickOutside)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
  })
  </script>

  <style scoped>
  .multi-select-dropdown {
    position: relative;
    width: 100%;
    font-size: var(--multibox-font-size);
    text-align: left;
  }
  
  .dropdown-header {
    border: var(--multibox-border);
    padding: var(--space-2);
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: var(--multibox-bg-color);
    min-height: 38px;
    text-align: left;
  }

  .selected-items {
    flex: 1;
    margin-right: var(--space-2);
  }
  
  .placeholder {
    color: var(--multibox-placeholder-color);
  }
  
  .selected-tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }
  
  .tag {
    background-color: var(--multibox-tile-bg-color);
    padding: var(--space-0-5) 6px;
    display: inline-flex;
    align-items: center;
    font-size: var(--text-sm);
    font-weight: var(--font-bold);
    color: var(--multibox-tile-font-color);
    border-radius: var(--radius-sm);
  }
  
  .remove-tag {
    border: none;
    background: none;
    color: var(--multibox-tile-font-color);
    margin-left: var(--space-1);
    cursor: pointer;
    padding: 0 var(--space-0-5);
    font-size: var(--text-base);
    line-height: 1;
  }
  
  .remove-tag:hover {
    color: var(--multibox-tile-remove-hover-color);
  }

  .arrow {
    width: var(--space-6);
    height: var(--space-6);
    fill: var(--color-accent);
    transition: transform var(--duration);
  }

  .arrow.open {
    transform: rotate(180deg);
  }

  .dropdown-content {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background-color: var(--multibox-dropdown-bg-color);
    border: var(--multibox-dropdown-border);
    border-top: none;
    z-index: var(--z-dropdown);
  }
  
  .search-box {
    padding: var(--space-2);
  }
  
  .search-box input {
    width: 100%;
    padding: 6px var(--space-2);
    background: var(--multibox-search-bg-color);
    color: var(--multibox-font-color);
    border-radius: var(--radius-sm);
    outline: none;
  }
  
  .search-box input:focus {
    border-color: var(--multibox-search-focus-border-color);
  }
  
  .options-list {
    max-height: 200px;
    padding: 0 var(--space-3) var(--space-3);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: var(--space-1);

  }
  
  .option-item {
    padding: var(--space-2) var(--space-3);
    display: flex;
    align-items: center;
    cursor: pointer;
  }
  
  .option-item:hover {
    background-color: var(--multibox-dropdown-option-hover-bg-color);
  }
  
  .option-item input[type="checkbox"] {
    margin-right: var(--space-2);
  }
  
  .no-results {
    padding: var(--space-3);
    text-align: center;
    color: var(--multibox-dropdown-font-color);
  }
  
  .dropdown-footer {
    padding: var(--space-2);
    border-top: 1px solid var(--multibox-footer-border-top-color);
    display: flex;
    justify-content: space-between;
  }
  
  .select-all,
  .clear-all {
    padding: var(--space-1) var(--space-3);
    background-color: var(--multibox-footer-btn-color);
    color: var(--multibox-footer-btn-font-color);
    cursor: pointer;
    font-size: var(--text-sm);
  }
  
  .select-all:hover,
  .clear-all:hover {
    background-color: var(--multibox-footer-btn-hover-color);
  }
  </style>