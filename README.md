# Météo Monde

Application web météo développée dans le cadre d'un TD noté (Parties 1, 2 et 3).

## Fonctionnalités

- Affichage des données météo en direct via l'API OpenWeatherMap
- Recherche de n'importe quelle ville dans le monde
- Données affichées : température, ressenti, min/max, humidité, pression, vent, visibilité, couverture nuageuse, lever/coucher du soleil, coordonnées GPS
- Panneau de configuration intégré (afficher/cacher des données, changer de thème)
- Thème clair et sombre
- Design responsive (desktop, tablette, smartphone portrait et paysage)

## Structure du projet

```
applimeteo/
├── index.html       # Page principale (météo + configuration intégrée)
├── config.html      # Page de configuration séparée
├── contact.html     # Page contact & mentions légales
├── style.css        # Feuille de style principale (thème clair)
├── style-dark.css   # Feuille de style thème sombre
├── config.css       # Styles spécifiques au formulaire de configuration
├── script.js        # JavaScript (DOM, AJAX, OpenWeatherMap)
└── pref.json        # Préférences d'affichage (JSON statique)
```

## Lancer le projet en local

Le projet nécessite un serveur local à cause des appels `fetch()`.

```bash
python -m http.server 3000
```

Puis ouvrir `http://localhost:3000` dans le navigateur.

## Technologies

- HTML5, CSS3, JavaScript (vanilla)
- API [OpenWeatherMap](https://openweathermap.org/)

## Auteur

Mohamed Lhouari
