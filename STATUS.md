# Statut de préparation — Marée Jersey

Mise à jour le 21 décembre 2026. Ce tableau sépare le code fusionné, les tests, l’état public et les actions qui nécessitent le propriétaire.

## État vérifié

| Bloc | Statut | Preuve et limite |
| --- | --- | --- |
| Code et PR #37 | Fusionné | La révision applicative a été fusionnée par le commit 7d214f5b. Le suivi documentaire est ensuite passé à main dans la PR #38, commit 444a8a23. Le code MFA propose l’enrôlement TOTP, le choix du facteur vérifié, un retour interne vers /admin et une garde contre les réponses de session périmées. |
| Revue indépendante | Validé | L’agent relecteur n’a relevé aucun problème restant dans les fichiers modifiés. Revue statique; pas de test navigateur OAuth en direct. |
| CI PR #37 | Validé | Build verification, Marée CI, Verify et Database Contract ont tous terminé avec succès. |
| CI après fusion | Validé | Runs #783 Build verification, #1301 Marée CI, #1792 Verify et #692 Database Contract réussis sur 7d214f5b. Le contrat DB a utilisé le stack isolé du runner CI. |
| Déploiement production | Bloqué au contrôle de configuration | Run #343 terminé en échec à Check production configuration. Checkout, tests, build et Deploy production Worker ont été ignorés. Aucun déploiement n’a eu lieu. Aucune valeur de secret ou variable de préparation n’a été lue. |
| Vérifications locales de cette session | Non exécutées | Les dépendances étaient absentes du worktree; aucun test/build/lint local n’a été lancé. La PR #37 et le push main ont été vérifiés par GitHub Actions. |
| Worker public | À revérifier | La dernière observation documentée indiquait la version manuelle 698cc068 et une page admin de démonstration. Le Worker n’a pas été revérifié dans cette session; le run #343 n’a rien déployé. |
| Builds directs Cloudflare | Suspendus selon le dernier contrôle | Ils étaient désactivés le 18 décembre avec l’accord du propriétaire. Aucun build direct ni publication Worker n’a été déclenché par nos actions. |
| MFA admin | Code validé; enrôlement réel à faire | Le code main est fail-closed jusqu’à AAL2 et permet au propriétaire d’enrôler le facteur. La lecture seule du 20 décembre indiquait le compte mareejersey@gmail.com confirmé/admin sans TOTP vérifié; cet état n’a pas été recontrôlé. |
| Google et e-mail Auth | À recetter | Les tests de code sont verts, mais aucune connexion réelle Google/e-mail sur la version mise à jour n’a été validée. |
| Notifications e-mail | Bloquant propriétaire | Le fournisseur et l’expéditeur de production doivent être choisis et configurés; aucune livraison réelle n’a été recettée dans cette session. |
| Commandes et QR | À recetter | La CI confirme tests/build, pas l’impression ni le scan téléphone ni le parcours réel de commande. |
| Factures | Limite fonctionnelle documentée | Les entreprises s’envoient les factures par leurs propres e-mails; Marée ouvre un brouillon et ne produit pas de PDF ni de preuve d’envoi. |
| Paiement Marée / Revolut | Externe, manuel, à vérifier | Le prix annoncé est 19,99 £/mois. Le lien Revolut est externe; destination, montant variable et rapprochement doivent être confirmés, sans paiement d’essai. |
| Migrations | Aucun changement dans PR #37 | La PR est sans migration. Les tests DB CI ont passé; dernier audit de l’historique en date du 20 décembre : 66 versions, zéro attente. Aucune migration distante n’a été lancée dans cette session. |
| Docker et Vector local | État actuel inconnu | Le CLI Docker ne joignait pas le pipe Docker Desktop au dernier contrôle. Lors de l’observation précédente, Vector redémarrait avec code 0; cause inconnue. Les tests CI SQL excluent Vector et sont passés. Aucun log/env consulté, aucun conteneur ou volume supprimé/réinitialisé. |
| Conditions légales et fiscales | À valider | Identité/exploitant, contact, confidentialité/conservation, GST et modalités contractuelles restent à confirmer. |
| Domaine personnalisé | Dernière étape | Achat reporté à la demande du propriétaire; workers.dev reste l’adresse provisoire. |

## Suite de travail

1. Identifier, sans lire les valeurs de secrets, les preuves nécessaires pour satisfaire Check production configuration.
2. Clarifier la séquence de bootstrap admin : le déploiement fournit l’écran d’enrôlement; l’accès aux fonctions reste bloqué jusqu’à AAL2.
3. Obtenir les décisions propriétaire sur notifications, légalité, GST, frais et modalités d’abonnement; ne pas inventer de mentions commerciales.
4. Après une publication gardée autorisée par les preuves, recetter admin TOTP, Google/e-mail, notifications et flux pêcheur/restaurant.
5. Vérifier commande, suivi, annulation, QR exporté, impression et scan réel avec des données de test.
6. Vérifier Docker local lorsque le moteur est accessible; Vector reste un service de collecte non requis par les tests/flux de l’application.
7. Acheter et raccorder le domaine personnalisé en dernier.