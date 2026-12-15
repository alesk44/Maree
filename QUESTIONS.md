# Informations à fournir avant le lancement réel — Marée Jersey

Les corrections de code et les tests locaux avancent sans attendre les informations ci-dessous. Elles ne doivent pas être devinées.

| Sujet | Connu | À fournir/vérifier avant service réel |
| --- | --- | --- |
| Domaine | Achat prévu mardi 8 décembre 2026 | Nom exact; ensuite configurer DNS, URL de production, OAuth Google/Supabase et URL de retour. |
| Compte administrateur | `mareejersey@gmail.com` est l’adresse désignée; une migration attribue l’accès admin après confirmation Auth de cette adresse | Vérifier que cette adresse se connecte bien au compte voulu. Réconcilier le grant historique codé par UUID et confirmer si d’autres administrateurs doivent être conservés. |
| Paiement abonnement Marée | Lien Revolut Pro fourni : `http://revolut.me/alexanmbso`; tarif discuté : 19,99 £ par mois; le relevé mensuel regroupe aussi les frais de commande applicables | Vérifier que le lien exact est la cible Revolut attendue et qu’il permet de saisir le total variable du relevé. Le paiement reste externe et manuel; le retour/clic ne confirme rien automatiquement. |
| Factures pêcheur–restaurant | Les entreprises s’envoient leurs factures aux adresses déclarées dans leurs comptes | Valider le texte de brouillon et le modèle de facture attendu; l’application ouvre le courriel, l’entreprise joint la facture et l’envoie elle-même. |
| Approbation pêcheur | Le rôle professionnel est accordé par un admin de confiance | Définir les personnes habilitées à contrôler les justificatifs et les critères métier. |
| Notifications d’e-mail | Les fonctions serveur ont besoin d’un fournisseur et de paramètres d’expédition | Choisir expéditeur, adresse de retour et destinataire des alertes; saisir les secrets uniquement dans les gestionnaires officiels, jamais dans le dépôt ou la conversation. |
| Informations légales | Les renseignements visibles dans l’ancienne version n’étaient pas vérifiés par le propriétaire | Fournir l’identité commerciale, la forme, l’adresse professionnelle, les coordonnées et numéros applicables, ainsi que la politique de confidentialité/conservation et le statut GST Jersey validés. |
| Office d’agents Gmail/factures | Demandé pour après la finition et la mise en service de l’application | Cadrer les accès autorisés et la validation humaine avant envoi d’e-mails ou rapprochement/enregistrement comptable. |

## Décisions déjà prises

- Le produit livré est le service réel : aucune preview, démo de comptes, fausse annonce ou QR de démonstration dans l’interface.
- Les fixtures synthétiques sont acceptées seulement dans les tests isolés.
- Les paiements entre restaurants et pêcheurs restent hors plateforme et passent par leurs factures échangées par e-mail.
- L’abonnement Marée est de 19,99 £ par mois; le lien Revolut Pro fourni sert au paiement manuel du relevé mensuel, incluant les frais de commande applicables.
- Le paiement Revolut est déclaré puis vérifié manuellement; aucun clic ou retour navigateur ne marque un paiement comme reçu.
- Aucun secret, message Gmail ou projet Supabase distant ne doit être consulté pendant la revue locale.