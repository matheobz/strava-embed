// Étape 2 du flux « connexion en un clic » : Strava nous renvoie ici avec un
// `code`. On l'échange contre les tokens, puis on affiche le refresh_token à
// copier dans les variables d'environnement (Vercel). Le token est un secret :
// on interdit toute mise en cache et tout affichage en iframe.
interface TokenResponse {
  refresh_token: string
  access_token: string
  expires_at: number
  athlete?: { firstname?: string; lastname?: string }
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (c) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[c] ?? c,
  )
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const query = getQuery(event)
  const code = typeof query.code === 'string' ? query.code : ''
  const oauthError = typeof query.error === 'string' ? query.error : ''

  if (oauthError) {
    return sendRedirect(event, `/connect?error=${encodeURIComponent(oauthError)}`)
  }
  if (!code) {
    return sendRedirect(event, '/connect?error=missing_code')
  }
  if (!config.stravaClientId || !config.stravaClientSecret) {
    return sendRedirect(event, '/connect?error=missing_client_id')
  }

  let token: TokenResponse
  try {
    token = await $fetch<TokenResponse>('https://www.strava.com/oauth/token', {
      method: 'POST',
      body: {
        client_id: config.stravaClientId,
        client_secret: config.stravaClientSecret,
        code,
        grant_type: 'authorization_code',
      },
    })
  } catch (err) {
    console.error(
      "[strava] échec de l'échange du code OAuth:",
      err instanceof Error ? err.message : err,
    )
    return sendRedirect(event, '/connect?error=token_exchange_failed')
  }

  // Le refresh token est un secret : jamais en cache, jamais en iframe.
  setResponseHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'no-store')
  setResponseHeader(event, 'Content-Security-Policy', "frame-ancestors 'none'")

  return renderSuccessPage(token)
})

function renderSuccessPage(token: TokenResponse): string {
  const name = escapeHtml(token.athlete?.firstname ?? '')
  const greeting = name ? `Salut ${name} 👋` : 'Compte connecté 👋'
  const refresh = escapeHtml(token.refresh_token)

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>Strava connecté</title>
  <style>
    :root {
      --orange: #fc4c02; --orange-600: #e34402; --orange-tint: #fff1ea;
      --ink: #1b1b1f; --ink-2: #4a4a52; --ink-3: #8a8a94;
      --line: #ececef; --surface-2: #f7f7f8;
      --font: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100vh; background: var(--surface-2);
      font-family: var(--font); color: var(--ink);
      display: grid; place-items: center; padding: 24px;
      -webkit-font-smoothing: antialiased;
    }
    .card {
      width: 100%; max-width: 560px; background: #fff; border: 1px solid var(--line);
      border-radius: 16px; padding: 32px; box-shadow: 0 8px 40px rgba(0,0,0,.06);
    }
    .ok-badge {
      display: inline-flex; align-items: center; gap: 8px;
      font-size: 13px; font-weight: 700; color: var(--orange);
      background: var(--orange-tint); padding: 6px 12px; border-radius: 999px;
    }
    h1 { font-size: 24px; font-weight: 800; letter-spacing: -.02em; margin: 16px 0 4px; }
    .lead { color: var(--ink-2); margin: 0 0 24px; font-size: 15px; line-height: 1.5; }
    .label { font-size: 11px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-3); margin: 0 0 8px; }
    .tokrow { display: flex; gap: 8px; align-items: stretch; }
    .tok {
      flex: 1; min-width: 0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13px; background: var(--surface-2); border: 1px solid var(--line);
      border-radius: 10px; padding: 12px 14px; word-break: break-all; user-select: all;
    }
    .copy {
      flex: none; cursor: pointer; border: 0; border-radius: 10px;
      background: var(--orange); color: #fff; font-weight: 700; font-size: 14px;
      padding: 0 18px; font-family: inherit; transition: background .15s ease;
    }
    .copy:hover { background: var(--orange-600); }
    .copy.done { background: #16a34a; }
    .steps { margin: 24px 0 0; padding: 18px 18px 18px 36px; background: var(--surface-2); border-radius: 12px; }
    .steps li { margin: 0 0 8px; color: var(--ink-2); font-size: 14px; line-height: 1.5; }
    .steps li:last-child { margin-bottom: 0; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; background: #fff; border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px; }
    .note { margin: 20px 0 0; font-size: 13px; color: var(--ink-3); }
    .back { display: inline-block; margin-top: 24px; color: var(--orange); font-weight: 700; font-size: 14px; }
  </style>
</head>
<body>
  <main class="card">
    <span class="ok-badge">✓ Autorisation réussie</span>
    <h1>${greeting}</h1>
    <p class="lead">Voici ton <strong>refresh token</strong> Strava. Copie-le et garde-le secret — il donne accès à tes données.</p>

    <p class="label">NUXT_STRAVA_REFRESH_TOKEN</p>
    <div class="tokrow">
      <code id="tok" class="tok">${refresh}</code>
      <button class="copy" id="copy" type="button">Copier</button>
    </div>

    <ol class="steps">
      <li>Sur <strong>Vercel</strong> → ton projet → <em>Settings → Environment Variables</em>.</li>
      <li>Ajoute (ou mets à jour) <code>NUXT_STRAVA_REFRESH_TOKEN</code> avec la valeur ci-dessus.</li>
      <li>Vérifie que <code>NUXT_STRAVA_CLIENT_ID</code> et <code>NUXT_STRAVA_CLIENT_SECRET</code> y sont aussi.</li>
      <li><strong>Redeploy</strong> ton projet : ton dashboard affichera alors tes vraies données.</li>
    </ol>

    <p class="note">En local, colle plutôt ces trois variables dans un fichier <code>.env</code> puis relance <code>npm run dev</code>.</p>
    <a class="back" href="/">← Retour au dashboard</a>
  </main>

  <script>
    var btn = document.getElementById('copy');
    btn.addEventListener('click', function () {
      var value = document.getElementById('tok').textContent || '';
      navigator.clipboard.writeText(value).then(function () {
        btn.textContent = 'Copié ✓';
        btn.classList.add('done');
        setTimeout(function () { btn.textContent = 'Copier'; btn.classList.remove('done'); }, 2000);
      });
    });
  </script>
</body>
</html>`
}
