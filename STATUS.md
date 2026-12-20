# Statut de préparation — Marée Jersey

Mise à jour le 19 décembre 2026. Le statut distingue le code fusionné, les tests exécutés, l’état du service et les réglages à fournir par le propriétaire. Tout élément non re-testé est signalé.

## État vérifié

| Bloc | Statut | Preuve et limite |
| --- | --- | --- |
| Code et PR #31/#32/#34 | Fusionné | PR #31 (sélecteur Google), #32 (workflow gardé + export QR SVG) et #34 (réconciliation bootstrap admin) sont fusionnées. Commit après #34 : `f9ac58522701d95e61dcf70071f3ae4d8154d2e9`. |
| CI sur la fusion #32 | Validé | Sur `cd74dceb`, Verify, Marée CI, Build verification et Database Contract sont verts. Ce résultat valide la CI, pas le déploiement ni la recette utilisateur. |
| CI sur le commit #34 | En cours | Sur `f9ac585`, Verify et builds sont verts; le nouveau Database Contract était encore en cours au dernier contrôle. Le workflow de déploiement a échoué au garde-fou et n’a lancé aucun build/deploy. |
| Correctif admin bootstrap, PR #34 | Fusionné | Migration additive fusionnée dans `main` par squash commit `f9ac585`. Verify, database-tests, database-contract et builds GitHub Actions étaient verts sur la PR; revue statique indépendante positive. Le contrôle externe `Workers Builds: maree-jersey` a échoué sur #33 et #34; causes non examinées. |
| Sélecteur de compte Google | À vérifier en vrai parcours | Le code demande explicitement le sélecteur, mais le test navigateur n’a pas démontré son affichage avec la session Google déjà connectée dans ce navigateur. Déconnexion de l’application effectuée; la recette sur un compte distinct reste à faire. |
| Workflow de production | Bloqué au contrôle de préparation | Run #339 sur `cd74dceb` et run `50558258382` sur `f9ac585` échouent à `Check production configuration` (`MAREE_RELEASE_READY` n’est pas validé). Checkout, installation, tests, build et déploiement sont ignorés. Le nouveau run n’a donc rien publié. Aucune valeur de configuration ni aucun secret n’a été lu. |
| Builds Cloudflare directs | Suspendus | Le 18 décembre, avec l’accord du propriétaire, le réglage Cloudflare `Disable builds` a été activé et vérifié. Le dépôt GitHub `alesk44/Maree` reste lié à `main`; le Worker en ligne n’a pas été modifié par cette action. |
| Variables de build Cloudflare | Aucune configurée | Le panneau Workers Builds indiquait qu’aucune variable de build ni aucun secret n’étaient configurés. Les valeurs de secrets n’ont pas été consultées. La voie de publication prévue est le workflow GitHub contrôlé. |
| État local des outils | Fonctionnels pour les tests; Vector reste dégradé | Docker Desktop est en cours d’exécution. Le Docker CLI a été vérifié en lecture seule depuis une session autorisée; les ports 55421/55422/55423/55425 ont répondu. Bun 1.4.5 fonctionne via son exécutable, même si le shell courant ne résout pas encore `bun` par PATH. Supabase CLI 3.4.0 a servi aux migrations/tests locaux; la dernière nouvelle tentative `migration list --local` n’a pas renvoyé de sortie. Les tests locaux ont néanmoins été exécutés et leur résultat est documenté ci-dessous. Vector redémarre avec code de sortie 0 et 19 redémarrages au dernier relevé; les autres services utiles aux tests DB sont disponibles. |
| Conteneurs et volumes | Inspectés sans nettoyage | Les stacks Compose `maree-local-supabase-20261201`, `maree-rc-test-20261126`, `maree-release-sandbox-20261125` et `maree-jersey` sont actifs. Dans le stack local, DB, Studio, Auth, Realtime, Storage, Kong, Analytics et Mailpit sont sains/en marche; Vector redémarre (code 0, 19 redémarrages au dernier relevé). Aucun conteneur ni volume n’a été supprimé, arrêté ou réinitialisé. |
| Fonctionnalités dans le code | Présentes, E2E non prouvé | Comptes e-mail/Google, demandes pêcheur, catalogue, réservations/RPC, suivi, QR de traçabilité, brouillons e-mail de facture, Revolut manuel et espace admin MFA sont présents dans le dépôt. Leur fonctionnement bout en bout n’est pas certifié par les tests de code seuls. |
| QR et étiquettes | SVG fusionné, scan à faire | Le téléchargement SVG et son test unitaire sont fusionnés; la CI est verte. L’ouverture, l’impression et le scan réel sur téléphone restent à vérifier; le fichier exporté contient le QR, pas une fiche complète du lot. |
| Factures | Limite produit documentée | Chaque entreprise prépare et envoie sa facture depuis son propre e-mail; Marée ouvre un brouillon `mailto:`. Aucun PDF ni état d’envoi n’est produit par l’application. |
| E-mails Auth/notifications | Bloquant recette externe | La configuration précédente documente l’expéditeur Supabase par défaut, non destiné à la production. Les notifications pêcheur utilisent une Edge Function dépendant d’un fournisseur d’e-mail et de sa configuration. Aucun e-mail externe n’a été reçu en recette dans cet audit. |
| Compte admin | À terminer par le propriétaire | `mareejersey@gmail.com` est l’adresse choisie. Le dernier statut documenté indique que le compte Auth confirmé et son facteur MFA n’existent pas encore; non recontrôlé ce tour. |
| Migrations Supabase | Validées en local; distance non modifiée | `main` contient 65 migrations. La base Docker locale enregistre 65 versions jusqu’à `20261219000512`; pgTAP local : 17 fichiers / 524 tests passés. Le projet distant avait 64 versions lors du contrôle en lecture seule du 18 décembre; aucune migration distante n’a été exécutée depuis. La fonction admin distante correspondait déjà au corps attendu. |
| Avis sécurité Supabase | Avertissements suivis | Lecture seule du 18 décembre : 1 avertissement sur `get_public_catch_traceability(p_token)` (RPC `SECURITY DEFINER` accessible à `anon`). Le SQL vérifié ne renvoie que des champs du lot/du pêcheur et le journal autorisé après validation du jeton opaque; accès public par QR voulu. L’advisor signale aussi 24 RPC `SECURITY DEFINER` exécutables par `authenticated`, 4 tables RLS sans policy (accès fermé par défaut) et la protection mots de passe compromis désactivée. Le contrôle précédent avait examiné les vérifications d’identité/rôle/propriété/AAL2; une recette locale complète reste à faire. |
| Conditions commerciales/juridiques | À valider | Abonnement choisi : 19,99 £/mois. GST, période et résiliation, entité/contact exploitant, politique de confidentialité/conservation et conditions contractuelles restent à confirmer. |
| Revolut | Utilisé manuellement, non vérifié | Lien externe fourni par le propriétaire déjà présent dans l’application. Le montant est saisi/réglé hors de l’application et la déclaration est rapprochée manuellement; ni destination/montant variable ni paiement d’essai n’ont été vérifiés ici. |
| Domaine personnalisé | Dernière étape | À acheter après les préparatifs et la recette, à la demande du propriétaire. L’adresse `workers.dev` est le point d’accès provisoire. |

## Suite de travail

1. PR #32 et les vérifications CI requises sont terminées. Lever les blocages propriétaires du compte admin, de l’e-mail, des paramètres commerciaux et de la recette avant de relancer la mise en production gardée.
2. Rétablir un environnement local sain et vérifier le projet Docker dédié avant tout démarrage; ne supprimer ni réinitialiser les volumes existants.
3. Exécuter lint, TypeScript, tests unitaires, build et contrats SQL/RLS sur la révision exacte proposée.
4. Configurer/recetter compte admin confirmé + MFA, OAuth, fournisseur d’e-mail, notifications et parcours pêcheur/restaurant.
5. Vérifier en CI le nouvel export QR SVG, puis ouvrir et imprimer le fichier et le scanner sur téléphone.
6. Valider les conditions légales, GST, abonnement et procédure Revolut avec les informations réelles du propriétaire.
7. Marquer chaque contrôle de publication seulement avec une preuve; lancer et vérifier le déploiement gardé après levée des blocages.
8. Acheter et raccorder le domaine personnalisé en dernier, puis vérifier les URLs OAuth et refaire une recette.

