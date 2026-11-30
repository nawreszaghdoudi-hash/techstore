# ⚡ TechStore — E-commerce fullstack (React · Node.js · MongoDB · Stripe)

Plateforme de vente de matériel informatique : catalogue, panier persistant, paiement Stripe (Elements + webhook), confirmation de commande et **dashboard de ventes avec graphiques**.

## Architecture

```
techstore/
├── backend/        API REST Express + Mongoose + Stripe (tests Jest/Supertest)
│   └── src/ models · controllers · routes · services/stripe.js · middleware · seed.js
├── frontend/       React 18 + TypeScript + Vite (tests Vitest/Testing Library)
│   └── src/ pages · components · context (CartContext) · api (Axios)
├── .github/workflows/ci.yml   Tests → build → Docker → déploiement
├── docker-compose.yml         Mongo + API + front (nginx)
└── package.json               Scripts monorepo (dev, test, build, seed)
```

**Flux de paiement**
1. Le front crée/recharge un panier (`cartId` en `localStorage`, document MongoDB avec expiration TTL de 7 jours).
2. `POST /api/payments/create-intent` : l'API recalcule le total côté serveur, vérifie les stocks, crée la commande **`pending`** et un PaymentIntent Stripe.
3. Le front affiche le `PaymentElement` et appelle `confirmPayment` → redirection vers `/success`.
4. Stripe appelle le **webhook** (`payment_intent.succeeded`) : signature vérifiée, commande **`paid`**, stocks décrémentés, panier supprimé (idempotent).
5. La page de succès interroge `GET /api/orders/:id` jusqu'à confirmation.

## Choix techniques
| Sujet | Choix | Pourquoi |
|---|---|---|
| Panier | Persisté en base (TTL) | Survit au rechargement, indépendant des sessions |
| État front | React Context | Suffisant pour un seul état global (panier) |
| Prix | Recalculés côté serveur, figés dans la commande | Le client n'est jamais source de vérité |
| Webhook | `express.raw` monté avant `express.json` | Nécessaire à la vérification de signature |
| Tests front | Vitest (API compatible Jest) + Testing Library | Natif Vite, mêmes `describe/it/expect` |
| Dashboard | Recharts, agrégations MongoDB (`$group`) | Courbes continues, jours sans vente remplis à 0 |

## Installation
Prérequis : Node 20+, un cluster MongoDB Atlas, un compte Stripe (mode test).

```bash
npm run install:all
cp backend/.env.example  backend/.env     # MONGODB_URI, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
cp frontend/.env.example frontend/.env    # VITE_STRIPE_PUBLISHABLE_KEY
npm run seed      # 14 produits + ~60 jours de commandes de démonstration
npm run dev       # API :5000 + front :5173
```

### Webhook Stripe en local
```bash
stripe login
npm run stripe:listen     # copiez le "whsec_..." affiché dans backend/.env (STRIPE_WEBHOOK_SECRET)
```
Carte de test : `4242 4242 4242 4242`, date future, CVC quelconque. Échec : `4000 0000 0000 9995`.

## Tests
```bash
npm test                 # backend (21 tests) + frontend (11 tests)
```

## API
| Méthode | Route | Description |
|---|---|---|
| GET | `/api/products?category=&search=` | Liste filtrée |
| POST | `/api/cart` | Crée un panier |
| GET | `/api/cart/:id` | Consulte le panier |
| POST | `/api/cart/:id/items` | Ajoute `{productId, quantity}` |
| PATCH | `/api/cart/:id/items/:productId` | Modifie la quantité |
| DELETE | `/api/cart/:id/items/:productId` | Supprime l'article |
| POST | `/api/payments/create-intent` | Commande `pending` + PaymentIntent |
| POST | `/api/payments/webhook` | Webhook Stripe (corps brut) |
| GET | `/api/orders/:id` | Statut d'une commande |
| GET | `/api/stats?days=30` | KPI et séries du dashboard |

## Docker
```bash
export STRIPE_SECRET_KEY=sk_test_... STRIPE_WEBHOOK_SECRET=whsec_... VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
docker compose up --build        # front http://localhost:8080 — puis: docker compose exec backend node src/seed.js
```

## Déploiement
**Backend → Render** (ou Railway) : `render.yaml` fourni. Variables : `MONGODB_URI`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CLIENT_URL` (URL Vercel). Dans Atlas, autorisez l'accès réseau de Render.
**Frontend → Vercel** (ou Netlify) : racine `frontend`, variables `VITE_API_URL` (`https://<api>.onrender.com/api`) et `VITE_STRIPE_PUBLISHABLE_KEY`. `vercel.json` gère le routage SPA.
**Stripe** : Dashboard → Developers → Webhooks → endpoint `https://<api>.onrender.com/api/payments/webhook`, événements `payment_intent.succeeded` et `payment_intent.payment_failed` ; copiez le secret dans `STRIPE_WEBHOOK_SECRET`.
**CI/CD** : `.github/workflows/ci.yml` exécute tests + build + build Docker, puis déclenche les deploy hooks (secrets `RENDER_DEPLOY_HOOK_URL`, `VERCEL_DEPLOY_HOOK_URL`).

## Bonus réalisés
Décrémentation des stocks après paiement · webhook idempotent · dashboard analytique · recherche et filtres · états de chargement et d'erreur.
Pistes restantes : authentification JWT liant panier et commandes, page de suivi des commandes.

## Retour d'expérience
Voir [`docs/RETOUR_EXPERIENCE.md`](docs/RETOUR_EXPERIENCE.md).
