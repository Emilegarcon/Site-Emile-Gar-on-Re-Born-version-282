# Site Emile Garçon — (Re)Born : consignes pour Claude

Ce dépôt est la **source de référence** du site. Toute modification se fait ici, puis est poussée sur `main` :
GitHub Pages republie le site automatiquement (environ 1 minute). Domaine prévu : emilegarcon.com.

## Règles de travail
- Répondre en français, directement, sans flatterie. Indiquer le niveau de confiance quand c'est incertain.
- Résumés de fin d’action courts : 2 à 4 lignes, l’essentiel et ce qui reste à faire, sans détail technique.
- Ne jamais utiliser la tournure « ce n'est pas X, c'est Y ».
- Après chaque modification : tester (Playwright, Chromium dans `/opt/pw-browsers/chromium`), commit, `git push origin main`.
- Le site est bilingue FR/EN : tout texte visible passe par `x("français","english")`.
- **Ne jamais placer deux poses identiques côte à côte** dans une grille (voir `MODEL`, `POSE`, `spread()`).
- Un même mannequin porte une seule lettre dans `MODEL` (vérifier sur les photos existantes avant d’en créer une nouvelle). `spread()` interdit aussi deux fois le même mannequin côte à côte ; si c’est impossible, il garde au moins des mannequins différents. L’accueil montre au plus 2 pièces par mannequin. Les mannequins qui se ressemblent sont regroupés dans `LOOK` (G≈A, I≈B, J≈C, F≈L≈E) et comptent comme un seul : y ajouter tout nouveau sosie.
- Page Couture : les créations qui se ressemblent sont regroupées dans `CLOOK` (vestes bicolores, manteaux noirs) ; `cspread()` ne les place jamais côte à côte ni l’une sous l’autre. Y ajouter toute nouvelle création semblable.
- Dans les vignettes, la description ne dépasse pas 3 lignes.
- Accueil (« N pièces, N vies ») : `homePick()` montre autant de chemises soie, chemises coton & soie, vestes et manteaux (2 de chaque sur 8), complété par les autres familles si l’une manque de stock. Dans chaque famille, priorité aux pièces les plus frappantes en photo, dans l’ordre de la liste `VEDETTE` : y placer chaque nouvelle pièce qui le mérite. La sélection tourne chaque lundi : dans chaque famille, une pièce de `VEDETTE` et une autre pièce changent d’une semaine à l’autre (calcul dans le navigateur, sans tâche planifiée). Pas de même pose ni de même mannequin côte à côte.
- Ne pas écrire de mentions juridiques inventées : une info manquante s'écrit `T("…")` ou `tbd("fr","en")`.

## Structure (tout est dans `index.html`, une seule page)
- Routeur par hash : `render()` appelle `V.home`, `V.pieces`, `V.piece`, `V.couture`, `V.creation`, `V.press`,
  `V.legal`, `V.cgv`, `V.ship`, `V.pro` (page Professionnels → lien Faire Direct https://emilegarcon.faire.com), `V.reborn`, `V.maison`, `V.account`… Le paramètre `?s=<id>` fait défiler jusqu'à une section.
- `P` : pièces (Re)Born. Champs : `h` (identifiant = handle Shopify), `t`, `type`, `cat`, `taille`, `sku`, `prix`,
  `etat` (`dispo` / `showroom` / `vendue` / `bonmarche`), `d`, `mat`, `tech`, `motif`, `ext:[{k,alt}]`, `int`.
- `C` : collection Couture (même logique, champ `status`).
- `IMG` : clé → chemin `img/*.webp`. Images de presse dans `img/presse/`.
- `PRESS` : articles de presse. `STATES`, `buyable()` : états de vente.
- Panier : `bag` (localStorage), `drawCart()`, `goCheckout()`.
- Liens à partager (aperçu propre) : emilegarcon.com/collection, /manteaux, /vestes, /chemises-soie, /chemises-coton-soie, /archive (dossiers du même nom ; image d’aperçu à changer si la pièce est vendue).
- Chaque pièce a aussi sa page d’aperçu (`piece/<handle>/`, `couture/<handle>/`) et la barre d’adresse l’affiche sur la fiche. **Après tout ajout, retrait ou changement de pièce (nom, description, prix, couverture), lancer `node tools/share-pages.js`** puis commit. Image d’aperçu au-dessus de 300 Ko (limite WhatsApp) : en faire une copie allégée dans `img/og/` (même nom, .jpg), le script la prend en priorité.
- Lien à partager pour la Couture : **emilegarcon.com/couture** (page `couture/index.html` : titre, description et image d’aperçu pour WhatsApp, Instagram, etc., puis redirection vers `/#/couture`). Les adresses en `#/…` montrent toujours l’aperçu de l’accueil, car les aperçus ne lisent pas ce qui suit le `#`. Pour que l’adresse copiée dans la barre du navigateur fonctionne aussi, `syncPath()` y affiche `/couture/#/couture`, `/manteaux/#/collection?cat=Manteaux`… (table `SHARE_PATHS`) ; en ligne, `<base href="/">` garde les chemins relatifs à la racine et les liens `#…` sont interceptés pour ne pas recharger la page. Tester en HTTP (pas en `file://`).
- `404.html` redirige les anciennes adresses de la boutique Shopify encore connues de Google (`/collections/…`, `/products/<handle>`, `/pages/contact`, `/policies/…`) vers les pages actuelles. `sitemap.xml` (généré par `tools/share-pages.js`) et `robots.txt` aident Google à indexer le nouveau site.
- Pages statiques `retours.html` et `contact.html` (lisibles sans JavaScript, exigées par Pinterest pour les commerçants) et données structurées JSON-LD dans `<head>` : **à tenir à jour** si la politique de retour, les frais d’envoi ou les coordonnées changent.

## Shopify (boutique iwkwfi-et.myshopify.com, nom « Emile Garçon »)
- Le bouton « Passer commande » ouvre le paiement Shopify via un lien de panier :
  `https://iwkwfi-et.myshopify.com/cart/<variantId>:1,…`
- `SHOP.vid` relie chaque handle du site à l'identifiant numérique de sa variante Shopify.
  **Toute nouvelle pièce doit y être ajoutée**, sinon elle ne peut pas être payée.
- `SHOP.token` : jeton public Storefront API (canal « Emile Garçon Headless »), renseigné le 19/11/2026. `syncShop()` met à jour prix et
  disponibilité au chargement ; une variante invisible pour ce canal est affichée « vendue ».
- Newsletter : le formulaire `#nl` inscrit l'adresse comme client Shopify abonné (Storefront `unstable`, `customerEmailMarketingSubscribe`) ;
  secours Web3Forms (`FORM_KEY`) puis messagerie. Envoi des campagnes : Shopify Email.
- Créer une pièce : `productCreate` → prix/SKU (`productVariantsBulkUpdate`, politique de stock DENY) →
  stock 1 sur l'emplacement `gid://shopify/Location/121753895254` (Showroom) → photos et textes alternatifs (pousser d'abord les images sur GitHub, puis `productUpdate(product:{id}, media:[…])` avec `originalSource` = `https://raw.githubusercontent.com/Emilegarcon/Site-Emile-Gar-on-Re-Born-version-282/<commit>/img/<fichier>.webp` ; les envois directs vers Shopify sont bloqués) →
  publication sur les canaux 356149526870 (Boutique en ligne), 356149559638 (Shop), 356149592406 (Point de vente), 377695306070 (Headless : **obligatoire**, sinon `syncShop()` affiche la pièce comme vendue), 373092221270 (Pinterest) et 384879067478 (Faire).
