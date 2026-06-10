// 1.1.1
console.log("le code javascript s'exécute");
console.log(document);
console.log(document.getElementsByTagName("title")[0].innerHTML);

// ===================================================
// Variables globales
// ===================================================

var villeCourante = "Gif-sur-Yvette";
var apiKey        = "6f452cdc0b7fbe055e12bfc48deb317e";

// Cartes de la grille (pas ressenti ni rafales — affichés ailleurs)
var statutSurLaPage = {
  humidite:    1,
  pression:    1,
  vent:        1,
  visibilite:  1,
  nuages:      1,
  lever:       1,
  coucher:     1,
  "temp-range":1,
  coordonnees: 0
};

var valeursCourantes = {};

// ===================================================
// cacheTout / montre
// ===================================================

function cacheTout() {
  var els = document.getElementsByClassName("contenant");
  for (var i = 0; i < els.length; i++) {
    els[i].style.display = "none";
  }
}

function montre(ids) {
  for (var i = 0; i < ids.length; i++) {
    var el = document.getElementById(ids[i]);
    if (el) el.style.display = "";
  }
}

// ===================================================
// Utilitaires
// ===================================================

function directionVent(deg) {
  var dirs = ["N","NE","E","SE","S","SO","O","NO"];
  return dirs[Math.round(deg / 45) % 8];
}

function tsToHeure(ts, timezone) {
  var d = new Date((ts + timezone) * 1000);
  var h = d.getUTCHours().toString().padStart(2, "0");
  var m = d.getUTCMinutes().toString().padStart(2, "0");
  return h + ":" + m;
}

function setContenu(id, valeur) {
  var el = document.getElementById(id);
  if (!el) return;
  var span = el.getElementsByClassName("contenu")[0];
  if (span) span.innerHTML = (valeur !== undefined && valeur !== null) ? valeur : "—";
}

// ===================================================
// afficher()
// ===================================================

function afficher() {
  var d = valeursCourantes;
  if (!d || !d.ville) return;

  // Hero card
  var heroCity    = document.getElementById("hero-city");
  var heroCountry = document.getElementById("hero-country");
  var heroTemp    = document.getElementById("hero-temp");
  var heroFeels   = document.getElementById("hero-feels");
  var heroDesc    = document.getElementById("hero-desc");
  var heroMinMax  = document.getElementById("hero-minmax");
  var iconImg     = document.getElementById("weather-icon");

  if (heroCity)    heroCity.innerHTML    = d.ville;
  if (heroCountry) heroCountry.innerHTML = d.pays;
  if (heroTemp)    heroTemp.innerHTML    = d.temp;
  if (heroFeels)   heroFeels.innerHTML   = "Ressenti " + d.ressenti + " °C";
  if (heroDesc)    heroDesc.innerHTML    = d.description;
  if (heroMinMax)  heroMinMax.innerHTML  = "↓ " + d.tempMin + " °C  ↑ " + d.tempMax + " °C";

  if (iconImg && d.icone) {
    iconImg.src           = "https://openweathermap.org/img/wn/" + d.icone + "@2x.png";
    iconImg.alt           = d.description;
    iconImg.style.display = "block";
  }

  // Cartes
  setContenu("humidite",    d.humidite);
  setContenu("pression",    d.pression);
  setContenu("vent",        d.vent);
  setContenu("visibilite",  d.visibilite);
  setContenu("nuages",      d.nuagesPct);
  setContenu("lever",       d.lever);
  setContenu("coucher",     d.coucher);
  setContenu("temp-range",  d.tempMin + " / " + d.tempMax);
  setContenu("coordonnees", d.lat + ", " + d.lon);

  var ventDir = document.getElementById("vent-dir");
  if (ventDir && d.ventDir) ventDir.innerHTML = "Direction : " + d.ventDir;

  var nuagesDesc = document.getElementById("nuages-desc");
  if (nuagesDesc) nuagesDesc.innerHTML = d.description;

  // Show/hide cartes
  cacheTout();
  var aAfficher = [];
  for (var cle in statutSurLaPage) {
    if (statutSurLaPage[cle]) aAfficher.push(cle);
  }
  montre(aAfficher);
}

// ===================================================
// litConfig()
// ===================================================

function litConfig() {
  return fetch("pref.json")
    .then(function(r) { return r.json(); })
    .then(function(data) {
      for (var cle in data) {
        if (cle in statutSurLaPage) statutSurLaPage[cle] = data[cle];
      }
      syncFormWithStatut();
    });
}

// ===================================================
// litDonnees()
// ===================================================

