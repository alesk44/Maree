# Plan d’achèvement et de préparation au lancement — Marée Jersey

## Addendum de cadrage — 4 décembre 2026

Le propriétaire confirme que le produit visé est le service réel, sans preview ni espace de démonstration. Tout faux profil, lot fictif ou mode qui désactive inscription/commandes doit disparaître de l’interface livrée. Les fixtures synthétiques restent permises dans les tests isolés seulement. L’audit statique ci-dessous repère encore des composants preview dans le code : ils ne sont pas réputés retirés.

Le propriétaire a fourni le lien Revolut Pro `http://revolut.me/alexanmbso` pour les paiements Marée provisoires. Il doit être présenté comme un lien externe de paiement manuel tant que son URL finale, son montant, son caractère récurrent et sa confirmation automatique n’ont pas été validés. Aucun paiement n’a été essayé. Les factures entre restaurants et pêcheurs restent échangées directement par e-mail; aucun paiement produit n’est encaissé par Marée.

Le compte Gmail d’administration désigné est `mareejersey@gmail.com`. Cela identifie le compte demandé, mais ne prouve pas qu’il existe dans Supabase Auth ni qu’il a actuellement le rôle admin. Il faudra le provisionner par une procédure contrôlée après confirmation du domaine et du compte d’authentification, sans rôle auto-attribué à l’inscription.

Le domaine est prévu pour mardi 8 décembre 2026; le nom exact n’est pas encore fourni. L’URL Google OAuth, l’URL de retour, l’expéditeur de notifications, les coordonnées et mentions légales devront être configurés/complétés pour ce domaine. L’office d’agents pour trier Gmail et factures est une phase post-lancement demandée par le propriétaire; il devra préparer des brouillons et rapprochements avec validation humaine avant envoi ou enregistrement d’un paiement.

Trois spécialistes ont été mandatés en lecture seule pour la vérification indépendante : parcours métier, sécurité/Supabase, interface/livraison. Leurs résultats n’ont pas encore été reçus.

État établi le 1 décembre 2026 à partir du dépôt local. Ce document décrit les constats de l’audit, pas des tests déjà réussis.

## Référence auditée

- Worktree source : `logo-preview-worktree`, branche `codex/maree-auth-copy-20261126`, commit `b4a63527555c1110aa96c8af46478a898463b970`.
- Au dernier contrôle local, l’arbre suivi de ce worktree correspondait à `origin/main` local (`git diff --quiet origin/main HEAD`); cela ne confirme pas l’état actuel du dépôt distant. Aucune récupération distante n’a été faite pendant cet audit.
- Un dossier `supabase/.temp/` non suivi est présent dans le worktree source. Son contenu n’a pas été consulté ni copié. Le travail se poursuit dans un nouveau worktree propre, branche `codex/maree-completion-20261201`, au même commit.
- Aucune suite de tests, compilation, migration ou déploiement n’a été exécutée pendant l’audit. Aucun fichier source n’a été modifié.

## État technique constaté

- Application : TanStack Start, React, TypeScript, Tailwind ; Supabase Auth/Postgres/Storage/Realtime ; Bun ; build Nitro/Cloudflare Workers.
- La marque Marée Jersey est déjà affichée dans la navigation avec `public/maree-jersey-logo.png`.
- Le dépôt contient 54 migrations, 14 contrats pgTAP SQL et deux tests de concurrence shell. Il contient sept fichiers de tests TypeScript/Vitest. Le schéma local cible PostgreSQL 17.
- La configuration locale Supabase utilise actuellement `project_id = "maree-jersey"` et les ports Supabase par défaut. Des stacks portant déjà ce nom et d’autres noms de test sont présentes dans Docker ; les ports 54321–54327 sont donc déjà utilisés. Il faut choisir un identifiant **et des ports distincts** avant tout `supabase start` ou `db reset` local.
- Docker Desktop répond en versions client/serveur 29.10.1 ; la distribution WSL Docker Desktop est démarrée. Bun 1.4.5 est disponible dans `_tools`; Supabase CLI local 3.4.0 dans `_tools`. Les workflows CI épinglent Bun 1.4.5 et Supabase CLI 3.0.0 : cette différence doit être prise en compte dans la recette.
- Le dernier inventaire Docker montre plusieurs environnements Supabase préexistants. `maree-jersey` a une base et plusieurs services sains, mais son Edge Runtime et Vector sont arrêtés ; `maree-release-sandbox-20261125` a son Edge Runtime arrêté ; `maree-rc-test-20261126` a sa base et Mailpit sains. Aucun conteneur ni volume n’a été touché.
- `AGENTS.md` impose le fournisseur et dictionnaire de langue partagés, le SSR en anglais et la restauration de langue après hydratation.

