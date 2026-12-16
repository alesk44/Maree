# Statut de préparation — Marée Jersey

Mise à jour le 16 décembre 2026.

## État vérifié

| Bloc | Statut | Preuve et limite |
| --- | --- | --- |
| Code et fusions | Validé | PR #27, #28, #30 et #29 fusionnées sur main. PR #28 : `55dc4c06dc239f39bd412fd8c0124f721f70b44c`; PR #30 : `3903bd841f5ad3abfdd05bf9abbbad9d0f95e426`; PR #29 : `ac1f84d88cda568ab26f64239b305d796f832c88`. |
| CI et contrats SQL | Validé | PR #28, #29 et #30 : cinq workflows CI verts chacune; PR #28 a passé 16 fichiers et 522 assertions SQL. Le push post-merge de #29 a passé Marée CI, Build verification, Verify et Database Contract. Les parcours réels Google, SMTP et admin ne sont pas couverts. |
| Migrations Supabase | Validé | 45 versions étaient présentes avant l’opération. Les 16 migrations manquantes ont été appliquées en une transaction via l’API officielle. Les versions d’origine ont été inscrites dans l’historique avec la transaction. La version générée par l’API est conservée par le marqueur `20261216085535_maree_pending_16_bundle_20261216.sql`. La migration d’index `fisher_cancellation_indemnity_fk_indexes` a ensuite été appliquée via l’API officielle sous la version générée `20261216170255`. L’entrée d’origine `20261216120000` a été ajoutée à l’historique sans réexécuter le DDL; les deux index ont été relus et sont valides et prêts. Le marqueur `20261216170255_fisher_cancellation_indemnity_fk_indexes.sql` conserve l’entrée générée. L’historique distant compte maintenant 64 versions, alignées avec les 64 fichiers locaux. |
| Schéma de traçabilité | Validé | Les cinq clés étrangères vérifiées sont `RESTRICT` et validées. Le contrôle HTTPS canonique est présent. RLS reste activé sur les tables de traçabilité. Les contrôles après migration portaient sur les contraintes, le contrôle HTTPS et RLS. Des suppressions ciblées figurent dans le SQL, certaines uniquement dans des fonctions appelées à l’exécution; aucun inventaire complet des suppressions effectivement exécutées n’a été établi. |
| URL Auth de production | Validé | L’URL principale et l’unique retour autorisé pointent vers le Worker `maree-jersey`. Google, les inscriptions e-mail et la confirmation e-mail sont activés. Aucun parcours OAuth complet n’a encore été testé. |
| Worker public | À redéployer | `https://maree-jersey.alexozo44760.workers.dev` répond, mais sert encore l’ancienne page de démonstration. Le code actuel de main contient l’espace admin protégé. Le workflow de publication doit être lancé après les vérifications restantes. |
| Compte administrateur | À terminer | `mareejersey@gmail.com` est l’adresse désignée. Aucun utilisateur Auth confirmé n’existe encore pour cette adresse et aucun facteur MFA n’est vérifié. |
| Protection mots de passe compromis | À renforcer | Le panneau Supabase affiche le contrôle désactivé. Le projet est sur le plan Free; aucune mise à niveau ni changement de réglage n’a été effectué. |
| Revue des avis de sécurité | Revue terminée | Les 24 entrées advisor correspondent à 22 fonctions `SECURITY DEFINER`; aucune n’est accordée à `PUBLIC`. Les contrôles identité, rôle, propriété ou AAL2 sont présents. L’accès `anon` au QR public est intentionnel par jeton bearer; les quatre tables RLS sans policy restent protégées par leurs ACL. Le droit `service_role` supplémentaire sur `reserve_catch` reste à confirmer. |
| E-mails automatiques | Bloquant pour les inscriptions e-mail externes | SMTP personnalisé désactivé. Le service par défaut n’envoie qu’aux adresses membres de l’équipe, est fortement limité et n’est pas destiné à la production; aucun e-mail Auth/alerte n’a été reçu en recette. Les factures s’ouvrent comme brouillons `mailto:`. |
| Conditions commerciales et fiscales | À valider | Le prix de 19,99 £ par mois est enregistré. Le traitement GST, les conditions calendaires de l’abonnement, l’identité juridique et la politique de confidentialité restent à confirmer. |
| Lien Revolut | Non vérifié | Le lien fourni est enregistré dans le code; sa destination et son fonctionnement pour un montant variable n’ont pas été confirmés. Aucun paiement n’a été effectué. |
| Domaine personnalisé | Reporté, non bloquant | L’achat est reporté à la demande du propriétaire. Le workflow accepte `workers.dev` avec le callback Supabase vérifié; aucun domaine personnalisé n’est requis pour publier. |

## Suite de travail

1. Faire créer et confirmer le compte admin, puis activer son MFA.
2. Valider les informations juridiques, la confidentialité, la conservation des données, le statut GST et les conditions exactes de l’abonnement.
3. Configurer puis tester la livraison Auth et notifications avec un expéditeur réel.
4. Vérifier le lien Revolut et son usage pour le relevé variable, sans effectuer de paiement d’essai.
5. Lancer le workflow manuel de production depuis main, puis vérifier l’accueil, les inscriptions, les espaces pêcheur et restaurant, et l’accès admin.
