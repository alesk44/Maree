# Plan de préparation commerciale — Marée Jersey

Mise à jour : 18 décembre 2026. Source : dépôt GitHub `alesk44/Maree`, branche `main`, commit `5bfcf8555a1f9f288fee3cf2d71d39aa0fd574eb`, plus contrôles locaux et Cloudflare explicités ci-dessous. Ce plan ne prétend pas que l’application est prête à vendre ni qu’un déploiement a eu lieu.

## État actuel observé

- Le produit contient les parcours de comptes e-mail/Google, demande de vérification pêcheur, catalogue, réservation, suivi, QR public, brouillons de facture par e-mail, déclaration Revolut manuelle et administration protégée par MFA.
- Le correctif Google `prompt=select_account` est fusionné dans PR #31 et les contrôles CI du commit de fusion sont verts. Le sélecteur de comptes n’a pas été démontré dans le parcours navigateur réel; le test du dépôt porte sur la construction de la requête.
- Le QR de traçabilité s’affiche et son lien se copie. La branche de préparation ajoute un téléchargement du QR en SVG avec test unitaire; CI et scan/impression réelle sont en attente. Le fichier contient le QR uniquement, pas une fiche complète de lot.
- Les entreprises se transmettent leurs factures par leurs propres e-mails; Marée ouvre seulement un brouillon. Marée ne produit pas de facture PDF et ne trace pas son envoi.
- Le lien Revolut reste externe, au montant variable réglé manuellement; l’admin fait le rapprochement.
- L’espace admin demande AAL2/TOTP. L’adresse propriétaire choisie est `mareejersey@gmail.com`; le dernier statut indique que le compte confirmé et le MFA ne sont pas encore configurés.
- Le workflow #338 a échoué sur le premier contrôle de mise en service avant tests/build/déploiement. La dernière version en ligne n’a pas été remplacée.
- Avec l’accord du propriétaire, Cloudflare `Disable builds` est activé; le dépôt reste connecté mais les publications Cloudflare directes depuis `main` sont suspendues. Aucun secret n’a été lu. Aucune variable/secrète de build Cloudflare n’était configurée.
- Localement, Docker CLI 29.10.1 est présent, mais le contrôle de Docker/WSL a renvoyé un refus d’accès. Bun et Supabase CLI ne sont pas dans le PATH. Aucun test local n’a été exécuté ce tour.
- Contrôle Supabase en lecture seule du 18 décembre : projet `maree-jersey` `ACTIVE_HEALTHY` en `eu-west-2`; les 64 versions distantes correspondent exactement aux 64 fichiers de migration de `main`, dernière version `20261216170255`. Aucune migration ni requête SQL d’écriture n’a été exécutée ce tour.

## Tâches et dépendances

| # | Tâche | Dépendance | Critère vérifiable |
| --- | --- | --- | --- |
| 1 | Sécuriser le déploiement de production | Pause Cloudflare effective; PR #32 revue et CI verte | Les PR ne déploient pas. Chaque push `main` déclenche les garde-fous, puis tests/build et publication si tous les contrôles passent; la voie Cloudflare directe demeure suspendue. |
| 2 | Restaurer l’environnement local | Accès Docker/WSL, Bun et Supabase CLI; identifier le stack exact | Conteneurs/volumes du projet local identifiés et sains; aucune suppression/réinitialisation; CLI montre la cible locale. |
| 3 | Exécuter la vérification technique | Checkout exact de la branche candidate | Vérifié par CI sur `fec8bd2`: lint, TypeScript, build, tests unitaires et Database Contract local verts. La recette utilisateur réelle reste distincte. |
| 4 | Compléter compte et connexion | Compte owner confirmé, MFA configuré, OAuth pour l’origine publiée | E-mail/Google testés; choix d’un autre compte visible; accès admin refusé sans AAL2 et accordé avec AAL2. |
| 5 | Rendre les notifications e-mail opérationnelles | Choix/configuration du fournisseur par le propriétaire | Notifications d’inscription réellement reçues et erreurs de livraison compréhensibles; aucun secret partagé dans le chat. |
| 6 | Valider l’export QR et les parcours opérationnels | Étapes 3–5; CI de la branche | Téléchargement SVG testé, fichier imprimé/scanné sur téléphone; publication d’un lot réel, réservation, suivi et annulation testés avec deux comptes contrôlés. |
| 7 | Valider facturation et revenus | Décisions légales et commerciales du propriétaire | Confirmer £19.99/mois, période/résiliation, frais, GST, entité et mentions légales; tester la procédure Revolut sans paiement de test. |
| 8 | Déployer une version commercialisable | 1–7; contrôles GitHub renseignés selon preuves | Tous les indicateurs readiness conformes; workflow gardé vert; page live, connexions, commandes, QR et notifications recettés. |
| 9 | Acheter et raccorder le domaine | Étape 8 terminée, choix et budget confirmés par le propriétaire | Achat du domaine, DNS, origine Auth/Google actualisée et nouvelle recette en ligne. C’est la dernière étape. |

## Informations dont l’application a encore besoin

L’adresse admin et le MFA doivent être activés par le propriétaire. Le responsable et l’adresse légale, les coordonnées de contact, les règles de conservation et de confidentialité, le traitement GST, les conditions exactes d’abonnement/résiliation, l’émetteur des notifications et les critères d’approbation des pêcheurs doivent venir de décisions ou données réelles. Les indicateurs GitHub `MAREE_*_READY` ne peuvent pas remplacer ces preuves.

## Preuves et limites

Le commit #31 et ses workflows verts sont vérifiés dans GitHub. Le statut Supabase et l’ensemble des versions de migration ont été comparés en lecture seule. Le candidat #32 passe lint, typecheck, build, tests unitaires et contrats SQL locaux dans GitHub; son contrôle Workers Builds externe reste en échec pendant la suspension volontaire. L’échec #338 est survenu avant tests/build/deploy. Les parcours utilisateurs réels n’ont pas encore été exécutés; aucun résultat vert n’est inventé. Le domaine reste reporté à la dernière étape.
