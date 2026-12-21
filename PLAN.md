# Plan de préparation commerciale — Marée Jersey

Mise à jour le 21 décembre 2026. Les statuts décrivent les preuves disponibles; les vérifications non faites sont signalées.

## État actuel observé

- La révision applicative issue de la PR #37 est 7d214f5b; la PR #38 a ensuite mis à jour le suivi documentaire et son commit de fusion est 444a8a23, HEAD actuel de main. La PR #37 a ajouté l’enrôlement TOTP propriétaire, le choix entre facteurs vérifiés, le retour sûr vers /admin, le traitement des erreurs réseau/RPC, la protection contre les réponses de session périmées et les tests associés.
- Revue indépendante statique de la PR #37 : aucun problème restant signalé. Les workflows Build verification, Marée CI, Verify et Database Contract sont verts sur le commit PR; ils sont aussi verts après fusion (runs #783, #1301, #1792 et #692).
- Le run de publication production #343 s’est arrêté à Check production configuration. Checkout, tests, build et déploiement ont été ignorés. Il n’a pas publié le commit 7d214f5b.
- Dernière observation documentée du Worker public : version manuelle 698cc068, avec une page admin de démonstration qui ne correspond pas au code MFA de main. Cette version n’a pas été revérifiée dans cette session; le run #343 n’a apporté aucun changement.
- Le workflow de publication exige des indicateurs de préparation pour la sortie, l’URL, l’authentification, les e-mails, les éléments légaux, l’admin, les migrations et le lien de paiement. Aucun indicateur ni secret n’a été modifié ou lu dans cette session.
- La PR #37 n’a ajouté aucune migration. Le contrat DB GitHub est passé sur un environnement CI isolé; l’historique distant et local de 66 versions, avec zéro attente, a été contrôlé lors de l’audit du 20 décembre. Aucune migration distante n’a été lancée dans cette session.
- Le code contient les comptes e-mail/Google, la demande de vérification pêcheur, le catalogue, les commandes, le suivi, le QR, les brouillons de facture e-mail et la déclaration manuelle Revolut. La recette réelle de ces parcours n’est pas démontrée par la CI seule.
- Docker Desktop n’était pas joignable par le CLI au dernier contrôle du 21 décembre. Lors du contrôle local précédent, Vector redémarrait avec code 0 et le motif restait inconnu. Vector collecte les journaux; les tests SQL contractuels l’excluent et sont passés. Aucun journal ni valeur d’environnement n’a été lu.
- Le domaine personnalisé reste reporté à la fin. L’URL workers.dev est utilisée comme adresse provisoire.

## Tâches et dépendances

| # | Tâche | Statut | Dépendance et preuve attendue |
| --- | --- | --- | --- |
| 1 | Résoudre le blocage du workflow de production | Bloqué | Comprendre et satisfaire chaque critère de Check production configuration; ne pas cocher les indicateurs sans preuve. Le run #343 s’arrête avant tout test/build/déploiement. |
| 2 | Définir le bootstrap MFA de la première publication | À décider | Le nouveau code bloque les fonctions admin jusqu’à AAL2 et propose l’enrôlement au propriétaire; l’ancien Worker public ne fournit pas cette route. Clarifier la preuve attendue par MAREE_ADMIN_READY pour éviter un cycle entre publication et enrôlement. |
| 3 | Recetter connexion et espace admin | À faire après mise en ligne | Vérifier Google, e-mail, compte mareejersey@gmail.com, enrôlement TOTP et accès AAL2 réel. L’état TOTP n’a pas été recontrôlé depuis l’audit du 20 décembre. |
| 4 | Configurer et vérifier les notifications e-mail | Bloqué propriétaire | Choisir l’expéditeur et le fournisseur; configurer directement les valeurs dans les services officiels; vérifier la réception réelle. |
| 5 | Recetter les parcours pêcheur, restaurant, commande et QR | À faire après mise en ligne | Utiliser des comptes et lots de test; vérifier réservation, suivi, annulation, téléchargement/impression et scan téléphone. Aucun parcours réel n’a été validé de bout en bout. |
| 6 | Valider conditions et paramètres commerciaux | Bloqué propriétaire | Confirmer les frais, la période et la résiliation, le traitement GST, l’entité, les conditions et la politique de confidentialité. Le prix annoncé est 19,99 £/mois; il ne valide pas les autres modalités. |
| 7 | Valider le parcours Revolut | À vérifier | Lien externe et rapprochement manuel; vérifier destination et montant variable sans effectuer de paiement d’essai. |
| 8 | Publier la version gardée | Bloqué par 1–7 | Une fois les critères prouvés, lancer le workflow GitHub gardé et confirmer la version publique et les parcours. Aucun déploiement manuel de contournement. |
| 9 | Acheter et raccorder le domaine | Dernière étape | À faire après la publication et la recette; mettre à jour DNS et URLs OAuth, puis refaire la recette. |

## Décisions et informations encore nécessaires

Voir QUESTIONS.md pour le détail des décisions propriétaire : bootstrap MFA, expéditeur d’e-mail, informations légales et de confidentialité, fiscalité GST, conditions commerciales, validation du lien Revolut et critères de vérification des pêcheurs. Les factures entre pêcheurs et restaurants restent envoyées depuis leurs propres adresses e-mail; l’application ouvre un brouillon et ne produit pas de facture PDF.