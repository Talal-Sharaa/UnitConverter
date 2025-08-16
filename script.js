// script.js

// IIFE to encapsulate the entire application and avoid polluting the global scope.
(function() {
    'use strict';

    /**
     * The single source of truth for all unit definitions.
     * Each category has a 'base' unit for standardized conversion.
     * Units without a linear 'to_anchor' factor (like Temperature)
     * rely on specific conversion functions.
     * @const {object} UNITS
     */
    const UNITS = {
        length: {
            name: 'Length',
            base: 'meter',
            units: {
                meter: { label: 'Meter (m)', to_anchor: 1 },
                kilometer: { label: 'Kilometer (km)', to_anchor: 1000 },
                centimeter: { label: 'Centimeter (cm)', to_anchor: 0.01 },
                millimeter: { label: 'Millimeter (mm)', to_anchor: 0.001 },
                mile: { label: 'Mile (mi)', to_anchor: 1609.344 },
                yard: { label: 'Yard (yd)', to_anchor: 0.9144 },
                foot: { label: 'Foot (ft)', to_anchor: 0.3048 },
                inch: { label: 'Inch (in)', to_anchor: 0.0254 }
            }
        },
        mass: {
            name: 'Mass',
            base: 'kilogram',
            units: {
                kilogram: { label: 'Kilogram (kg)', to_anchor: 1 },
                gram: { label: 'Gram (g)', to_anchor: 0.001 },
                milligram: { label: 'Milligram (mg)', to_anchor: 1e-6 },
                pound: { label: 'Pound (lb)', to_anchor: 0.45359237 },
                ounce: { label: 'Ounce (oz)', to_anchor: 0.028349523125 }
            }
        },
        volume: {
            name: 'Volume',
            base: 'liter',
            units: {
                liter: { label: 'Liter (L)', to_anchor: 1 },
                milliliter: { label: 'Milliliter (mL)', to_anchor: 0.001 },
                cubic_meter: { label: 'Cubic Meter (m³)', to_anchor: 1000 },
                us_gallon: { label: 'US Gallon', to_anchor: 3.785411784 },
                us_fl_oz: { label: 'US Fluid Ounce', to_anchor: 0.0295735295625 }
            }
        },
        temperature: {
            name: 'Temperature',
            base: 'celsius', // A nominal base
            units: {
                celsius: { label: 'Celsius (°C)' },
                fahrenheit: { label: 'Fahrenheit (°F)' },
                kelvin: { label: 'Kelvin (K)' }
            },
            conversions: {
                celsius_to_fahrenheit: (c) => (c * 9/5) + 32,
                celsius_to_kelvin: (c) => c + 273.15,
                fahrenheit_to_celsius: (f) => (f - 32) * 5/9,
                fahrenheit_to_kelvin: (f) => (f - 32) * 5/9 + 273.15,
                kelvin_to_celsius: (k) => k - 273.15,
                kelvin_to_fahrenheit: (k) => (k - 273.15) * 9/5 + 32,
            }
        },
        speed: {
            name: 'Speed',
            base: 'mps',
            units: {
                mps: { label: 'Meter/sec (m/s)', to_anchor: 1 },
                kmph: { label: 'Kilometer/hour (km/h)', to_anchor: 1 / 3.6 },
                mph: { label: 'Mile/hour (mph)', to_anchor: 0.44704 }
            }
        },
        time: {
            name: 'Time',
            base: 'second',
            units: {
                second: { label: 'Second (s)', to_anchor: 1 },
                minute: { label: 'Minute (min)', to_anchor: 60 },
                hour: { label: 'Hour (h)', to_anchor: 3600 },
                day: { label: 'Day (d)', to_anchor: 86400 }
            }
        },
        area: {
            name: 'Area',
            base: 'square_meter',
            units: {
                square_meter: { label: 'Square Meter (m²)', to_anchor: 1 },
                square_kilometer: { label: 'Square Kilometer (km²)', to_anchor: 1e6 },
                acre: { label: 'Acre', to_anchor: 4046.8564224 },
                hectare: { label: 'Hectare', to_anchor: 10000 }
            }
        },
        data: {
            name: 'Data',
            base: 'byte',
            units: {
                byte: { label: 'Byte (B)', to_anchor: 1 },
                kilobyte: { label: 'Kilobyte (KB)', to_anchor: 1024 },
                megabyte: { label: 'Megabyte (MB)', to_anchor: 1024**2 },
                gigabyte: { label: 'Gigabyte (GB)', to_anchor: 1024**3 }
            }
        },
        pressure: {
            name: 'Pressure',
            base: 'pascal',
            units: {
                pascal: { label: 'Pascal (Pa)', to_anchor: 1 },
                bar: { label: 'Bar', to_anchor: 100000 },
                atm: { label: 'Atmosphere (atm)', to_anchor: 101325 }
            }
        },
        energy: {
            name: 'Energy',
            base: 'joule',
            units: {
                joule: { label: 'Joule (J)', to_anchor: 1 },
                calorie: { label: 'Calorie (cal)', to_anchor: 4.184 },
                kilocalorie: { label: 'Kilocalorie (kcal)', to_anchor: 4184 }
            }
        },
        angle: {
            name: 'Angle',
            base: 'radian',
            units: {
                radian: { label: 'Radian (rad)', to_anchor: 1 },
                degree: { label: 'Degree (°)', to_anchor: Math.PI / 180 }
            }
        }
    };

    /**
     * Application state, including user settings, current conversion, and history.
     */
    const state = {
        currentCategory: 'length',
        fromUnit: 'mile',
        toUnit: 'kilometer',
        inputValue: '1',
        history: [],
        previousConversion: null, // For one-level undo
        settings: {
            precision: 6,
            useScientificNotation: false,
            decimalSeparator: '.'
        }
    };

    /**
     * Cache for frequently accessed DOM elements.
     */
    const DOM = {};

    /**
     * SVGs for icons, to be injected into buttons.
     */// Replace the entire ICONS object in app.js with this one:
const ICONS = {
    themeLight: `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24" fill="currentColor" aria-hidden="true"><path d="M0 0h24v24H0z" fill="none"/><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.79-1.41-1.41-1.79 1.79z"/></svg>`,
    themeDark: `<svg xmlns="http://www.w3.org/2000/svg" enable-background="new 0 0 24 24" height="24" viewBox="0 0 24 24" width="24" fill="currentColor" aria-hidden="true"><g><rect fill="none" height="24" width="24"/></g><g><path d="M12,3c-4.97,0-9,4.03-9,9s4.03,9,9,9s9-4.03,9-9c0-0.46-0.04-0.92-0.1-1.36c-0.98,1.37-2.58,2.26-4.4,2.26 c-2.98,0-5.4-2.42-5.4-5.4c0-1.81,0.89-3.42,2.26-4.4C12.92,3.04,12.46,3,12,3L12,3z"/></g></svg>`
};

    /**
     * Initializes the application. Caches DOM elements, loads state,
     * populates UI, and sets up event listeners.
     */
    function init() {
        cacheDOMElements();
        loadState();
        populateCategorySelector();
        updateThemeUI(false);
        restoreStateFromURL();
        populateUnitSelectors();
        updateUIFromState();
        bindEventListeners();
        runTests();
    }

    /**
     * Caches references to all DOM elements used in the app.
     */
    function cacheDOMElements() {
        DOM.html = document.documentElement;
        DOM.themeToggle = document.getElementById('theme-toggle');
        DOM.settingsButton = document.getElementById('settings-button');
        DOM.settingsDialog = document.getElementById('settings-dialog');
        DOM.categorySelect = document.getElementById('category-select');
        DOM.fromUnitSelect = document.getElementById('from-unit-select');
        DOM.toUnitSelect = document.getElementById('to-unit-select');
        DOM.inputValue = document.getElementById('input-value');
        DOM.resultDisplay = document.getElementById('result-display');
        DOM.swapButton = document.getElementById('swap-button');
        DOM.copyButton = document.getElementById('copy-button');
        DOM.inputError = document.getElementById('input-error');
        DOM.historyList = document.getElementById('history-list');
        DOM.historyPlaceholder = document.getElementById('history-placeholder');
        DOM.undoButton = document.getElementById('undo-button');
        DOM.precisionSelect = document.getElementById('precision-select');
        DOM.notationToggle = document.getElementById('notation-toggle');
        DOM.separatorSelect = document.getElementById('separator-select');
        DOM.clearHistoryButton = document.getElementById('clear-history-button');
    }

    /**
     * Binds all necessary event listeners.
     */
    function bindEventListeners() {
        DOM.themeToggle.addEventListener('click', toggleTheme);
        DOM.settingsButton.addEventListener('click', () => DOM.settingsDialog.showModal());
        DOM.settingsDialog.addEventListener('close', saveSettings);

        DOM.categorySelect.addEventListener('change', handleCategoryChange);
        DOM.fromUnitSelect.addEventListener('change', handleUnitChange);
        DOM.toUnitSelect.addEventListener('change', handleUnitChange);

        DOM.inputValue.addEventListener('input', handleInputChange);
        DOM.swapButton.addEventListener('click', handleSwap);
        DOM.copyButton.addEventListener('click', handleCopy);

        DOM.historyList.addEventListener('click', handleHistoryClick);
        DOM.undoButton.addEventListener('click', handleUndo);

        DOM.precisionSelect.addEventListener('change', handleSettingsChange);
        DOM.notationToggle.addEventListener('change', handleSettingsChange);
        DOM.separatorSelect.addEventListener('change', handleSettingsChange);
        DOM.clearHistoryButton.addEventListener('click', clearHistory);

        window.addEventListener('hashchange', restoreStateFromURL);
    }

    /**
     * Populates the category selector dropdown.
     */
    function populateCategorySelector() {
        const fragment = document.createDocumentFragment();
        for (const key in UNITS) {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = UNITS[key].name;
            fragment.appendChild(option);
        }
        DOM.categorySelect.appendChild(fragment);
    }

    /**
     * Populates the 'from' and 'to' unit selectors based on the current category.
     */
    function populateUnitSelectors() {
        const categoryData = UNITS[state.currentCategory];
        const units = Object.keys(categoryData.units);

        const fragmentFrom = document.createDocumentFragment();
        const fragmentTo = document.createDocumentFragment();

        units.forEach(unitKey => {
            const option = document.createElement('option');
            option.value = unitKey;
            option.textContent = categoryData.units[unitKey].label;
            fragmentFrom.appendChild(option);
            fragmentTo.appendChild(option.cloneNode(true));
        });

        DOM.fromUnitSelect.innerHTML = '';
        DOM.toUnitSelect.innerHTML = '';
        DOM.fromUnitSelect.appendChild(fragmentFrom);
        DOM.toUnitSelect.appendChild(fragmentTo);
    }

    /**
     * Updates the entire UI to reflect the current application state.
     */
    function updateUIFromState() {
        DOM.categorySelect.value = state.currentCategory;
        DOM.fromUnitSelect.value = state.fromUnit;
        DOM.toUnitSelect.value = state.toUnit;
        DOM.inputValue.value = state.inputValue;
        updateConversion();
        updateHistoryUI();
        updateSettingsUI();
    }

    /**
     * Handles changes to the main category selector.
     */
    function handleCategoryChange() {
        state.currentCategory = DOM.categorySelect.value;
        const defaultUnits = Object.keys(UNITS[state.currentCategory].units);
        state.fromUnit = defaultUnits[0];
        state.toUnit = defaultUnits[1] || defaultUnits[0];
        populateUnitSelectors();
        updateUIFromState();
    }

    /**
     * Handles changes to either the 'from' or 'to' unit selectors.
     */
    function handleUnitChange() {
        state.fromUnit = DOM.fromUnitSelect.value;
        state.toUnit = DOM.toUnitSelect.value;
        updateConversion();
    }

    /**
     * Handles user input in the value field, triggering a conversion.
     */
    function handleInputChange() {
        state.inputValue = DOM.inputValue.value;
        updateConversion();
    }

    /**
     * Swaps the 'from' and 'to' units and recalculates the conversion.
     */
    function handleSwap() {
        [state.fromUnit, state.toUnit] = [state.toUnit, state.fromUnit];
        updateUIFromState();
    }

    /**
     * Parses the user's input string.
     * @param {string} input - The string from the input field.
     * @returns {number|null} The parsed number or null if invalid.
     */
    function parseInput(input) {
        if (!input || typeof input !== 'string') return 0;

        let cleanInput = input.trim();
        // Allow comma as decimal separator based on settings
        if (state.settings.decimalSeparator === ',') {
            cleanInput = cleanInput.replace(/\./g, '').replace(/,/g, '.');
        } else {
            cleanInput = cleanInput.replace(/,/g, '');
        }

        if (cleanInput === '' || cleanInput === '-') return 0;

        // Handle fractions like "1/2" or "3 / 4"
        if (cleanInput.includes('/')) {
            const parts = cleanInput.split('/');
            if (parts.length === 2) {
                const num = parseFloat(parts[0]);
                const den = parseFloat(parts[1]);
                if (!isNaN(num) && !isNaN(den) && den !== 0) {
                    return num / den;
                }
            }
        }

        const number = parseFloat(cleanInput);
        return isNaN(number) ? null : number;
    }

    /**
     * The core conversion logic.
     * @param {number} value - The numeric value to convert.
     * @param {string} from - The starting unit key.
     * @param {string} to - The target unit key.
     * @param {string} category - The category key.
     * @returns {number|null} The converted value, or null if units are not convertible.
     */
    function convert(value, from, to, category) {
        if (from === to) return value;
        const categoryData = UNITS[category];
        if (!categoryData) return null;

        // Non-linear conversions (e.g., Temperature)
        if (categoryData.conversions) {
            const funcName = `${from}_to_${to}`;
            if (categoryData.conversions[funcName]) {
                return categoryData.conversions[funcName](value);
            }
            // If direct conversion doesn't exist, convert via base
            const base = categoryData.base;
            const toBaseFunc = `${from}_to_${base}`;
            const fromBaseFunc = `${base}_to_${to}`;
            if (from !== base && categoryData.conversions[toBaseFunc]) {
                const baseValue = categoryData.conversions[toBaseFunc](value);
                if (to === base) return baseValue;
                if (categoryData.conversions[fromBaseFunc]) {
                    return categoryData.conversions[fromBaseFunc](baseValue);
                }
            }
        }
        // Linear conversions via anchor
        else {
            const fromUnit = categoryData.units[from];
            const toUnit = categoryData.units[to];
            if (!fromUnit || !toUnit) return null;
            const valueInBase = value * fromUnit.to_anchor;
            return valueInBase / toUnit.to_anchor;
        }
        return null; // Should not be reached in normal flow
    }

    /**
     * Formats a number according to user settings.
     * @param {number} num - The number to format.
     * @returns {string} The formatted number string.
     */
    function formatNumber(num) {
        if (num === null || isNaN(num)) return 'Error';

        let formatted;

        // Determine if scientific notation should be used
        const useScientific = state.settings.useScientificNotation || Math.abs(num) > 1e12 || (Math.abs(num) < 1e-6 && num !== 0);

        if (useScientific && num !== 0) {
            formatted = num.toExponential(state.settings.precision - 1);
        } else {
            formatted = num.toPrecision(state.settings.precision);
            // Remove trailing zeros after decimal point unless it's an integer
            if (formatted.includes('.')) {
                formatted = formatted.replace(/0+$/, '').replace(/\.$/, '');
            }
        }

        // Handle separators
        let [integerPart, decimalPart] = formatted.split('.');
        if (state.settings.decimalSeparator === ',') {
            integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
            return decimalPart ? `${integerPart},${decimalPart}` : integerPart;
        } else {
            integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
            return decimalPart ? `${integerPart}.${decimalPart}` : integerPart;
        }
    }

    /**
     * Main function to perform a conversion and update the UI.
     */
    function updateConversion() {
        const parsedValue = parseInput(state.inputValue);

        if (parsedValue === null) {
            DOM.inputError.textContent = 'Invalid input';
            DOM.inputValue.classList.add('invalid');
            DOM.resultDisplay.textContent = '-';
            return;
        }

        DOM.inputError.textContent = '';
        DOM.inputValue.classList.remove('invalid');

        const result = convert(parsedValue, state.fromUnit, state.toUnit, state.currentCategory);
        const formattedResult = formatNumber(result);

        DOM.resultDisplay.textContent = formattedResult;
        DOM.resultDisplay.classList.remove('pulse');
        void DOM.resultDisplay.offsetWidth; // Trigger reflow
        DOM.resultDisplay.classList.add('pulse');

        // Debounce history and URL updates
        clearTimeout(updateConversion.timeout);
        updateConversion.timeout = setTimeout(() => {
            if (parsedValue !== 0 && state.inputValue.trim() !== '') {
                saveToHistory({
                    ...state,
                    inputValue: state.inputValue, // Save original string
                    result: formattedResult,
                    timestamp: new Date().toISOString()
                });
            }
            updateURLHash();
        }, 500);
    }

    /**
     * Handles copying the result to the clipboard.
     */
    function handleCopy() {
        const resultText = DOM.resultDisplay.textContent;
        navigator.clipboard.writeText(resultText).then(() => {
            const originalLabel = DOM.copyButton.getAttribute('aria-label');
            DOM.copyButton.setAttribute('aria-label', 'Copied!');
            setTimeout(() => {
                DOM.copyButton.setAttribute('aria-label', originalLabel);
            }, 1500);
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    }

    /**
     * Manages the theme (light/dark mode).
     */
    function toggleTheme() {
        const currentTheme = DOM.html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        DOM.html.setAttribute('data-theme', newTheme);
        localStorage.setItem('unitConverterTheme', newTheme);
        updateThemeUI(true);
    }

    /**
     * Updates the theme icon based on the current theme.
     * @param {boolean} isToggle - True if called from a user toggle action.
     */
    function updateThemeUI(isToggle) {
        const theme = DOM.html.getAttribute('data-theme') || 'light';
        DOM.themeToggle.innerHTML = theme === 'dark' ? ICONS.themeLight : ICONS.themeDark;
        if (isToggle) {
            const newLabel = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
            DOM.themeToggle.setAttribute('aria-label', newLabel);
        }
    }

    // --- State Persistence (LocalStorage & URL) ---

    /**
     * Saves the current settings and history to localStorage.
     */
    function saveStateToStorage() {
        localStorage.setItem('unitConverterSettings', JSON.stringify(state.settings));
        localStorage.setItem('unitConverterHistory', JSON.stringify(state.history));
    }

    /**
     * Loads settings and history from localStorage on startup.
     */
    function loadState() {
        // Load theme
        const savedTheme = localStorage.getItem('unitConverterTheme');
        if (savedTheme) {
            DOM.html.setAttribute('data-theme', savedTheme);
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            DOM.html.setAttribute('data-theme', 'dark');
        }

        // Load settings
        const savedSettings = localStorage.getItem('unitConverterSettings');
        if (savedSettings) {
            Object.assign(state.settings, JSON.parse(savedSettings));
        }

        // Load history
        const savedHistory = localStorage.getItem('unitConverterHistory');
        if (savedHistory) {
            state.history = JSON.parse(savedHistory);
        }
    }

    /**
     * Updates the URL hash to reflect the current conversion state.
     */
    function updateURLHash() {
        const params = new URLSearchParams();
        params.set('cat', state.currentCategory);
        params.set('from', state.fromUnit);
        params.set('to', state.toUnit);
        params.set('val', state.inputValue);
        window.location.hash = params.toString();
    }

    /**
     * Restores the application state from the URL hash.
     */
    function restoreStateFromURL() {
        try {
            const params = new URLSearchParams(window.location.hash.substring(1));
            const category = params.get('cat');
            const from = params.get('from');
            const to = params.get('to');
            const val = params.get('val');

            if (category && UNITS[category]) {
                state.currentCategory = category;
                populateUnitSelectors();
                if (from && UNITS[category].units[from]) state.fromUnit = from;
                if (to && UNITS[category].units[to]) state.toUnit = to;
            }
            if (val) state.inputValue = val;

            updateUIFromState();
        } catch (error) {
            console.warn("Could not parse URL hash:", error);
        }
    }

    /**
     * Adds a conversion to the history array, maintaining a max size.
     * @param {object} conversion - The conversion object to save.
     */
    function saveToHistory(conversion) {
        // Store the state before this new conversion for undo
        state.previousConversion = {
            history: [...state.history]
        };

        // Avoid adding duplicates consecutively
        if (state.history.length > 0) {
            const last = state.history[0];
            if (last.currentCategory === conversion.currentCategory &&
                last.fromUnit === conversion.fromUnit &&
                last.toUnit === conversion.toUnit &&
                last.inputValue === conversion.inputValue) {
                return; // It's the same as the last one
            }
        }

        state.history.unshift(conversion);
        if (state.history.length > 10) {
            state.history.pop();
        }
        DOM.undoButton.disabled = false;
        updateHistoryUI();
        saveStateToStorage();
    }

    /**
     * Updates the history list in the DOM.
     */
    function updateHistoryUI() {
        if (state.history.length === 0) {
            DOM.historyPlaceholder.style.display = 'block';
            DOM.historyList.innerHTML = '';
        } else {
            DOM.historyPlaceholder.style.display = 'none';
            DOM.historyList.innerHTML = state.history.map((item, index) => `
                <li data-index="${index}" tabindex="0">
                    <span class="history-value">${item.inputValue} ${UNITS[item.currentCategory].units[item.fromUnit].label} &rarr; ${item.result} ${UNITS[item.currentCategory].units[item.toUnit].label}</span>
                    <span class="history-date">${new Date(item.timestamp).toLocaleTimeString()}</span>
                </li>
            `).join('');
        }
    }

    /**
     * Handles clicks on history items to restore a previous conversion.
     * @param {Event} e - The click event.
     */
    function handleHistoryClick(e) {
        const li = e.target.closest('li');
        if (li && li.dataset.index) {
            const index = parseInt(li.dataset.index, 10);
            const historyItem = state.history[index];
            if (historyItem) {
                Object.assign(state, {
                    currentCategory: historyItem.currentCategory,
                    fromUnit: historyItem.fromUnit,
                    toUnit: historyItem.toUnit,
                    inputValue: historyItem.inputValue,
                });
                populateUnitSelectors();
                updateUIFromState();
            }
        }
    }

    function handleUndo() {
        if (state.previousConversion) {
            state.history = state.previousConversion.history;
            state.previousConversion = null; // Only one level of undo
            DOM.undoButton.disabled = true;
            updateHistoryUI();
            saveStateToStorage();
        }
    }

  // app.js

function clearHistory() {
    // Add a confirmation dialog for better user experience
    const isConfirmed = window.confirm('Are you sure you want to clear all conversion history? This action cannot be undone.');

    if (isConfirmed) {
        state.history = []; // Empty the history array in the app's state
        state.previousConversion = null; // Also clear the "undo" state
        DOM.undoButton.disabled = true; // Disable the undo button
        updateHistoryUI(); // Re-render the history list to show it's empty
        saveStateToStorage(); // Save the empty history to local storage
        console.log('Conversion history cleared.');
    }
}

    // --- Settings ---

    function updateSettingsUI() {
        DOM.precisionSelect.value = state.settings.precision;
        DOM.notationToggle.checked = state.settings.useScientificNotation;
        DOM.separatorSelect.value = state.settings.decimalSeparator;
    }

    function handleSettingsChange() {
        state.settings.precision = parseInt(DOM.precisionSelect.value, 10);
        state.settings.useScientificNotation = DOM.notationToggle.checked;
        state.settings.decimalSeparator = DOM.separatorSelect.value;
        updateConversion(); // Re-format the result with new settings
    }

    function saveSettings() {
        handleSettingsChange(); // ensure state is up to date
        saveStateToStorage();
    }

    // --- Testing ---

    /**
     * A simple test runner that outputs results to the console.
     */
    function runTests() {
        console.group('Unit Conversion Self-Tests');
        const tolerance = 1e-6;

        const testCases = [
            { cat: 'length', from: 'mile', to: 'kilometer', val: 1, expected: 1.609344 },
            { cat: 'mass', from: 'gram', to: 'kilogram', val: 1000, expected: 1 },
            { cat: 'volume', from: 'us_gallon', to: 'liter', val: 1, expected: 3.785411784 },
            { cat: 'temperature', from: 'celsius', to: 'fahrenheit', val: 0, expected: 32 },
            { cat: 'temperature', from: 'fahrenheit', to: 'celsius', val: 32, expected: 0 },
            { cat: 'temperature', from: 'celsius', to: 'kelvin', val: 100, expected: 373.15 },
            { cat: 'speed', from: 'mph', to: 'kmph', val: 60, expected: 96.56064 },
            { cat: 'area', from: 'acre', to: 'square_meter', val: 1, expected: 4046.8564224 },
            { cat: 'time', from: 'second', to: 'hour', val: 3600, expected: 1 },
            { cat: 'data', from: 'byte', to: 'kilobyte', val: 1024, expected: 1 },
            { cat: 'pressure', from: 'atm', to: 'pascal', val: 1, expected: 101325 },
            { cat: 'energy', from: 'joule', to: 'kilocalorie', val: 1, expected: 0.000239005736 },
            { cat: 'angle', from: 'degree', to: 'radian', val: 180, expected: Math.PI }
        ];

        let failures = 0;
        testCases.forEach((tc, i) => {
            const result = convert(tc.val, tc.from, tc.to, tc.cat);
            const pass = Math.abs(result - tc.expected) < tolerance;
            if (pass) {
                console.log(`%c[PASS] Test ${i+1}: ${tc.cat} - ${tc.val} ${tc.from} -> ${tc.to}`, 'color: green');
            } else {
                failures++;
                console.error(`%c[FAIL] Test ${i+1}: ${tc.cat} - ${tc.val} ${tc.from} -> ${tc.to}`, 'color: red');
                console.log(`  Expected: ${tc.expected}`);
                console.log(`  Actual:   ${result}`);
            }
        });

        console.log(`--- Test Summary: ${testCases.length - failures} passed, ${failures} failed. ---`);
        console.groupEnd();
    }

    // Run the app once the DOM is ready.
    document.addEventListener('DOMContentLoaded', init);

})();