## Fonctionnalités présentes d’après le code (à valider en exécution)

- Inscription/connexion e-mail-mot de passe, réinitialisation, mise à jour du profil, OAuth Google et retour vers l’origine courante. Le texte d’inscription est neutre. La migration de base attribue initialement le rôle `restaurant`; un pêcheur doit demander le rôle professionnel et être validé par un processus de confiance.
- Catalogue partagé, réservations transactionnelles, gestion des lots et des commandes, annulation, traces de commande et contrats RLS/stock concurrent.
- Factures produits préparées en brouillon `mailto:` vers l’adresse professionnelle enregistrée. L’utilisateur doit vérifier l’adresse, joindre sa facture et envoyer lui-même le courriel. Les règlements pêcheur–restaurant restent externes à la plateforme.
- Abonnement Marée de 19,99 £ par mois comme valeur par défaut de la migration, avec relevés mensuels et déclaration/vérification manuelle d’un paiement externe. Le lien Revolut Pro fourni doit encore être validé et intégré comme lien externe manuel; aucun webhook ni encaissement automatique n’est vérifié.
- QR privé/public de traçabilité, scanner, partage par jeton révocable et références externes marquées non vérifiées.
- Centre de notifications persistant avec Realtime. Les Edge Functions d’e-mail de vérification attendent des secrets serveur et un expéditeur/destinataire configurés ; aucun envoi d’e-mail n’a été testé.
- L’espace `/admin` existe et vérifie un rôle d’administration côté Supabase. `mareejersey@gmail.com` est le compte demandé par le propriétaire, mais sa présence dans Supabase Auth et son rôle admin restent à vérifier.
- Le bandeau de prévisualisation identifie les profils et lots fictifs. `public/assistant/` est toutefois un prototype accessible sans authentification, signale que son moteur IA est absent et simule explicitement une réponse préparée ; il ne doit pas être présenté comme une fonction opérationnelle.

## Écarts et risques avant démonstration ou lancement

1. **Reconstruction locale isolée** : la configuration actuelle pointe vers le projet Docker existant et ses ports sont occupés. Sans identifiant et ports neufs, les commandes locales risqueraient de réutiliser une base existante.
2. **Validation runtime** : les fonctionnalités ci-dessus ont été inspectées dans les sources mais pas jouées dans cette session. La dernière preuve écrite de `roadmap.md` est datée du 2 novembre et ne prouve pas l’état du commit courant.
3. **Authentification et rôles** : le parcours Google, la confirmation e-mail, le rôle pêcheur approuvé et l’accès administrateur ont besoin d’essais distincts. Ne jamais attribuer un rôle par une saisie utilisateur libre.
4. **Courriels** : `mailto:` prépare un brouillon, il n’envoie rien. Les notifications d’administration dépendent d’une configuration fournisseur d’e-mail côté serveur.
5. **Surface preview** : le propriétaire ne veut plus de preview. Retirer les bannières, badges, données fictives, QR de démonstration et voies qui simulent des comptes/actions. Garder uniquement des fixtures dans les tests. Le catalogue réel doit refléter les données réellement publiées.
6. **Prototype assistant** : sa route statique publique est inachevée et sans contrôle d’accès ; ne pas l’inclure dans la surface de la maquette présentée comme fonctionnelle avant de la retirer de la sortie publique ou de la connecter réellement.
7. **Commercial et juridique** : les mentions légales indiquent un brouillon. L’identité, les coordonnées, la politique de confidentialité/conservation et la validation GST/règles de Jersey ne peuvent pas être inventées par l’équipe de développement.
8. **Documentation** : README et feuille de route conservent des branches, PR, comptes de migrations, dates et validations antérieures qui ne correspondent pas au commit audité.

## Tâches ordonnées et dépendances

