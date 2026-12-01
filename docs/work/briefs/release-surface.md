# Brief — Surface publique et données fictives

## Contexte et objectif

Lis `PLAN.md`, `QUESTIONS.md` et `AGENTS.md`. Le produit est un marché professionnel de pêche à Jersey ; l’utilisateur veut une maquette présentable et aucune fonction fictive non signalée dans la version livrée. La page `public/assistant/` se décrit comme prototype public sans connexion/IA et son script simule une réponse locale. Une réserve d’anciennes données existe dans `src/lib/store.ts`.

## Fichiers que tu peux modifier

- `public/assistant/**`
- `src/lib/store.ts` seulement si tu confirmes qu’il n’est importé nulle part ; sinon documente la conclusion
- `src/test/assistant-service-worker.test.ts`
- `docs/work/prototypes/assistant/**`
- `docs/work/reports/release-surface.md`

Ne modifie aucun autre fichier.

## Tâche

1. Confirme par recherche que le store fictif n’est pas utilisé par les parcours actifs. Si inutilisé, retire-le du code d’application livré.
2. Sors le prototype de la racine `public` (déplacement dans `docs/work/prototypes/assistant/`, ou retrait si sa conservation crée un risque de confusion). Il ne doit plus être copié dans le build public. N’ajoute pas de fausse authentification ou de pseudo-moteur IA.
3. Adapte le test existant pour vérifier que le prototype ne sera plus publié. Ne supprime aucun test.
4. Vérifie que le logo `public/maree-jersey-logo.png` et le bandeau de démonstration explicite restent présents.

## Vérification et rapport

- Exécute le test ciblé puis `bun run test` et `bun run build` après installation verrouillée des dépendances ; ne modifie pas le lockfile.
- Vérifie que le répertoire de sortie ne contient plus `/assistant/`.
- Committe uniquement tes fichiers autorisés et écris un rapport détaillé dans `docs/work/reports/release-surface.md` avec commandes, codes de sortie, fichiers modifiés et limites.
- Si une contrainte s’oppose au déplacement ou si tu trouves un import actif, arrête la modification concernée et signale-le.

## Interdictions

Ne lis aucun contenu `.env` ou `supabase/.temp`, n’appelle aucun service distant, ne modifie Supabase, ne contacte aucun fournisseur et ne supprime aucun test.
