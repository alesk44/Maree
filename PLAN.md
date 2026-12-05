# Plan d’achèvement et de mise en service — Marée Jersey

Mise à jour : 5 décembre 2026. Ce document décrit le candidat local sur la branche de travail, pas un service déjà déployé.

## Produit confirmé

Marée Jersey relie des pêcheurs et des restaurants de Jersey. Les factures des produits circulent directement par e-mail entre les deux entreprises; Marée facture l’abonnement restaurant de 19,99 £ par mois civil complet et les frais de commande applicables sur un relevé mensuel. Le règlement de Marée se fait temporairement par lien Revolut externe, puis est déclaré et vérifié manuellement. Aucun paiement n’est encaissé automatiquement.

## Dépôt et limites de sécurité

- Worktree : C:\Users\User\Documents\ChatGPT\maree\maree-completion-20261201.
- Branche : codex/maree-completion-20261201. Dernier commit actuellement présent : 36cbcb0; les changements de cette étape restent à commiter après vérification.
- Le dépôt distant, Supabase production, Google OAuth réel, messagerie et paiements n’ont pas été contactés.
- Aucun secret n’a été consulté ou affiché. supabase/.temp/ est resté non lu et non ajouté à Git.
- Aucun reset, suppression de conteneur/volume, merge ou déploiement n’a été effectué.

## Environnement local constaté

- Docker Desktop répond (29.10.1), Bun 1.4.5 et Supabase CLI 3.4.0; la CI migrations est maintenant alignée sur Supabase CLI 3.4.0.
- Le stack Docker isolé maree-local-supabase-20261201 est identifié par ses labels, ses ports dédiés 55420–55427 et ses volumes propres.
- PostgreSQL, Auth, Storage, Realtime, Studio, Mailpit, Analytics et les autres services principaux répondent; Vector redémarre et Edge Runtime est arrêté. Ces deux services n’ont pas empêché les migrations ni la suite pgTAP.
- Supabase CLI v3 exige [local_smtp] à la place de [inbucket]. La configuration locale a été adaptée, sans changement de ports.

## Travail intégré au candidat

1. Retrait de l’avertissement preview, des badges et données de démonstration de l’interface; le logo reste dans le produit. Le prototype assistant reste dans docs/work/prototypes/, hors des ressources publiques.
2. Guide utilisateur réel pour inscription, comptes pêcheur/restaurant, commandes, QR, e-mails de facture et paiement manuel.
3. Relevés Revolut montrant le total abonnement + commission + livraison. La déclaration ne confirme jamais seule un paiement; l’administration confirme. Le restaurant peut corriger le mode ou la référence tant que l’admin n’a pas vérifié, avec notification admin et horodatage initial conservé.
4. Sécurité des justificatifs : un propriétaire ne peut insérer que les champs nécessaires; le statut et les champs de revue restent contrôlés par l’administration.
5. Accès admin attribué à l’identifiant Auth seulement quand mareejersey@gmail.com est confirmé. Le rôle professionnel du profil reste distinct.
6. Page légale rendue honnête : elle ne présente pas comme vérifiés une entité, une adresse, des conditions ou une politique de confidentialité qui restent à fournir.
7. Workflow Cloudflare manuel uniquement sur main, gated par les variables de domaine, Auth, e-mail, juridique, admin, migrations et lien de paiement. Le raccourci npm run deploy a été retiré.

## Preuves locales et revues

- bun run lint : réussi.
- bun run test : 7 fichiers, 34 tests réussis, avec URL et clé publique fictives de test; aucun serveur Supabase distant n’est utilisé.
- bun x tsc --noEmit : réussi.
- bun run build : réussi pour Cloudflare Workers, avec avertissements non bloquants de plugin de chemins et de configuration Wrangler.
- supabase migration list a identifié la cible comme locale, 127.0.0.1:55422. supabase migration up a appliqué les quatre migrations en attente sur cette seule cible.
- supabase test db : 14 fichiers, 433 assertions pgTAP réussies.
- Les scénarios de concurrence shell n’ont pas été exécutés : ils écrivent des données de fixtures persistantes et résolvent une URL DB porteuse d’un identifiant via le statut CLI. Ils nécessitent un environnement temporaire sûr avant exécution.
- Quatre relectures indépendantes couvrent sécurité Supabase/RLS, parcours facture/paiement, frontend/livraison et lint/compilation. Leurs synthèses figurent dans docs/work/reports/review-2026-12-05.md.

## Tâches restantes avant lancement réel

| Priorité | Tâche | Dépend de | Sortie attendue |
| --- | --- | --- | --- |
| P0 | Acheter/configurer le domaine et inscrire les URL d’origine/callback Google | Domaine exact | Connexion réelle observée sur le domaine officiel |
| P0 | Vérifier l’historique et le schéma de la base Supabase cible avant toute migration distante | Accès propriétaire et sauvegarde confirmée | Rapport de comparaison et procédure approuvée |
| P0 | Configurer SMTP/Resend et tester les e-mails de vérification/notification | Expéditeur, destinataire et secrets fournisseur configurés | E-mail reçu sur compte de test |
| P0 | Vérifier que le compte Auth voulu est bien mareejersey@gmail.com, puis tester l’accès admin | Propriétaire et compte Auth confirmé | Connexion et espace admin observés |
| P0 | Fournir l’identité juridique, adresse, conditions, confidentialité/conservation et statut GST validés à Jersey | Informations du propriétaire/conseil | Mentions complètes publiables |
| P0 | Vérifier la cible Revolut et sa capacité à recevoir le montant variable du relevé | Propriétaire Revolut | Test hors production ou confirmation documentée |
| P1 | Recette interactive des parcours inscription, login Google/e-mail, demandes pêcheur, administration, réservation, QR, facture e-mail et notification | Stack local stable | Scénarios navigateur consignés |
| P1 | Rejouer les tests de concurrence sans écraser/supprimer de données persistantes | Harness isolé | Deux courses stock/facturation prouvées |
| P1 | Configurer et approuver l’environnement GitHub production puis renseigner les variables de readiness après preuves | P0 terminé | Workflow vérifié sans contournement |
| P2 | Préparer l’office Gmail/factures avec validation humaine | Après lancement, accès et périmètre autorisés | Brouillons/rapprochements revus par humain |

## Décision de lancement

Le candidat passe les vérifications de compilation, unitaires et SQL locales. Il n’est pas prêt à ouvrir le service au public : le domaine, l’auth réelle, le courrier, les informations juridiques et la vérification du lien Revolut restent des blocages. Les variables de readiness du workflow sont des attestations manuelles, non une validation automatique de ces prérequis; les règles de protection effectives de l’environnement GitHub restent à vérifier.
