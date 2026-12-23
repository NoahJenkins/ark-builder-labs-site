// Inlined in <head> so the saved theme applies before the first paint.
{
  let theme = 'light'
  try {
    theme = localStorage.getItem('theme') ?? theme
  } catch {
    // Storage is blocked: keep the default.
  }
  if (theme === 'system') theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  if (theme !== 'dark') theme = 'light'
  document.documentElement.classList.add(theme)
  document.documentElement.style.colorScheme = theme
}
