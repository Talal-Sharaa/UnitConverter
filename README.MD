# Unit Converter

A modern, fast, and accessible unit converter single-page app built with HTML, CSS, and JavaScript. It features a clean UI, light/dark themes, and robust functionality without any frameworks, libraries, or external dependencies.

## ✨ Features

* **11 Unit Categories**: Includes Length, Mass, Volume, Temperature, Speed, Time, Area, Data, Pressure, Energy, and Angle.
* **Modern & Responsive UI**: Mobile-first design that looks great on all screen sizes, from 320px to 4k.
* **Light & Dark Themes**: Automatically detects system preference and includes a manual toggle.
* **Accessible (WCAG AA)**: Designed with accessibility in mind, including keyboard navigation, proper ARIA attributes, visible focus states, and high contrast ratios.
* **Instant Conversions**: Results update as you type.
* **Robust Input Parsing**: Handles numbers, commas, fractions (`1/2`), and scientific notation (`1.2e-3`).
* **Permalink URL**: The current conversion is stored in the URL hash, so you can share or bookmark it.
* **Persistent History**: The last 10 conversions are saved to `localStorage` for quick access.
* **User Settings**: Customize decimal precision, number formatting, and scientific notation display.
* **Progressive Enhancement**: Basic functionality is available even if JavaScript is disabled.
* **Built-in Tests**: Includes a suite of unit tests that run in the browser console to ensure conversion accuracy.

## 🚀 How to Use

1.  Clone the repository, change into the folder, and open the app:

	```powershell
	git clone https://github.com/talal-sharaa/UnitConverter.git
	cd UnitConverter
	start index.html
	```

That's it — the app is entirely client-side and requires no build steps or local server.

## 🧪 How to Test

The application includes a built-in test suite to verify the correctness of the conversion logic.

1.  Open the application in your browser.
2.  Open the browser's Developer Tools (usually by pressing `F12` or `Ctrl+Shift+I` / `Cmd+Option+I`).
3.  Go to the **Console** tab.
4.  The test results will be automatically printed there upon page load, showing a summary of passed and failed tests.

## 📝 Assumptions & Design Decisions

* **Data Units**: For data conversions (KB, MB, GB), the binary prefix (1 KB = 1024 bytes) is used, as is common in computing contexts.
* **Precision**: The default output is 6 significant digits. This can be configured in the settings. For numbers outside a "reasonable" range (e.g., `<1e-6` or `>1e12`), scientific notation is used automatically to maintain readability, but this can also be toggled in settings.
* **Undo**: The "Undo" button provides a single-level undo for the *last action that added to history*. It reverts the history list to its previous state.
* **Browser Support**: The app targets modern evergreen browsers. It uses features like CSS variables, Grid, `clamp()`, and ES2020+ JavaScript, which are not supported in older browsers like Internet Explorer.
