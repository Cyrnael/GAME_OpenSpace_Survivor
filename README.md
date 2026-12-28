# GAME_OpenSpace_Survivor

**Open Space Survivor** : un jeu coopératif dans le navigateur, façon *Vampire Survivors*. Des employés défendent leur open space contre une invasion de zombies, de 1 à 8 joueurs sur le même réseau.

![Une partie à huit](docs/partie.jpg)

![Les armes](docs/armes.png)

## Jouer

**[Télécharger la version Windows (v0.19.1)](https://github.com/Cyrnael/GAME_OpenSpace_Survivor/raw/telechargement/OpenSpaceSurvivor-Windows-v0.19.1.zip)**, ou voir la [page de téléchargement](https://github.com/Cyrnael/GAME_OpenSpace_Survivor/tree/telechargement).

Lancez le programme, puis choisissez **Jouer en solo** ou **Multijoueur**. En multijoueur, les autres ouvrent dans leur navigateur l'adresse affichée, sans rien installer. La partie se lance quand tout le monde a coché « Prêt », et on peut aussi la rejoindre en cours. Le détail est dans [LISEZMOI.txt](LISEZMOI.txt).

- **Déplacement :** ZQSD ou flèches. Les armes attaquent toutes seules. Échap ouvre le menu : pause en solo, vote de l'équipe pour quitter à plusieurs.
- **Niveaux :** ramassez les post-it, puis choisissez une amélioration parmi trois.
- **Pouvoirs ultimes :** au dernier niveau, chaque arme et chaque bonus passif débloque un pouvoir spécial. Chacun peut porter 4 armes et 4 bonus passifs.
- **Discussion :** à plusieurs, écrivez-vous dans la salle d'attente et sur le tableau de fin.
- **Difficulté :** Stagiaire, CDI ou Heures sup non payées.
- **Classement :** les meilleures parties de chaque carte, en solo et en équipe, gardées sur le PC de l'hôte même quand le jeu est mis à jour.
- **Entraide :** restez à côté d'un collègue à terre pour le relever. Au bout d'une minute, il meurt.
- **Vies :** chaque boss battu a une chance sur deux de donner une vie au groupe.
- **Métiers :** choisissez parmi logistique, technicien SAV, support chef de projet, commercial, chef de projet et manager. Chacun a son pouvoir et son arme de départ.
- **Cartes :** l'open space ; l'entrepôt, avec ses racks, ses quais, sa salle SAV et ses convoyeurs, sur lesquels on peut marcher ; la chambre froide, où le sol glisse et où le froid vide les batteries ; la caverne de Gryzzly et le Bureau hors du temps, deux arènes contre un seul boss.
- **Arènes :** pas de vagues. Choisissez un style de combat (Tireur, Bagarreur, Piégeur, Soutien ou « Sur mesure »), puis affrontez Gryzzly, réveillé en pleine hibernation : chacun de ses pouvoirs a sa parade. Le battre ouvre l'arène du Maître du Temps, Grand Sorcier des Feuilles d'Heures.
- **Gare aux passages :** course de chaises à roulettes au bureau, transpalette, convoyeur qui s'emballe et racks qui tombent à l'entrepôt.
- **Zombies :** neuf sortes, dont la Palette vivante, la Zone blanche et les 5S, qui arrivent au fil des vagues.
- **Événements surprises :** panne de Wi-Fi, coupure de courant, inventaire surprise, livraison express, exercice incendie et pause café.
- **Son :** bruitages et musique créés par le jeu lui-même, avec volume réglable. La touche M coupe tout.
- **Image :** en 3D, allégée automatiquement si l'ordinateur est trop lent. Le réglage est à côté du son, avec un mode 2D.
- **But :** battre les cinq boss de la carte, un toutes les trois vagues. Chaque carte a les siens, et chacun se bat autrement.
- **Fin de partie :** un tableau compare les joueurs et décerne huit titres, comme « Employé du mois » ou « En télétravail ».

## Soutenir le jeu

Le jeu est gratuit. Si vous l'aimez, vous pouvez m'offrir un café avec PayPal :

[![Offrez-moi un café](docs/cafe.svg)](https://paypal.me/cyrnael)

## Développer

Il faut [Bun](https://bun.sh). La seule bibliothèque utilisée est [three.js](https://threejs.org) (licence MIT), pour l'affichage 3D.

```sh
bun install              # récupère three.js
bun start                # lance le jeu sur http://localhost:3000
bun test                 # lance les tests
bun run build:windows    # crée dist/OpenSpaceSurvivor.exe
```

| Fichier | Rôle |
| --- | --- |
| `src/sim.js` | Règles du jeu : vagues, zombies, niveaux, boss |
| `src/weapons.js` | Les 15 armes |
| `src/upgrades.js` | Noms, textes et niveaux des armes et des bonus |
| `src/bosses.js` | Les boss de chaque carte |
| `src/fights.js`, `src/fights-depot.js`, `src/fights-froid.js`, `src/fights-caverne.js`, `src/fights-arene.js` | Leurs combats : open space, entrepôt, chambre froide, caverne, arène |
| `src/styles.js` | Les quatre styles de départ des arènes |
| `src/jobs.js` | Les six métiers |
| `src/maps.js` | Les cinq cartes |
| `src/cold.js` | Règles de la chambre froide |
| `src/events.js` | Les six événements surprises |
| `src/traffic.js`, `src/belts.js`, `src/gags.js` | Ce qui bouge dans le décor : passages, convoyeurs, incidents |
| `scripts/icon.js`, `assets/icon.ico` | L'icône du `.exe` |
| `src/story.js`, `src/story-depot.js`, `src/story-cold.js`, `src/story-caverne.js`, `src/story-arene.js` | Déroulé des introductions, une par carte |
| `src/levels.js` | Niveaux de difficulté |
| `src/records.js` | Classement et son fichier |
| `src/awards.js` | Bilan de fin de partie et titres |
| `src/shared.js` | Carte et réglages communs au serveur et au navigateur |
| `src/room.js` | Joueurs connectés et messages |
| `src/server.js` | Programme de l'hôte et connexion réseau |
| `public/3d/` | Figurines, cartes et mise en scène 3D |
| `public/` | Reste de l'affichage : menus, textes, icônes, styles et mode 2D de secours |
| `test/` | Tests automatiques |

## Versions

- **0.19.1 :** course de chaises renforcée dans l'open space : deux ou trois par partie, des chaises dans presque toutes les allées, en travers puis de haut en bas, et moins d'endroits où s'abriter.
- **0.19 :** cinquième carte, la caverne de Gryzzly : une arène où chaque pouvoir du boss a sa parade, avec sa scène d'introduction. Le Bureau hors du temps s'ouvre une fois Gryzzly battu dans sa caverne.
- **0.18.1 :** toutes les cartes sont ouvertes dès le départ, y compris le Bureau hors du temps.
- **0.18 :** discussion entre joueurs dans la salle d'attente et sur le tableau de fin.
- **0.17 :** quatrième carte, le Bureau hors du temps : une arène contre le Maître du Temps, avec choix du style de combat, introduction et cinématique de fin.
- **0.16 :** dix nouveaux boss. L'entrepôt et la chambre froide ont maintenant chacun leurs cinq boss, avec leurs combats et leurs phrases.
- **0.15 :** cinq nouveaux bonus passifs (Équipement EPI, Rouleau XXL, Formation continue, Batterie longue durée, Esprit d'équipe) et quatre bonus au plus par joueur, trois niveaux de difficulté, classement des meilleures parties.
- **0.14.2 :** introduction propre à la chambre froide.
- **0.14.1 :** phrases des boss affichées en haut de l'écran.
- **0.14 :** troisième carte, la chambre froide : sol verglacé, batteries à recharger, étiquettes géantes qui collent, portiques RFID, rupture de la chaîne du froid et imprimante thermique géante.
- **0.13.3 :** petits réglages de probabilités.
- **0.13.2 :** post-it de l'inventaire surprise bien visibles, le Terminal en panne devient un zombie en combinaison avec un gros PDA durci.
- **0.13.1 :** phrases des boss en grand, dans un bandeau de couleur.
- **0.13 :** un combat différent pour chaque boss (réunion obligatoire, os à ronger, hologrammes et semaine de quatre jours, final en trois phases), une phrase à l'arrivée de chaque boss et ses derniers mots, Bruno sans sa clé plate.
- **0.12.2 :** introduction de l'entrepôt refaite, moins de canards en même temps pendant le combat contre Bruno.
- **0.12.1 :** plan des deux cartes revu, chaises à roulettes en deux groupes de trois, rack qui bloque une allée en tombant, boss avec de nouveaux objets en main, zombies ralentis dans le feu de l'exercice incendie.
- **0.12 :** entrepôt refait avec des convoyeurs en marche, zombies en tenue de magasinier, transpalette, rack qui tombe et convoyeur fou ; course de chaises à roulettes dans l'open space ; icône du programme.
- **0.11 :** introduction propre à l'entrepôt, exercice incendie avec un feu qui se referme, pouvoir au maximum de chaque bonus passif, retour au menu avec la touche Échap (vote à plusieurs), réseau ouvert seulement en multijoueur, panne de Wi-Fi de 5 secondes, code-barres et logo « 5S » sur les t-shirts des zombies.
- **0.10 :** scène d'introduction au lancement, personnage toujours au centre de l'écran en 3D, décor autour des cartes.
- **0.9.1 :** correction des saccades après une pause et des tremblements, affichage plus léger sur les PC modestes.
- **0.9 :** tout le jeu passe en figurines 3D : personnages, boss, armes, effets, cartes et accueil. La qualité de l'image s'adapte à l'ordinateur, avec un mode 2D.
- **0.8 :** six événements surprises pendant la partie.
- **0.7.1 :** un onglet resté ouvert depuis une ancienne version se met à jour tout seul, métier choisi mieux signalé sur les navigateurs anciens, changement de métier plus visible en fin de partie.
- **0.7 :** six métiers, un pouvoir ultime par arme, six nouveaux zombies, carte « entrepôt », sons et musique, tableau de fin avec huit titres, écran d'accueil et salle d'attente refaits, vie affichée sous le nom, type de carte affiché (arme, bonus passif ou soin).
- **0.6 :** menu solo et multijoueur, salle d'attente avec « Prêt », pause en solo, difficulté adaptée au nombre de joueurs.
- **0.5 :** une minute pour relever un joueur, vies de groupe, niveaux affichés sur les cartes, cadre doré au niveau ultime, donuts limités à une minute, nouveaux détails sur deux boss.
- **0.4.3 :** le premier boss s'appelle maintenant Bruno COIN-COIN.
- **0.4.2 :** donut qui soigne, bonnet de Samuel corrigé, barbe et lunettes.
- **0.4.1 :** une icône pour chaque arme et chaque bonus.
- **0.4 :** les 15 armes.
- **0.3.1 :** nom des boss au-dessus de leur tête.
- **0.3 :** les cinq boss et la victoire.
- **0.2 :** niveaux d'équipe, améliorations, relever un collègue.
- **0.1 :** prototype en coopération.
