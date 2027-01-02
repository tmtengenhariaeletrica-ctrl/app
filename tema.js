// Claro, escuro ou igual ao celular. Roda antes de a tela aparecer, para não piscar.
function aplicarTema() {
  let t = '';
  try { t = localStorage.getItem('tema') || ''; } catch { /* sem armazenamento: segue o celular */ }
  document.documentElement.style.colorScheme = t;
}
aplicarTema();
