# Informations à fournir avant le lancement réel — Marée Jersey

Les décisions ci-dessous n’empêchent pas l’audit statique, les corrections locales ni les tests isolés. Elles ne doivent pas être devinées.

| Sujet | Connu | À fournir/vérifier avant service réel |
| --- | --- | --- |
| Domaine | Achat prévu mardi 8 décembre 2026 | Nom exact; ensuite configurer DNS, URL de production, OAuth Google/Supabase et URL de retour. |
| Compte administrateur | `mareejersey@gmail.com` est le compte demandé | Vérifier que la personne peut se connecter au domaine final, créer/valider son compte Auth et lui donner le rôle admin par procédure contrôlée. Ne jamais l’initialiser depuis une inscription publique. |
| Paiement abonnement Marée | Lien Revolut Pro fourni : `http://revolut.me/alexanmbso`; tarif discuté : 19,99 £ par mois | Vérifier la cible HTTPS et les conditions du lien; déterminer si le propriétaire accepte une demande de paiement manuelle sans preuve automatique. Ne pas déclarer un paiement reçu sur la seule base d’un clic. |
| Factures pêcheur–restaurant | Les entreprises s’envoient leurs factures aux adresses déclarées dans leurs comptes | Confirmer le texte de l’e-mail et le modèle de facture attendu; l’application ouvre un brouillon et n’attache ni n’envoie elle-même le document. |
| Approbation pêcheur | Le rôle professionnel est accordé par un admin de confiance | Définir qui contrôle les justificatifs et selon quels critères. |
| Notifications d’e-mail | Les fonctions serveur ont besoin d’un fournisseur et de paramètres d’expédition | Choisir expéditeur, adresse de retour et destinataire des alertes; saisir les secrets uniquement dans le gestionnaire officiel, jamais dans le dépôt ou la conversation. |
| Informations légales | Des mentions en brouillon existent | Fournir identité commerciale, coordonnées, politique de confidentialité/conservation et statut GST/obligations Jersey validés par le propriétaire. |
| Office d’agents Gmail/factures | Demandé pour après la finition et la mise en service de l’application | Cadrer les accès autorisés et la validation humaine requise avant envoi d’e-mails ou rapprochement/enregistrement comptable. |

## Décisions déjà prises

- Le produit livré est le service réel : aucune preview, démo de comptes, fausse annonce ou QR de démonstration dans l’interface.
- Les fixtures synthétiques sont acceptées seulement dans les tests isolés.
- Les paiements entre restaurants et pêcheurs restent hors plateforme et passent par leurs factures échangées par e-mail.
- L’abonnement Marée est annoncé à 19,99 £ par mois; Revolut Pro est la voie manuelle provisoire, sans automatisation présumée.
- Aucun secret, message Gmail ou projet Supabase distant ne doit être consulté pendant la revue locale.