export const themeStorageKey = "osint-hub-theme";

export const THEME_INIT_SCRIPT = `(function(){
  var selected;
  try { selected=localStorage.getItem('${themeStorageKey}'); } catch(e) {}
  var theme=(selected==='light'||selected==='dark') ? selected :
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.classList.add(theme);
})();`;
