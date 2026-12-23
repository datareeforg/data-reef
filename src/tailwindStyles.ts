// Loads src/index.css as a Tailwind source stylesheet. The Tailwind browser
// engine (loaded in index.html) watches for <style type="text/tailwindcss">
// and compiles it, including @theme tokens and @apply rules.
export async function loadTailwindStyles() {
  const res = await fetch(new URL('./index.css', import.meta.url));
  const css = (await res.text())
    .replace(/@import\s+url\([^)]*\);?/g, '') // fonts are linked in index.html
    .replace(/@import\s+["']tailwindcss["'];?/g, '@import "tailwindcss";');
  const style = document.createElement('style');
  style.type = 'text/tailwindcss';
  style.textContent = css;
  document.head.appendChild(style);
}
