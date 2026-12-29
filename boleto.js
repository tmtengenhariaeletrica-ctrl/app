// Código do boleto no próprio celular (mesmas regras de nucleo/leitor.py do programa).
const dig = (s) => String(s || '').replace(/\D/g, '');
const mod10 = (d) => { let s = 0; [...d].reverse().forEach((c, i) => { const n = c * (i % 2 ? 1 : 2); s += Math.floor(n / 10) + (n % 10); }); return (10 - (s % 10)) % 10; };
const resto11 = (d) => [...d].reverse().reduce((s, c, i) => s + c * (2 + (i % 8)), 0) % 11;
const dvGuia = (d, t) => { if ('67'.includes(t)) return mod10(d); const r = resto11(d); return r < 2 ? 0 : 11 - r; };
const dvBoleto = (d) => { const v = 11 - resto11(d); return [0, 10, 11].includes(v) ? 1 : v; };

/** 47/48 números digitados ou 44 lidos → código conferido pelos dígitos verificadores, ou null. */
export function codigo(txt) {
  let d = dig(txt);
  if (d.length === 47) {
    const c = [d.slice(0, 10), d.slice(10, 21), d.slice(21, 32)];
    if (c.some((x) => mod10(x.slice(0, -1)) !== +x.at(-1))) return null;
    d = c[0].slice(0, 4) + d[32] + d.slice(33) + c[0].slice(4, 9) + c[1].slice(0, 10) + c[2].slice(0, 10);
  } else if (d.length === 48) {
    const b = [0, 12, 24, 36].map((i) => d.slice(i, i + 12));
    if (d[0] !== '8' || !'6789'.includes(d[2]) || b.some((x) => dvGuia(x.slice(0, -1), d[2]) !== +x.at(-1))) return null;
    d = b.map((x) => x.slice(0, -1)).join('');
  }
  if (d.length !== 44) return null;
  if (d[0] === '8') return '6789'.includes(d[2]) && dvGuia(d.slice(0, 3) + d.slice(4), d[2]) === +d[3] ? d : null;
  return d[3] === '9' && dvBoleto(d.slice(0, 4) + d.slice(5)) === +d[4] ? d : null;
}
/** Números para colar no aplicativo do banco. */
export function linha(c) {
  if (c[0] === '8') return [0, 11, 22, 33].map((i) => c.slice(i, i + 11)).map((b) => b + dvGuia(b, c[2])).join('');
  return [c.slice(0, 4) + c.slice(19, 24), c.slice(24, 34), c.slice(34)].map((x) => x + mod10(x)).join('') + c[4] + c.slice(5, 19);
}
const CAT = { 1: 'Imposto (DAS, guias)', 2: 'Energia, água, internet, telefone', 3: 'Energia, água, internet, telefone', 4: 'Energia, água, internet, telefone', 5: 'Imposto (DAS, guias)', 7: 'Imposto (DAS, guias)' };
/** Valor e vencimento que vêm dentro do código. */
export function dados(c, agora = new Date()) {
  if (c[0] === '8') return { valor: '68'.includes(c[2]) ? +c.slice(4, 15) / 100 || null : null, vencimento: '', categoria: CAT[c[1]] || 'Boleto' };
  const f = +c.slice(5, 9), dia = 864e5, base = Date.UTC(1997, 9, 7), h = Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const v = f < 1000 ? null : [0, 1, 2].map((k) => base + (f + 9000 * k) * dia).sort((a, b) => Math.abs(a - h) - Math.abs(b - h))[0];
  return { valor: +c.slice(9, 19) / 100 || null, vencimento: v === null ? '' : new Date(v).toISOString().slice(0, 10), categoria: 'Boleto' };
}
/** O navegador sabe ler o código de barras do boleto pela câmera? */
export const temCamera = async () => 'BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats().catch(() => [])).includes('itf');
