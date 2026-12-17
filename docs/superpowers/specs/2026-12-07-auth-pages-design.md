# Comptes obligatoires, connexion et déconnexion — design court

## Intention

Rendre l’authentification trouvable depuis n’importe quelle page et empêcher
toute leçon d’être jouée sans compte. Le joueur doit pouvoir créer son compte,
se connecter, se déconnecter et revenir à sa progression sans connaître une URL.

## Règle métier

- Un compte (e-mail + mot de passe) est obligatoire pour ouvrir la carte, une
  leçon, une tentative ou un duel.
- Aucun profil invité n’est créé automatiquement. `GET /api/session` renvoie
  `{ player: null }` quand aucune session valide n’existe.
- Le layout `/app`, la carte, les leçons, les tentatives et les duels vérifient
  le compte côté serveur. Une requête sans compte reçoit `401`.
- Les inscriptions sont limitées par adresse IP et l’adresse e-mail est unique.

## Portée

- `/inscription` : e-mail, mot de passe et confirmation.
- `/connexion` : e-mail + mot de passe, avec redirection vers la page demandée.
- `/deconnexion` : confirmation explicite, puis déconnexion via
  `POST /api/account/logout` et retour à l’accueil.
- Liens visibles :
  - en-tête et pied de page de la landing : « Se connecter » / « Créer un compte » ;
  - HUD : la tuile mène au profil et un lien « Déconnexion » apparaît ;
  - `/app/profile` : boutons « Reprendre la carte » et « Se déconnecter ».
- Les formulaires sont extraits dans des composants partagés pour éviter deux
  implémentations divergentes.

## Hors portée

- Pas de réinitialisation de mot de passe, pas de vérification d’adresse, pas de
  fournisseur OAuth.
- Pas de nouvelle dépendance.

## Approches

1. **Pages dédiées + composants partagés (retenue).** URL explicites, liens
   clairs, logique unique. Coût : trois routes et une extraction de formulaire.
2. **Ancres sur `/app/profile`.** Moins de code, mais le problème de
   découvrabilité reste et l’URL ne dit pas « connexion ».
3. **Fenêtre modale.** Plus de travail d’accessibilité (focus, échappement,
   restauration) sans bénéfice ici.

## Décisions

- La déconnexion reste une action POST : `/deconnexion` affiche un bouton, elle
  ne déconnecte pas sur un simple GET.
- Après déconnexion, retour à `/` ; aucune session de remplacement n’est créée.
- Le cookie signé s’appelle `pq_session` et ne contient que l’identifiant du
  compte. Les messages d’erreur et le rate limiting restent inchangés.
- Cibles ≥ 44 px, libellés associés, aucun mouvement ajouté.

## Vérification

`tsc`, `lint`, `npm test`, `npm run build`, puis parcours navigateur :
visiteur → `/inscription` → carte → leçon → `/deconnexion` → visiteur.
