// Leitura de planta e de imagem sugerida pela IA da Anthropic.
// A chave fica só no servidor (variável ANTHROPIC_API_KEY no painel do Vercel).
// Opcional: CODIGO_ACESSO protege o uso; MODELO troca o modelo.
export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };

export default async function handler(req, res) {
  const codigo = process.env.CODIGO_ACESSO || '';
  if (req.method === 'GET') return res.status(200).json({ ok: !!process.env.ANTHROPIC_API_KEY, codigo: !!codigo });
  if (req.method !== 'POST') return res.status(405).json({ erro: 'método' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ erro: 'sem chave' });
  if (codigo && req.headers['x-codigo'] !== codigo) return res.status(401).json({ erro: 'codigo' });

  const { prompt, imagem, tipo } = req.body || {};
  if (typeof prompt !== 'string' || typeof imagem !== 'string' || prompt.length > 12000 || imagem.length > 5_500_000)
    return res.status(400).json({ erro: 'entrada' });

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
