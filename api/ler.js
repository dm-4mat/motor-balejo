// Leitura de planta e de imagem sugerida pela IA da Anthropic.
// A chave fica só no servidor (variável ANTHROPIC_API_KEY no painel do Vercel).
// Opcional: CODIGO_ACESSO protege o uso; MODELO troca o modelo.
// Sem CODIGO_ACESSO vale um limite diário por IP (LIMITE_DIA, padrão 10).
// Para o limite valer entre todas as instâncias, conecte um Redis (Upstash) no Vercel:
// ele cria KV_REST_API_URL e KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_URL/TOKEN).
export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };

const memoria = new Map(); // reserva quando não há Redis (vale por instância)
async function contar(chave) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const tok = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && tok) {
    try {
      const r = await fetch(url.replace(/\/$/, '') + '/pipeline', {
        method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'content-type': 'application/json' },
        body: JSON.stringify([['INCR', chave], ['EXPIRE', chave, 90000]])
      });
      const j = await r.json();
      if (Array.isArray(j) && j[0] && typeof j[0].result === 'number') return j[0].result;
    } catch (e) { /* cai para a memória */ }
  }
  const n = (memoria.get(chave) || 0) + 1; memoria.set(chave, n); return n;
}

export default async function handler(req, res) {
  const codigo = process.env.CODIGO_ACESSO || '';
  const limite = Math.max(1, parseInt(process.env.LIMITE_DIA || '10', 10) || 10);
  if (req.method === 'GET') return res.status(200).json({ ok: !!process.env.ANTHROPIC_API_KEY, codigo: !!codigo, limite: codigo ? 0 : limite });
  if (req.method !== 'POST') return res.status(405).json({ erro: 'método' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ erro: 'sem chave' });
  if (codigo && req.headers['x-codigo'] !== codigo) return res.status(401).json({ erro: 'codigo' });

  const { prompt, imagem, tipo } = req.body || {};
  if (typeof prompt !== 'string' || typeof imagem !== 'string' || prompt.length > 12000 || imagem.length > 5_500_000)
    return res.status(400).json({ erro: 'entrada' });

  if (!codigo) {
    const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'desconhecido').split(',')[0].trim();
    const dia = new Date().toISOString().slice(0, 10);
    const n = await contar(`leit:${dia}:${ip}`);
    if (n > limite) return res.status(429).json({ erro: 'limite', limite });
  }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.MODELO || 'claude-sonnet-5-5',
        max_tokens: 8000,
        messages: [{ role: 'user', content: [
          { type: 'image', source: { type: 'base64', media_type: tipo || 'image/jpeg', data: imagem } },
          { type: 'text', text: prompt + '\n\nResponda somente com o JSON.' }
        ] }]
      })
    });
    if (!r.ok) return res.status(502).json({ erro: 'ia', status: r.status });
    const j = await r.json();
    const texto = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    const ini = texto.indexOf('{'), fim = texto.lastIndexOf('}');
    if (ini < 0 || fim < ini) return res.status(502).json({ erro: 'formato' });
    return res.status(200).json({ resultado: JSON.parse(texto.slice(ini, fim + 1)) });
  } catch (e) {
    return res.status(500).json({ erro: 'falha' });
  }
}
