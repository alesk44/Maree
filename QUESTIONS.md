# Informations à valider pour Marée Jersey

Les valeurs manquantes ci-dessous ne doivent pas être inventées. L’achat du domaine est explicitement reporté par le propriétaire.

## Décisions déjà prises

- Les pêcheurs et restaurants se transmettent leurs factures produits par e-mail. Marée ouvre un brouillon que l’entreprise complète et envoie elle-même.
- Le prix annoncé de l’abonnement Marée est de 19,99 £ par mois.
- Le paiement de Marée passe provisoirement par Revolut à l’adresse `https://revolut.me/alexanmbso`. Il reste externe et sa confirmation est manuelle.
- Le domaine personnalisé sera acheté plus tard. L’adresse `workers.dev` sert de point d’accès public provisoire.

## À terminer avec le propriétaire

- Compte admin : l’adresse `mareejersey@gmail.com` est confirmée dans Supabase et son rôle admin est attribué (contrôle en lecture seule du 20 décembre 2026). Aucun facteur TOTP vérifié n’est présent. La route de `main` permet au propriétaire d’enrôler le MFA, mais le Worker public montre encore l’ancienne page démo; l’enrôlement doit être terminé après mise en ligne de la route corrigée, avant d’ouvrir les fonctions admin.
- Conditions de l’abonnement : le code traite le prix comme un mois civil complet sans prorata, avec résiliation en fin de mois et frais de commande en plus. Confirmer ces modalités avant de les présenter comme des conditions acceptées.
- Cadre légal : fournir l’identité juridique et l’adresse de l’exploitant, les coordonnées de contact, le responsable du traitement et les règles de conservation des données. Les conditions contractuelles et la politique de confidentialité doivent être finalisées.
- Fiscalité : confirmer le statut GST de Jersey et le rôle réel de Marée dans la vente, la facturation et l’encaissement. L’application ne calcule pas la GST automatiquement.
- E-mails : choisir l’expéditeur et le service de livraison des e-mails Auth et des alertes, puis vérifier leur réception. Les valeurs secrètes doivent être saisies directement dans les gestionnaires officiels.
- Revolut : confirmer que le lien ouvre le bon compte et permet de régler le total variable du relevé. Aucun paiement d’essai n’a été effectué.
- Comptes pêcheur : définir qui vérifie les justificatifs professionnels et selon quels critères.

## Paiements et factures

Les paiements pêcheur–restaurant restent directs entre les entreprises. L’application ne recueille pas ces paiements et ne produit pas de facture fiscale. Le paiement de l’abonnement et des frais Marée est externe à l’application et doit être rapproché manuellement.