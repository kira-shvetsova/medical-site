var CLINIC = {
  name: "Моя стоматология",
  lat: 58.008085,
  lon: 56.184141
};

var geoBtn = document.getElementById("geoBtn");
var geoStatus = document.getElementById("geoStatus");
var geoResult = document.getElementById("geoResult");
var coordsEl = document.getElementById("coords");
var osmLink = document.getElementById("osmLink");
var routeLink = document.getElementById("routeLink");
var mapEl = document.getElementById("map");

function setStatus(text) {
  if (geoStatus) geoStatus.textContent = text;
}

function setLinks(userLat, userLon) {
  var latFixed = userLat.toFixed(6);
  var lonFixed = userLon.toFixed(6);

  if (coordsEl) coordsEl.textContent = latFixed + ", " + lonFixed;
  if (geoResult) geoResult.style.display = "block";

  if (osmLink) {
    osmLink.href =
      "https://www.openstreetmap.org/?mlat=" + latFixed +
      "&mlon=" + lonFixed +
      "#map=16/" + latFixed + "/" + lonFixed;
  }

  if (routeLink) {
    routeLink.href =
      "https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=" +
      latFixed + "%2C" + lonFixed + "%3B" + CLINIC.lat + "%2C" + CLINIC.lon;
  }
}

var map = null;
var clinicMarker = null;
var userMarker = null;

function initMap() {
  if (!mapEl) return;

  if (typeof L === "undefined") {
    setStatus("Ошибка: Leaflet не загрузился. Проверь подключение leaflet.js в contacts.html.");
    return;
  }

  map = L.map("map", { scrollWheelZoom: false }).setView([CLINIC.lat, CLINIC.lon], 15);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  clinicMarker = L.marker([CLINIC.lat, CLINIC.lon]).addTo(map);
  clinicMarker.bindPopup("<b>" + CLINIC.name + "</b><br>Пермь, ул. Букирева 10").openPopup();

  setStatus("Карта загружена. Нажмите «Показать мою геолокацию».");
}

function showUserOnMap(lat, lon) {
  if (!map) return;

  var userLatLng = [lat, lon];

  if (!userMarker) {
    userMarker = L.marker(userLatLng).addTo(map).bindPopup("<b>Вы здесь</b>");
  } else {
    userMarker.setLatLng(userLatLng);
  }

  var bounds = L.latLngBounds([[CLINIC.lat, CLINIC.lon], userLatLng]);
  map.fitBounds(bounds, { padding: [40, 40] });
}

window.addEventListener("DOMContentLoaded", function () {
  initMap();

  if (!geoBtn) return;

  geoBtn.addEventListener("click", function () {
    if (!("geolocation" in navigator)) {
      setStatus("Геолокация не поддерживается вашим браузером.");
      return;
    }

    setStatus("Запрашиваю геолокацию…");

    navigator.geolocation.getCurrentPosition(
      function (pos) {
        var latitude = pos.coords.latitude;
        var longitude = pos.coords.longitude;

        setStatus("Готово! Вы отмечены на карте.");
        setLinks(latitude, longitude);
        showUserOnMap(latitude, longitude);
      },
      function (err) {
        setStatus("Не удалось получить геолокацию: " + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
});