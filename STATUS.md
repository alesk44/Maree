# Statut de préparation — Marée Jersey

Mise à jour le 16 décembre 2026.

## État vérifié

| Bloc | Statut | Preuve et limite |
| --- | --- | --- |
| Code et fusions | Validé | PR #27 et PR #28 fusionnées sur main. La fusion #28 est `55dc4c06dc239f39bd412fd8c0124f721f70b44c`. |
| CI et contrats SQL | Validé | Cinq workflows verts sur la PR #28. Les suites SQL ont passé 16 fichiers et 522 assertions en environnement isolé. Cela ne remplace pas les essais avec de vrais comptes. |
| Migrations Supabase | Validé | 45 versions étaient présentes avant l’opération. Les 16 migrations manquantes ont été appliquées en une transaction via l’API officielle. Les versions d’origine ont été inscrites dans l’historique avec la transaction. La version générée par l’API est conservée par le marqueur `20261216085535_maree_pending_16_bundle_20261216.sql`. La migration d’index `fisher_cancellation_indemnity_fk_indexes` a ensuite été appliquée via l’API officielle sous la version générée `20261216170255`. L’entrée d’origine `20261216120000` a été ajoutée à l’historique sans réexécuter le DDL; les deux index ont été relus et sont valides et prêts. Le marqueur `20261216170255_fisher_cancellation_indemnity_fk_indexes.sql` conserve l’entrée générée. L’historique distant compte maintenant 64 versions, alignées avec les 64 fichiers locaux. |
| Schéma de traçabilité | Validé | Les cinq clés étrangères vérifiées sont `RESTRICT` et validées. Le contrôle HTTPS canonique est présent. RLS reste activé sur les tables de traçabilité. Les contrôles après migration portaient sur les contraintes, le contrôle HTTPS et RLS. Des suppressions ciblées figurent dans le SQL, certaines uniquement dans des fonctions appelées à l’exécution; aucun inventaire complet des suppressions effectivement exécutées n’a été établi. |
| URL Auth de production | Validé | L’URL principale et l’unique retour autorisé pointent vers le Worker `maree-jersey`. Google, les inscriptions e-mail et la confirmation e-mail sont activés. Aucun parcours OAuth complet n’a encore été testé. |
| Worker public | À redéployer | `https://maree-jersey.alexozo44760.workers.dev` répond, mais sert encore l’ancienne page de démonstration. Le code actuel de main contient l’espace admin protégé. Le workflow de publication doit être lancé après les vérifications restantes. |
| Compte administrateur | À terminer | `mareejersey@gmail.com` est l’adresse désignée. Aucun utilisateur Auth confirmé n’existe encore pour cette adresse et aucun facteur MFA n’est vérifié. |
| Protection mots de passe compromis | À renforcer | Le panneau Supabase affiche le contrôle désactivé. Le projet est sur le plan Free; aucune mise à niveau ni changement de réglage n’a été effectué. |
| E-mails automatiques | Bloquant pour les inscriptions e-mail externes | SMTP personnalisé désactivé. Le service par défaut n’envoie qu’aux adresses membres de l’équipe, est fortement limité et n’est pas destiné à la production; aucun e-mail Auth/alerte n’a été reçu en recette. Les factures s’ouvrent comme brouillons `mailto:`. |
| Conditions commerciales et fiscales | À valider | Le prix de 19,99 £ par mois est enregistré. Le traitement GST, les conditions calendaires de l’abonnement, l’identité juridique et la politique de confidentialité restent à confirmer. |
| Domaine personnalisé | En attente | L’achat est reporté à la demande du propriétaire. Le Worker `workers.dev` reste l’adresse publique jusqu’à l’achat du domaine. |

## Suite de travail

1. Faire créer et confirmer le compte admin, puis activer son MFA.
2. Valider les informations juridiques, la confidentialité, la conservation des données, le statut GST et les conditions exactes de l’abonnement.
3. Configurer puis tester la livraison Auth et notifications avec un expéditeur réel.
4. Vérifier le lien Revolut et son usage pour le relevé variable, sans effectuer de paiement d’essai.
5. Lancer le workflow manuel de production depuis main, puis vérifier l’accueil, les inscriptions, les espaces pêcheur et restaurant, et l’accès admin.
