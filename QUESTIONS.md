# Informations à valider pour Marée Jersey

Mise à jour le 21 décembre 2026. Les valeurs manquantes ne sont pas inventées et les secrets restent saisis dans les gestionnaires officiels.

## Décisions déjà prises

- Les pêcheurs et restaurants se transmettent directement leurs factures par e-mail. Marée ouvre un brouillon; l’entreprise complète et envoie elle-même la facture.
- Le prix annoncé de l’abonnement Marée est de 19,99 £ par mois.
- Le propriétaire a fourni un lien Revolut externe pour le règlement manuel. Aucun paiement d’essai n’a été effectué.
- Le domaine personnalisé sera acheté plus tard; workers.dev sert d’adresse provisoire.

## À terminer avec le propriétaire

### Bootstrap et accès admin

La PR #37 est fusionnée dans main et le code propose maintenant l’enrôlement TOTP, une fois connecté avec le compte admin. L’accès aux fonctions admin reste refusé jusqu’à AAL2. La lecture seule du 20 décembre indiquait que mareejersey@gmail.com était confirmé/admin mais sans facteur TOTP vérifié; l’état n’a pas été recontrôlé depuis. La version publique n’a pas été mise à jour par le run de production #343, qui a échoué au contrôle de configuration avant le déploiement.

Le workflow exige MAREE_ADMIN_READY avant sa publication, alors que l’enrôlement visible par le propriétaire nécessite le nouveau code en ligne. Il faut confirmer la preuve attendue par ce contrôle. Proposition de sécurité : attester que le compte admin est confirmé et que le code fail-closed est testé; publier uniquement par le workflow gardé; le propriétaire enrôle ensuite TOTP immédiatement, et aucun accès admin n’est possible avant AAL2. Ne pas marquer l’indicateur sans accord sur cette définition et preuve.

### E-mails

Choisir le fournisseur d’envoi et l’adresse expéditeur pour Auth et les notifications, puis tester la réception réelle. Les valeurs secrètes doivent être saisies directement dans les réglages officiels, jamais dans le chat ou le dépôt.

### Conditions commerciales, facturation et fiscalité

Confirmer la période exacte, la résiliation, les frais de commande et les conditions de l’abonnement. Confirmer aussi l’identité juridique, l’adresse/contact de l’exploitant, les conditions contractuelles, la politique de confidentialité/conservation, le statut GST et le rôle de Marée dans la vente/facturation. L’application ne calcule pas la GST automatiquement et ne produit pas de facture fiscale.

### Revolut et vérification des pêcheurs

Confirmer que le lien Revolut ouvre le bon compte et permet de régler le total variable des frais. Définir qui valide les justificatifs professionnels des pêcheurs et selon quels critères.

## Paiements et factures

Les paiements pêcheur–restaurant restent directs entre entreprises. L’application ne recueille pas ces paiements. Le règlement de l’abonnement et des frais Marée est externe à l’application et rapproché manuellement.