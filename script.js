const apiKey = '958dcd711c9f79678b3618078b2a5473';

const cityInput = document.querySelector('.city-input');
const searchBtn = document.querySelector('.search-btn');
const notFoundSection = document.querySelector('.not-found');
const searchCitySection = document.querySelector('.search-city');
const weatherInfoSection = document.querySelector('.weather-info');

const countryTxt = document.querySelector('.country-txt');
const tempTxt = document.querySelector('.temp-txt');
const conditionTxt = document.querySelector('.condition-txt');
const humidityValueTxt = document.querySelector('.humidity-value-txt');
const windValueTxt = document.querySelector('.wind-value-txt');
const weatherSummaryImg = document.querySelector('.weather-summary-img');
const currentDateTxt = document.querySelector('.current-date-txt');
const forecastItemContainer = document.querySelector('.forecast-items-container');

searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') handleSearch();
});

function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        // localStorage.setItem('lastCity', city);
        updateWeatherInfo(city);
        cityInput.value = '';
        cityInput.blur();
    }
}

async function getFetchData(endpoint, city) {
    try {
        const apiUrl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&appid=${apiKey}&units=metric`;
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
        return await response.json();
    } catch (error) {
        console.error('Fetch error:', error);
        return null;
    }
}

function getWeatherIcon(id) {
    if (id >= 200 && id <= 232) return 'thunderstorm.svg';
    else if (id >= 300 && id <= 321) return 'drizzle.svg';
    else if (id >= 500 && id <= 531) return 'rain.svg';
    else if (id >= 600 && id <= 622) return 'snow.svg';
    else if (id >= 701 && id <= 781) return 'atmosphere.svg';
    else if (id === 800) return 'clear.svg';
    return 'clouds.svg';
}

function getCurrentDate() {
    return new Date().toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });
}

async function updateWeatherInfo(city) {
    const weatherData = await getFetchData('weather', city);

    if (!weatherData || weatherData.cod !== 200) {
        showDisplaySection(notFoundSection);
        return;
    }

    localStorage.setItem('lastWeather', JSON.stringify(weatherData));

    const { name: country, main: { temp, humidity }, weather, wind: { speed } } = weatherData;
    const { id, main } = weather[0];

    countryTxt.textContent = country;
    tempTxt.textContent = `${Math.round(temp)} °C`;
    humidityValueTxt.textContent = `${humidity}%`;
    conditionTxt.textContent = main;
    windValueTxt.textContent = `${speed} M/s`;
    currentDateTxt.textContent = getCurrentDate();
    weatherSummaryImg.src = `assets/weather/${getWeatherIcon(id)}`;

    await updateForecastInfo(city);
    showDisplaySection(weatherInfoSection);
}

async function updateForecastInfo(city) {
    const forecastData = await getFetchData('forecast', city);
    if (!forecastData) return;

    const todayDate = new Date().toISOString().split('T')[0];

    const filteredForecasts = forecastData.list.filter(({ dt_txt }) =>
        dt_txt.includes('12:00:00') && !dt_txt.includes(todayDate)
    );

    forecastItemContainer.innerHTML = '';
    filteredForecasts.forEach(updateForecastItems);
}

function updateForecastItems({ dt_txt: date, weather, main: { temp } }) {
    const dateFormatted = new Date(date).toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
    const weatherIcon = getWeatherIcon(weather[0].id);

    const forecastItem = `
        <div class="forecast-item">
            <h5 class="forecast-item-date regular-txt">${dateFormatted}</h5>
            <img src="assets/weather/${weatherIcon}" alt="Weather Icon" class="forecast-item-img">
            <h5 class="forecast-item-temperature">${Math.round(temp)}°C</h5>
        </div>`;

    forecastItemContainer.insertAdjacentHTML('beforeend', forecastItem);
}

function showDisplaySection(section) {
    [weatherInfoSection, searchCitySection, notFoundSection].forEach(sec => sec.style.display = 'none');
    section.style.display = 'flex';
}

document.addEventListener('DOMContentLoaded', () => {

    const lastWeather = JSON.parse(localStorage.getItem('lastWeather'));
    if (lastWeather) {
        countryTxt.textContent = lastWeather.name;
        tempTxt.textContent = `${Math.round(lastWeather.main.temp)} °C`;
        conditionTxt.textContent = lastWeather.weather[0].main;
        humidityValueTxt.textContent = `${lastWeather.main.humidity}%`;
        windValueTxt.textContent = `${lastWeather.wind.speed} M/s`;
        currentDateTxt.textContent = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });
        weatherSummaryImg.src = `assets/weather/${getWeatherIcon(lastWeather.weather[0].id)}`;

        showDisplaySection(weatherInfoSection);
    }
});
