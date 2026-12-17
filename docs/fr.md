# MiniMax

Utilisez les modèles [MiniMax](https://www.minimax.io) comme IA de votre assistant Gladys (chat, routage des intentions, scènes, résumé hebdomadaire). Service cloud : une connexion internet et une clé d'API MiniMax sont nécessaires.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **MiniMax** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Dans l'onglet **Configuration**, collez votre **clé d'API** (créée sur la plateforme MiniMax), choisissez la **région** (international ou Chine), puis le **modèle** et le **modèle rapide** (utilisé pour router les demandes). Cliquez sur **Tester la connexion**. Ensuite, dans les réglages IA de Gladys, sélectionnez MiniMax comme fournisseur d'IA.

## Utilisation

Une fois sélectionné, toutes les requêtes IA de votre instance Gladys passent par MiniMax. Cette intégration n'a ni appareils, ni déclencheurs, ni actions de scène, ni widgets : Gladys n'en propose pas pour les fournisseurs d'IA.

## Confidentialité

MiniMax voit vos messages, l'historique de la conversation et l'état des appareils lus par l'assistant. Ne le sélectionnez que si vous l'acceptez. La clé d'API est conservée par Gladys et n'est jamais écrite dans les logs.
