# Dashboard Strava — embed Notion

Un mini dashboard Strava en **Nuxt 4**, pensé pour être intégré **dans une page
Notion** de façon invisible : fond transparent/blanc, aucune marge superflue, la
DA Strava (orange `#FC4C02`, typo nette, gros chiffres).

Il affiche :

- 👤 le **profil** (avatar, nom, localisation) ;
- 📊 le **résumé des 4 dernières semaines** (activités, distance, temps, dénivelé) ;
- 🏃 la **répartition par sport** (course, vélo, natation…) en barres ;
- 🗺️ la **dernière activité** avec sa **trace GPS** (mini-carte SVG), allure/vitesse,
  dénivelé et fréquence cardiaque ;
- 📅 le **cumul de l'année**.

> **Marche immédiatement** : sans identifiants Strava, l'embed affiche des
> **données de démonstration**. Renseigne tes clés API pour brancher tes vraies
> données (voir plus bas).

## Démarrage

```bash
npm install
npm run dev        # http://localhost:3000
```

Build de production :

```bash
npm run build
node .output/server/index.mjs
```

## Brancher tes vraies données Strava

1. Crée une application API sur <https://www.strava.com/settings/api>
   (mets `localhost` comme *Authorization Callback Domain*).
   Note le **Client ID** et le **Client Secret**.

2. Autorise l'accès à tes activités en ouvrant cette URL dans ton navigateur
   (remplace `TON_CLIENT_ID`) :

   ```
   https://www.strava.com/oauth/authorize?client_id=TON_CLIENT_ID&response_type=code&redirect_uri=http://localhost&approval_prompt=force&scope=activity:read_all,profile:read_all
   ```

   Après validation, tu es redirigé vers `http://localhost/?...&code=LE_CODE&...`.
   Copie la valeur de `code`.

3. Échange ce code contre un **refresh token** :

   ```bash
   curl -X POST https://www.strava.com/oauth/token \
     -d client_id=TON_CLIENT_ID \
     -d client_secret=TON_CLIENT_SECRET \
     -d code=LE_CODE \
     -d grant_type=authorization_code
   ```

   Récupère `refresh_token` dans la réponse JSON.

4. Crée un fichier `.env` (copie `.env.example`) :

   ```dotenv
   NUXT_STRAVA_CLIENT_ID=ton_client_id
   NUXT_STRAVA_CLIENT_SECRET=ton_client_secret
   NUXT_STRAVA_REFRESH_TOKEN=ton_refresh_token
   ```

Le serveur rafraîchit automatiquement l'access token et met les données en
cache **10 minutes** (pour rester sous le quota Strava). Le refresh token, lui,
reste valable tant que tu ne révoques pas l'accès.

## Intégrer dans Notion

1. Déploie l'app (Vercel, Netlify, Cloudflare Pages, un VPS… tout hébergeur
   Node/Nitro convient) et récupère son URL publique, ex. `https://mon-strava.vercel.app`.
2. Dans Notion : tape `/embed`, colle l'URL, valide.
3. Redimensionne le bloc. Le fond est transparent : l'embed se fond dans la page.

> Les en-têtes `Content-Security-Policy: frame-ancestors` autorisent déjà
> l'intégration depuis `notion.so`, `notion.site`, `notion.com` et `super.so`
> (voir `nuxt.config.ts`). Ajoute ton propre domaine si besoin.

## Structure

```
nuxt.config.ts            # SSR, runtimeConfig Strava, CSP frame-ancestors (iframe Notion)
shared/types.ts           # types partagés app <-> serveur
server/
  api/strava.get.ts       # endpoint du dashboard
  utils/strava.ts         # client API Strava (OAuth refresh) + cache + données de démo
  utils/polyline.ts       # décodage du summary_polyline (trace GPS)
app/
  pages/index.vue         # assemblage du dashboard
  components/
    DashboardHeader.vue   # profil
    WeeklySummary.vue     # résumé 4 semaines
    SportBreakdown.vue    # barres par sport
    LatestActivity.vue    # dernière activité + carte
    RouteMap.vue          # trace GPS en SVG
    PeriodTotals.vue      # cumul annuel
    MetricChip.vue · SportIcon.vue
  utils/format.ts         # formatage FR (distance, allure, durée, dates…)
  assets/css/main.css     # tokens DA Strava
```

## Personnalisation

- **Couleurs / DA** : variables CSS dans `app/assets/css/main.css` (`--orange`, encre, gris…).
- **Période, sports affichés, métriques** : `server/utils/strava.ts` et les composants.
- **Largeur de l'embed** : `.embed { max-width }` dans `app/pages/index.vue`.
