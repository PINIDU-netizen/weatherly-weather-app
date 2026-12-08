

// ======================================
// SKYCAST WEATHER APP
// ======================================

// Add your NEW OpenWeather API Key here
const API_KEY = "b00517881fb216693becca6b6b5b8366";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

// ======================================
// SEARCH BUTTON
// ======================================

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name!";
        return;
    }

    getWeather(city);
});

// Search using Enter key
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});

// ======================================
// CHANGE BACKGROUND BASED ON WEATHER
// ======================================

function changeWeatherBackground(condition) {

    const weatherCondition = condition.toLowerCase();

    document.body.classList.remove(
        "weather-clear",
        "weather-clouds",
        "weather-rain",
        "weather-storm",
        "weather-snow",
        "weather-default"
    );

    if (weatherCondition === "clear") {
        document.body.classList.add("weather-clear");
    }
    else if (weatherCondition === "clouds") {
        document.body.classList.add("weather-clouds");
    }
    else if (
        weatherCondition === "rain" ||
        weatherCondition === "drizzle"
    ) {
        document.body.classList.add("weather-rain");
    }
    else if (weatherCondition === "thunderstorm") {
        document.body.classList.add("weather-storm");
    }
    else if (weatherCondition === "snow") {
        document.body.classList.add("weather-snow");
    }
    else {
        document.body.classList.add("weather-default");
    }
}

// ======================================
// GET CURRENT WEATHER
// ======================================

async function getWeather(city) {

    message.textContent = "Loading...";
    searchBtn.disabled = true;

    try {

        const url =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "City not found!");
        }

        // City name
        document.getElementById("cityName").textContent =
            `${data.name}, ${data.sys.country}`;

        // Temperature
        document.getElementById("temperature").textContent =
            `${Math.round(data.main.temp)}°C`;

        // Weather description
        document.getElementById("description").textContent =
            data.weather[0].description;

        // Humidity
        document.getElementById("humidity").textContent =
            `${data.main.humidity}%`;

        // Wind speed
        document.getElementById("wind").textContent =
            `${data.wind.speed} m/s`;

        // Date
        document.getElementById("date").textContent =
            new Date().toDateString();

        // Weather icon
        const icon = data.weather[0].icon;

        document.getElementById("weatherIcon").src =
            `https://openweathermap.org/img/wn/${icon}@2x.png`;

        // Dynamic background
        changeWeatherBackground(data.weather[0].main);

        // Load 5 day forecast
        await getForecast(data.coord.lat, data.coord.lon);

        message.textContent = "";

    }
    catch (error) {

        message.textContent = error.message;

    }
    finally {

        searchBtn.disabled = false;

    }
}

// ======================================
// GET 5 DAY FORECAST
// ======================================

async function getForecast(lat, lon) {

    const url =
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Forecast unavailable");
    }

    const daily = {};

    // Group forecasts by date
    data.list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!daily[date]) {
            daily[date] = [];
        }

        daily[date].push(item);

    });

    const days = Object.values(daily).slice(0, 5);

    const forecast = document.getElementById("forecast");

    forecast.innerHTML = "";

    // Create forecast cards
    days.forEach(day => {

        // Select forecast closest to noon
        const selected = day.reduce((best, item) => {

            const hour = Number(item.dt_txt.slice(11, 13));
            const bestHour = Number(best.dt_txt.slice(11, 13));

            return Math.abs(hour - 12) < Math.abs(bestHour - 12)
                ? item
                : best;

        });

        const date = new Date(selected.dt * 1000);

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const icon = selected.weather[0].icon;

        const temp = Math.round(selected.main.temp);

        const description = selected.weather[0].description;

        const card = document.createElement("div");
        card.className = "forecast-card";

        const dayText = document.createElement("p");
        dayText.textContent = dayName;

        const img = document.createElement("img");
        img.src = `https://openweathermap.org/img/wn/${icon}.png`;
        img.alt = description;

        const tempText = document.createElement("h3");
        tempText.textContent = `${temp}°C`;

        const descText = document.createElement("p");
        descText.textContent = description;

        card.append(dayText, img, tempText, descText);

        forecast.appendChild(card);

    });

}