| ID | Travail | Dépend de | Critère de sortie |
| --- | --- | --- | --- |
| 0 | Audit local, inventaire Docker/outils, cartographie du code et des risques | — | Faits et limites consignés ; aucune donnée `.temp` lue ; aucun conteneur/volume modifié |
| 1 | Publier ce plan, `STATUS.md` et `QUESTIONS.md` sur le worktree isolé | 0 | Diff relu, documents commités avant toute modification applicative |
| 2 | Préparer Supabase local avec identifiant et ports neufs, sans rattachement distant | 1 | Seul le nouveau projet Docker est créé ; preuves des ports, project ID et volumes isolés |
| 3 | Rejouer les 54 migrations et contrats SQL/concurrence en local | 2 | `db reset` et contrats réussis sur le nouveau projet seulement ; écarts corrigés puis revalidés |
| 4 | Installer depuis le lockfile, puis build, TypeScript, lint et suite Vitest | 1 | Commandes complètes avec codes de sortie enregistrés ; défauts corrigés et retestés |
| 5 | Valider auth, rôle pêcheur sur demande, espace admin, notifications/RLS | 3, 4 | Scénarios anonyme/restaurant/pêcheur/admin avec comptes locaux dédiés ; aucune notification externe envoyée |
| 6 | Valider réservation, dernier stock, transitions, annulation, relevés, abonnement £19,99 et brouillon de facture | 3, 4 | Totaux figés cohérents, courriel adressé au contact du compte, paiements en ligne toujours désactivés |
| 7 | Valider génération/scan/révocation QR et affichage public de traçabilité | 3, 4 | Lot de test local seulement, URL et révocation vérifiées, avertissement sur code externe non vérifié |
| 8 | Retirer tout mode preview/démo et prototype inachevé ; documenter le service réel | 4–7 | Aucune donnée fictive ni action simulée dans l’interface livrée ; fixtures réservées aux tests ; lancement local documenté |
| 9 | Revue indépendante par bloc et corrections | 3–8 | Chaque auteur fournit ses preuves ; un relecteur distinct cherche les cas limites et reteste chaque correction, trois cycles maximum |
| 10 | Recette finale par un testeur distinct et rapport de mise en service | 9 | Build, tests automatisés et parcours utilisateur rejoués ; preuves, limites et tâches propriétaire publiées dans `STATUS.md` |

## Blocs d’exécution et fichiers autorisés

Chaque auteur reçoit un brief sous `docs/work/briefs/`, n’édite que les fichiers listés et dépose son rapport dans son fichier propre sous `docs/work/reports/`. Les agents ne modifient pas `PLAN.md`, `STATUS.md`, `QUESTIONS.md` ni le même fichier qu’un autre auteur.

| Bloc | Fichiers modifiables | Critère spécifique |
| --- | --- | --- |
| Surface de démo et données factices | `public/assistant/**`, `src/lib/store.ts` (après recherche de références), `src/test/assistant-service-worker.test.ts`, `docs/work/prototypes/assistant/**`, son propre rapport | Le prototype assistant ne se retrouve pas dans le build public ; les anciennes données de démonstration ne peuvent pas alimenter les comptes réels ; l’avertissement preview et le logo restent présents. |
| Supabase local, migrations, sécurité, facturation SQL | `supabase/config.toml`, `supabase/migrations/**` (uniquement si un défaut est reproduit), `supabase/tests/**`, son propre rapport | Stack séparée par project ID et ports dédiés ; reconstruction et tests locaux reproductibles ; aucun autre projet Docker modifié. |
| Parcours de compte et de marché | `src/routes/connexion.tsx`, `src/routes/verification.tsx`, `src/routes/restaurant.tsx`, `src/routes/espace-pecheur.tsx`, `src/routes/admin.tsx`, `src/components/notification-center.tsx`, `src/lib/shared-market.ts`, `src/lib/invoice-email.ts`, `src/lib/translations.ts`, nouveaux tests sous `src/lib/`, son propre rapport | Parcours et messages sûrs pour les deux professions ; pas d’élévation de rôle autonome, pas d’encaissement ; adresses de facturation, montant, stock et erreurs vérifiés par tests ciblés. |

### Contrôle préalable des chevauchements et dépendances