function litDonnees(ville) {
  ville = ville || villeCourante;

  var statusEl = document.getElementById("status-msg");
  var grid     = document.getElementById("weather-grid");
  var hero     = document.getElementById("hero-card");

  if (statusEl) { statusEl.innerHTML = "Chargement…"; statusEl.style.display = "block"; }
  if (grid)     grid.style.display   = "none";
  if (hero)     hero.style.opacity   = "0.5";

  return fetch(
    "https://api.openweathermap.org/data/2.5/weather" +
    "?appid=" + apiKey +
    "&q="     + encodeURIComponent(ville) +
    "&units=metric" +
    "&lang=fr"
  )
  .then(function(r) {
    if (!r.ok) throw new Error("Ville introuvable");
    return r.json();
  })
  .then(function(data) {
    villeCourante = data.name;
    valeursCourantes = {
      ville:       data.name,
      pays:        data.sys.country,
      temp:        Math.round(data.main.temp),
      ressenti:    Math.round(data.main.feels_like),
      tempMin:     Math.round(data.main.temp_min),
      tempMax:     Math.round(data.main.temp_max),
      humidite:    data.main.humidity,
      pression:    data.main.pressure,
      vent:        Math.round(data.wind.speed * 3.6),
      ventDir:     data.wind.deg !== undefined ? directionVent(data.wind.deg) : "",
      visibilite:  data.visibility !== undefined ? (data.visibility / 1000).toFixed(1) : "—",
      nuagesPct:   data.clouds.all,
      description: data.weather[0].description,
      icone:       data.weather[0].icon,
      lever:       tsToHeure(data.sys.sunrise, data.timezone),
      coucher:     tsToHeure(data.sys.sunset,  data.timezone),
      lat:         data.coord.lat.toFixed(2),
      lon:         data.coord.lon.toFixed(2)
    };

    if (statusEl) statusEl.style.display = "none";
    if (grid)     grid.style.display     = "";
    if (hero)     hero.style.opacity     = "1";
  })
  .catch(function(err) {
    if (statusEl) { statusEl.innerHTML = "❌ " + err.message; statusEl.style.display = "block"; }
    if (hero)     hero.style.opacity   = "1";
    console.error(err);
    throw err;
  });
}

// ===================================================
// litConfigDonnee()
// ===================================================

function litConfigDonnee(ville) {
  litConfig()
    .then(function() { return litDonnees(ville); })
    .then(function() { afficher(); })
    .catch(function() { afficher(); });
}

// ===================================================
// Formulaire config
// ===================================================

function majConfig() {
  for (var cle in statutSurLaPage) {
    var cb = document.getElementById("check-" + cle);
    if (cb) statutSurLaPage[cle] = cb.checked ? 1 : 0;
  }
  afficher();
}

function majTheme() {
  var radioDark = document.getElementById("radio-dark");
  if (radioDark) {
    var isDark = radioDark.checked;
    document.body.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }
}

function appliquerThemeSauvegarde() {
  var theme = localStorage.getItem("theme");
  if (theme === "dark") {
    document.body.classList.add("dark");
    var radioDark = document.getElementById("radio-dark");
    if (radioDark) radioDark.checked = true;
    var radioLight = document.getElementById("radio-light");
    if (radioLight) radioLight.checked = false;
  }
}

function syncFormWithStatut() {
  for (var cle in statutSurLaPage) {
    var cb = document.getElementById("check-" + cle);
    if (cb) cb.checked = !!statutSurLaPage[cle];
  }
}

// ===================================================
// Initialisation
// ===================================================

window.onload = function() {

  // Restaurer le thème sauvegardé dès le chargement
  appliquerThemeSauvegarde();

  // 1.1.2 — clic temp → console + style vert
  var ligneTemp = document.getElementById("temp");
  if (ligneTemp) {
    ligneTemp.addEventListener("click", function() {
      console.log("Le paragraphe a été cliqué");
      this.setAttribute("style", "color: green; font-weight: bold;");
    });
  }

  var estAccueil = !!document.getElementById("config-panel");
  if (!estAccueil) return;

  // Bouton "Configuration" dans la nav → affiche/cache le panneau
  var toggleBtn = document.getElementById("config-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", function(e) {
      e.preventDefault();
      var panel = document.getElementById("config-panel");
      var visible = window.getComputedStyle(panel).display !== "none";
      panel.style.display = visible ? "none" : "block";
    });
  }

  // Checkboxes
  for (var cle in statutSurLaPage) {
    (function(k) {
      var cb = document.getElementById("check-" + k);
      if (cb) cb.addEventListener("change", majConfig);
    })(cle);
  }

  // Radios thème
  ["radio-light", "radio-dark"].forEach(function(id) {
    var radio = document.getElementById(id);
    if (radio) radio.addEventListener("change", majTheme);
  });

  // Recherche
  var searchForm = document.getElementById("search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", function(e) {
      e.preventDefault();
      var input = document.getElementById("search-input");
      var ville = input ? input.value.trim() : "";
      if (!ville) return;
      litDonnees(ville).then(function() { afficher(); });
    });
  }

  // Lancement
  litConfigDonnee();
};
