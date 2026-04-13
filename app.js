const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const weatherCard = document.getElementById('weather-card');
const messageEl = document.getElementById('message');

const elLocation = document.getElementById('location');
const elDate = document.getElementById('date');
const elIcon = document.getElementById('weather-icon');
const elTemp = document.getElementById('temperature');
const elDesc = document.getElementById('description');
const elHumidity = document.getElementById('humidity');
const elWind = document.getElementById('wind');
const elFeels = document.getElementById('feels-like');

// WMO weather interpretation codes → emoji + description
const WMO_CODES = {
  0:  { icon: '☀️',  desc: 'Clear sky' },
  1:  { icon: '🌤️', desc: 'Mainly clear' },
  2:  { icon: '⛅',  desc: 'Partly cloudy' },
  3:  { icon: '☁️',  desc: 'Overcast' },
  45: { icon: '🌫️', desc: 'Foggy' },
  48: { icon: '🌫️', desc: 'Icy fog' },
  51: { icon: '🌦️', desc: 'Light drizzle' },
  53: { icon: '🌦️', desc: 'Moderate drizzle' },
  55: { icon: '🌦️', desc: 'Dense drizzle' },
  61: { icon: '🌧️', desc: 'Slight rain' },
  63: { icon: '🌧️', desc: 'Moderate rain' },
  65: { icon: '🌧️', desc: 'Heavy rain' },
  71: { icon: '🌨️', desc: 'Slight snow' },
  73: { icon: '🌨️', desc: 'Moderate snow' },
  75: { icon: '🌨️', desc: 'Heavy snow' },
  77: { icon: '🌨️', desc: 'Snow grains' },
  80: { icon: '🌦️', desc: 'Slight showers' },
  81: { icon: '🌦️', desc: 'Moderate showers' },
  82: { icon: '⛈️',  desc: 'Violent showers' },
  85: { icon: '🌨️', desc: 'Snow showers' },
  86: { icon: '🌨️', desc: 'Heavy snow showers' },
  95: { icon: '⛈️',  desc: 'Thunderstorm' },
  96: { icon: '⛈️',  desc: 'Thunderstorm with hail' },
  99: { icon: '⛈️',  desc: 'Heavy thunderstorm with hail' },
};

function getWeatherInfo(code) {
  return WMO_CODES[code] || { icon: '🌡️', desc: 'Unknown' };
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

function showMessage(text, isError = false) {
  weatherCard.classList.add('hidden');
  messageEl.textContent = text;
  messageEl.className = 'message' + (isError ? ' error' : '');
}

function showCard() {
  messageEl.textContent = '';
  messageEl.className = 'message hidden';
  weatherCard.classList.remove('hidden');
}

async function geocode(city) {
  const url = `${GEOCODE_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Geocoding request failed.');
  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${city}" not found. Please try another name.`);
  }
  return data.results[0];
}

async function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'wind_speed_10m',
      'weathercode',
    ].join(','),
    timezone: 'auto',
  });
  const url = `${FORECAST_URL}?${params}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather data request failed.');
  return res.json();
}

async function search() {
  const city = searchInput.value.trim();
  if (!city) {
    showMessage('Please enter a city name.', true);
    return;
  }

  showMessage('Fetching weather…');
  searchBtn.disabled = true;

  try {
    const place = await geocode(city);
    const weather = await fetchWeather(place.latitude, place.longitude);

    const c = weather.current;
    const { icon, desc } = getWeatherInfo(c.weathercode);

    elLocation.textContent = `${place.name}${place.country ? ', ' + place.country : ''}`;
    elDate.textContent = formatDate(c.time);
    elIcon.textContent = icon;
    elTemp.textContent = `${Math.round(c.temperature_2m)}°C`;
    elDesc.textContent = desc;
    elHumidity.textContent = `${c.relative_humidity_2m}%`;
    elWind.textContent = `${Math.round(c.wind_speed_10m)} km/h`;
    elFeels.textContent = `${Math.round(c.apparent_temperature)}°C`;

    showCard();
  } catch (err) {
    showMessage(err.message, true);
  } finally {
    searchBtn.disabled = false;
  }
}

searchBtn.addEventListener('click', search);
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') search();
});
