const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");
const locationNameEl = document.getElementById("locationName");
const tempEl = document.getElementById("temp");
const conditionEl = document.getElementById("condition");
const windEl = document.getElementById("wind");

const WEATHER_CODES = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  80: "Rain showers",
  95: "Thunderstorm"
};

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

async function fetchWeather(city) {
  const cleanCity = city.trim();
  if (!cleanCity) {
    setStatus("Type a city name first.", true);
    return;
  }

  setStatus("Loading weather...");
  resultEl.classList.add("hidden");
  searchBtn.disabled = true;

  try {
    // Step 1: Convert city name -> latitude & longitude
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanCity)}&count=1`;
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) throw new Error("Geocoding request failed.");
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`No city found for "${cleanCity}".`);
    }

    const place = geoData.results[0];

    // Step 2: Fetch current weather for those coordinates
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&current=temperature_2m,weather_code,wind_speed_10m`;
    const weatherRes = await fetch(weatherUrl);
    if (!weatherRes.ok) throw new Error("Weather request failed.");
    const weatherData = await weatherRes.json();

    const current = weatherData.current;
    locationNameEl.textContent = `${place.name}, ${place.country}`;
    tempEl.textContent = `${Math.round(current.temperature_2m)}°C`;
    conditionEl.textContent = WEATHER_CODES[current.weather_code] || `Code ${current.weather_code}`;
    windEl.textContent = `Wind: ${current.wind_speed_10m} km/h`;

    resultEl.classList.remove("hidden");
    setStatus("Updated just now.");
  } catch (err) {
    setStatus(err.message || "Something went wrong.", true);
  } finally {
    searchBtn.disabled = false;
  }
}

searchBtn.addEventListener("click", () => fetchWeather(cityInput.value));

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") fetchWeather(cityInput.value);
});

document.querySelectorAll(".chip").forEach((btn) => {
  btn.addEventListener("click", () => {
    const city = btn.dataset.city;
    cityInput.value = city;
    fetchWeather(city);
  });
});

// Load a default city on first open
fetchWeather("Karachi");