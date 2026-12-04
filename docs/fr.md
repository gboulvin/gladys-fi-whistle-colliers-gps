# Fi / Whistle (colliers GPS)

Suivez les colliers GPS de vos chiens (Fi / Whistle) dans Gladys : position, présence à la maison et batterie.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Fi / Whistle (colliers GPS)** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'e-mail et le mot de passe de votre compte de l'appli Whistle / Fi (les données viennent du cloud Whistle, une connexion internet est nécessaire). Indiquez si vous le souhaitez la latitude et la longitude de votre domicile et un rayon en mètres : un chien plus proche est considéré à la maison. Réglez le seuil de batterie faible et l'intervalle de rafraîchissement (une minute minimum), enregistrez, puis appuyez sur **Tester la connexion**.

## Utilisation

Lancez un **scan** dans Gladys : un appareil par chien est trouvé. Chacun a trois fonctions : batterie du collier (%), à la maison (présence, demande la position du domicile) et position GPS (texte `latitude, longitude`). Les valeurs sont rafraîchies à l'intervalle choisi.

## Scènes et tableaux de bord

**Déclencheurs** : _Chien sorti de la maison_, _Chien rentré à la maison_ et _Batterie du collier faible_ (une fois par changement, jamais à la première lecture après un démarrage ; variables `dog_name`, et `battery` pour le dernier).

**Actions** : _Actualiser les chiens maintenant_ (sortie `dogs`) et _Vérifier un chien_ (sorties `at_home`, `battery`, `distance` en mètres).

**Widget** _Chiens_ : où est chaque chien et sa batterie, avec un bouton d'actualisation.

## Bon à savoir

L'intégration utilise l'API web privée de l'appli Whistle, non documentée et susceptible de changer sans préavis. Le mot de passe est conservé par Gladys et jamais écrit dans les logs. Seul le cloud est utilisé : il n'y a pas de mode local.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-fi-whistle-colliers-gps/issues).