- API 2026-10 : `productCreateMedia` est retiré (utiliser `productUpdate` avec `media`) ; `inventorySetQuantities` exige `changeFromQuantity` (0 pour une pièce neuve) et la directive `@idempotent(key:"…")`.
- Pièce vendue : `etat:"vendue"` sur le site (ou retrait), produit **archivé** dans Shopify avec un stock à 0.
- Ce qui n'est pas sur le site ne doit plus être disponible sur Shopify.
- Faire (vente aux professionnels) : relié à Shopify par le canal « Faire: Sell Wholesale » depuis le 07/12/2026.
  Synchro stock (emplacement Showroom), commandes, prix et contenu activées ; prix revendeur = 50 % du prix de vente ;
  publication automatique des nouveaux produits Shopify. Pas d'accès direct à Faire : tout passe par Shopify
  (pièce vendue → stock 0 + archivage, Faire suit). Les 45 anciennes fiches « Pièce Unique – Size… » sont hors ligne sur Faire.

## Ajouter une pièce (procédure habituelle)
1. Convertir les photos en `.webp` dans `img/`, puis les ajouter à `IMG`.
2. Ajouter l'entrée dans `P` (prénom masculin d'époque comme nom, taille, prix, matières, description FR/EN).
3. Créer le produit Shopify, puis reporter l'identifiant de variante dans `SHOP.vid`.
4. Si la photo de couverture est frappante (foulard bien visible, couleurs fortes, vue de face), l'ajouter à `VEDETTE` à son rang.
5. Vérifier qu'aucune pose identique n'est voisine. Tester, commit, push.

## Reste à compléter avant lancement
- (fait) Délai d’envoi : 3 à 6 jours ouvrés.
- Médiateur de la consommation : CM2C, adhésion du 23/12/2026 (48 € HT, 3 ans) — renouveler avant le 23/12/2029.
- Hébergeur à confirmer (GitHub Pages pour le site, Shopify pour le paiement). Pages légales datées du 23/12/2026 : changer la date à chaque modification. Cookies publicitaires ajoutés un jour → bandeau de consentement obligatoire.
- Récits de La Maison affichés depuis le 23/12/2026 (`SHOW_STORIES` = true). Page Couture complète (vérifiée le 23/12/2026) ; la fiche affiche `mat` quand il est renseigné.
- Presse : lien Entreprendre, dates de 4 parutions papier inconnus (Emile ne les a pas) ; les ajouter si on les retrouve.
- (fait 23/12/2026) Faute sur l'étiquette d'Honoré corrigée dans la photo IMG_HONORE_4.
- Étole Velours & Soie : masquée, brouillon dans Shopify.
