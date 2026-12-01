# Brief — Authentification et parcours du marché

## Contexte et objectif

Lis `PLAN.md`, `QUESTIONS.md` et `AGENTS.md`. L’inscription par e-mail et Google existe ; les nouveaux profils sont restaurant par défaut. Le rôle pêcheur doit rester soumis à une vérification de confiance. Les restaurants et pêcheurs doivent échanger les factures produits via leurs e-mails enregistrés ; la plateforme ne fait pas l’envoi ni l’encaissement. L’abonnement Marée vaut 19,99 £ par mois par défaut et ne prélève rien en ligne.

## Fichiers que tu peux modifier

- `src/routes/connexion.tsx`
- `src/routes/verification.tsx`
- `src/routes/restaurant.tsx`
- `src/routes/espace-pecheur.tsx`
- `src/routes/admin.tsx`
- `src/components/notification-center.tsx`
- `src/lib/shared-market.ts`
- `src/lib/invoice-email.ts`
- `src/lib/translations.ts`
- nouveaux tests sous `src/lib/`
- `docs/work/reports/business-flows.md`

Ne modifie aucun autre fichier.

## Tâche

1. Examine les parcours d’inscription/connexion Google/e-mail, confirmation, demande de vérification pêcheur et contrôle admin. Corrige les défauts démontrables sans créer de raccourci d’attribution du rôle.
2. Examine réservation/stock/statuts/annulation, contact de facture, réglé hors plateforme, déclaration des factures Marée et abonnement. Le montant £19,99 doit rester exact et aucun paiement en ligne ne doit être ajouté.
3. Vérifie que le brouillon de facture est envoyé au bon e-mail professionnel du compte opposé, encode correctement son contenu et n’affirme pas qu’il a été envoyé.
4. Vérifie la gestion des erreurs/états vides du centre de notifications et la génération/révocation/consultation QR si leurs fonctions sont touchées. Ne contacte ni Google ni Resend.
5. Ajoute des tests ciblés aux fichiers autorisés pour chaque défaut corrigé.

## Vérification et rapport

- Exécute les tests ciblés puis `bun run test`, `bun run lint` et `bunx tsc --noEmit`. Ajoute une preuve de `bun run build` si une route ou un composant modifié l’exige.
- Committe uniquement les fichiers autorisés et écris commandes, sorties/codes, diff et limites dans `docs/work/reports/business-flows.md`.
- Si un flux dépend d’un administrateur, d’un e-mail ou d’une configuration OAuth réelle absente, indique « non vérifié » au lieu de le simuler.

## Interdictions

Ne modifie pas les migrations ou la config Supabase, ne lis aucun secret ou `.env`, ne crée aucun compte distant, n’envoie aucun e-mail, ne contacte pas Google, ne lance aucune migration distante et ne déploie rien.