| Vérification | Résultat avant exécution |
| --- | --- |
| Surface de démo ↔ Supabase | Aucun fichier commun ; seul l’état final du build les relie, donc intégrer les deux avant la recette. |
| Surface de démo ↔ parcours de compte/marché | Aucun fichier commun ; la surface n’édite pas le bandeau root ni les routes métier. |
| Supabase ↔ parcours de compte/marché | Aucun fichier commun ; la recette utilisateur complète attend d’abord le projet local prêt. |
| Surface de démo, cohérence interne | Déplacer l’artefact statique vers `docs/work/prototypes/assistant/` ou le retirer ; adapter le test existant pour vérifier qu’il n’est plus public ; ne supprimer aucun test. |
| Supabase, cohérence interne | N’utiliser que le project ID et les ports neufs de cette recette ; vérifier les scripts de concurrence pour les ports codés en dur ; ne pas lier à un projet distant. |
| Parcours de compte/marché, cohérence interne | Les nouveaux comptes pêcheurs demandent une vérification ; les tests OAuth ne doivent pas contacter Google ; les factures ouvrent un brouillon sans pièce jointe/envoi automatique. |

### Rulings de cadrage

- Ruling remplacé le 4 décembre : aucun mode preview ni faux profil/lot dans l’interface officielle; les fixtures synthétiques sont réservées aux tests isolés.
- Ruling: sortir le prototype assistant de l’espace public et garder son code hors du dossier `public` — il est public sans authentification et n’a pas de moteur ; coût si erroné : cette page de démonstration ne sera plus accessible à la présentation.
- Ruling: réserver un identifiant et des ports Supabase locaux dédiés sur la branche de travail — les ports et volumes par défaut sont déjà utilisés ; coût si erroné : l’application locale devra utiliser l’URL générée pour cette recette plutôt que les ports habituels.

## Contraintes globales des auteurs et relecteurs

- Lire `AGENTS.md` et le brief assigné. Écrire un rapport, lancer les vérifications de son périmètre, faire un auto-contrôle du diff et commiter le bloc terminé.
- Ne jamais lire, imprimer, copier ni commiter de secrets. Ne pas lire le contenu de `supabase/.temp/` dans le worktree source.
- Pendant la revue et les tests locaux, ne pas contacter Supabase distant, Google OAuth réel, Resend ou une autre messagerie. Les changements distants et le déploiement appartiennent à la phase de mise en service déjà autorisée par le propriétaire, après réussite des tests isolés, revues indépendantes, vérification de l’historique des migrations et configuration du domaine.
- Ne pas supprimer de test pour obtenir un succès. Jusqu’à trois cycles auteur/relecteur sont prévus par bloc ; un résultat non exécuté reste marqué « non vérifié ».
- Toutes les références UI et données de démo passent par le fournisseur et le dictionnaire de langue partagés ; conserver le SSR anglais et restaurer la langue sauvegardée après hydratation.

## Stratégie d’isolement locale

- Garder les stacks et volumes existants intacts.
- Avant de démarrer Supabase, utiliser un `project_id` propre à cette recette et des ports hôte non utilisés (la plage par défaut est déjà occupée). Ne pas lancer `supabase db reset` depuis un des worktrees existants.
- Ne pas exécuter `supabase link`, `db push`, une migration distante ou une commande de déploiement pendant la recette locale.
- Créer uniquement des comptes et données synthétiques dans le nouveau projet ; garder l’e-mail sortant neutralisé/Mailpit.
- Utiliser le code client public local sans afficher de clé. Ne lire aucune valeur `.env`, de secret OAuth ou de secret Edge Function.

## Critères de recette et limites de livraison

- Vérifications locales prévues : `bun run build`, `bunx tsc --noEmit`, `bun run lint`, `bun run test`, `supabase db reset` isolé, `supabase test db` isolé et les deux scripts de concurrence.
- Le parcours Google réel dépend du fournisseur OAuth et de ses URL autorisées ; le code et les URL peuvent être contrôlés localement, mais aucune connexion externe ne sera déclarée réussie sans l’avoir observée.
- La production commerciale reste conditionnée par l’identité administratrice à provisionner, les coordonnées légales réelles, la configuration de l’expéditeur/recipient e-mail et les validations Jersey/GST. Ce travail prépare et vérifie un candidat ; les validations externes seront listées explicitement au rapport.
- Avant toute migration distante : rejouer les migrations sur le stack isolé, comparer le registre et le schéma cible, confirmer la branche/commit, puis effectuer uniquement le rollout prévu avec les secrets déjà enregistrés chez les fournisseurs. L’autorisation générale de mise en production a été donnée par le propriétaire ; ces prérequis techniques restent à satisfaire.
