// Check for saved theme preference or prefer-color-scheme
function initDarkMode() {
  const isDarkMode = localStorage.getItem('darkMode') === 'true' ||
                    (window.matchMedia('(prefers-color-scheme: dark)').matches &&
                     localStorage.getItem('darkMode') === null);

  setDarkMode(isDarkMode);

  // Toggle button event listener
  const toggleBtn = document.getElementById('darkModeToggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const currentMode = document.body.classList.contains('dark-mode');
      setDarkMode(!currentMode);
    });
  }
}

function setDarkMode(isDark) {
  if (isDark) {
    document.body.classList.add('dark-mode');
    localStorage.setItem('darkMode', 'true');
    updateToggleButton(true);
  } else {
    document.body.classList.remove('dark-mode');
    localStorage.setItem('darkMode', 'false');
    updateToggleButton(false);
  }
}

function updateToggleButton(isDark) {
  const toggleBtn = document.getElementById('darkModeToggle');
  if (toggleBtn) {
    const icon = toggleBtn.querySelector('.toggle-icon');

    if (!icon) return;

    // Sun icon SVG (for dark mode - click to go to light)
    const sunIcon = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
    </svg>`;

    // Moon icon SVG (for light mode - click to go to dark)
    const moonIcon = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
    </svg>`;

    if (isDark) {
      icon.innerHTML = sunIcon;
      toggleBtn.setAttribute('aria-label', 'Switch to light mode');
    } else {
      icon.innerHTML = moonIcon;
      toggleBtn.setAttribute('aria-label', 'Switch to dark mode');
    }
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initDarkMode);
