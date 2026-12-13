# Revue de préparation des migrations — Marée Jersey

Date : 13 décembre 2026. Revue statique des migrations locales et requêtes de comptage en lecture seule sur le projet officiel. Aucune migration distante, donnée individuelle, clé ou secret n’a été consulté.

## État du schéma et de l’historique

- L’historique distant s’arrête à `20261103220545`; quatorze versions locales sont absentes de l’historique distant.
- Le schéma distant a été comparé par métadonnées : deux tables et trois colonnes ajoutées localement sont absentes côté distant.
- Les versions `20261103160000`, `20261103170000` et `20261103180000` sont antérieures à une version déjà appliquée à distance. Le CLI 3.4.0 expose `migration up --include-all` pour appliquer les versions absentes; la chaîne locale complète a passé les tests CI à partir d’une base fraîche, mais le comportement sur l’historique décalé distant n’a pas été simulé sur clone.
- `20261103180000` crée six index sans `CONCURRENTLY`; aucun temps de verrouillage distant n’a été mesuré.

## Contrôles de données agrégés

Requête read-only limitée à des booléens/comptages, sans lignes individuelles :

| Contrôle | Résultat |
| --- | ---: |
| Commandes annulées approuvées avec pénalité positive | 0 |
| Factures Marée déclarées payées sans méthode ou référence | 0 |
| Compte Auth `mareejersey@gmail.com` existant | Non |
| Ce compte confirmé et allowlisté admin | Non |
| Ancienne identité admin codée en dur toujours présente dans l’allowlist/Auth | Oui |
| Facteur MFA vérifié sur cette ancienne identité admin | Non |

Ces comptages écartent, au moment de la vérification, les deux cas de reprise de données signalés par la revue statique. Ils ne prouvent pas qu’une sauvegarde complète/restaurable existe.

## Points à corriger / confirmer avant mise en service

1. Le RPC de validation admin des factures Marée vérifiait `status='declared_paid'` sans exiger méthode et référence. Le candidat local ajoute maintenant ce garde transactionnel dans `20261213160001`; les contrats couvrent refus, état inchangé, correction par le restaurant et validation ultérieure. Le patch final a passé les workflows CI « Supabase migration tests » et « Database Contract » sur base fraîche, commit `2b28f70`.
2. `20261204233722_bootstrap_admin_by_verified_email.sql` est désormais un no-op compatible avec l’historique local déjà appliqué. Le bootstrap effectif est dans `20261213160001`, après l’autorisation AAL2 : il conserve l’ancienne allowlist tant que le Gmail n’est pas confirmé, ajoute le nouveau compte puis retire l’UUID historique uniquement après confirmation. L’ancienne identité actuelle n’a pas de facteur MFA vérifié; l’AAL2 la bloque jusqu’à enrôlement. Le compte Gmail demandé n’existe pas encore; il doit être créé et confirmé pour ouvrir le nouvel accès admin.
3. Le backfill d’indemnités n’est pas nécessaire d’après le comptage actuel (zéro annulation avec pénalité positive), mais toute modification ultérieure de cet état devra être reconciliée avant migration.
4. Le stack local a déjà enregistré la première version de `20261213160001`. Ne pas le réinitialiser pour valider la correction; la source finale a été contrôlée par les workflows CI à base fraîche. Le résultat local 15/508 précède les six assertions bootstrap ajoutées (plan actuel 15/514).
5. Aucune procédure de sauvegarde restaurable n’a été vérifiée. Elle reste à confirmer avant changement distant.

## Conclusion

La version précédente de la chaîne SQL passe les tests locaux/CI connus et les deux comptages de reprise sont à zéro; le patch final (15 fichiers / 514 assertions prévues) passe la CI fraîche. La mise en production Supabase reste bloquée par la création/confirmation du compte propriétaire, l’activation MFA, la réconciliation de l’historique et l’absence de preuve d’une sauvegarde restaurable. Le rapport ne contient aucune donnée individuelle.
