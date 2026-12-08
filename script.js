

//
const API_KEY = "YOUR_API_KEY";

const searchInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");

async function getWeather(city) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) throw new Error("City not found");

        const data = await response.json();

        document.getElementById("city-name").textContent = data.name;
        document.getElementById("temperature").textContent =
            `${Math.round(data.main.temp)}°C`;
        document.getElementById("description").textContent =
            data.weather[0].description;
        document.getElementById("humidity").textContent =
            `${data.main.humidity}%`;
        document.getElementById("wind").textContent =
            `${data.wind.speed} m/s`;

        document.getElementById("weather-icon").src =
            `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

        document.getElementById("date").textContent =
            new Date().toDateString();

        changeWeatherBackground(data.weather[0].main);
        getForecast(data.coord.lat, data.coord.lon);

    } catch (error) {
        alert("City not found. Please try again!");
    }
}

async function getForecast(lat, lon) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) throw new Error("Forecast unavailable");

        const data = await response.json();
        const container = document.getElementById("forecast");
        container.innerHTML = "";

        const days = data.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        ).slice(0, 5);

        days.forEach(day => {
            const card = document.createElement("div");
            card.className = "forecast-card";

            card.innerHTML = `
                <h3>${new Date(day.dt * 1000).toLocaleDateString("en-US", {
                    weekday: "short"
                })}</h3>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
                <p>${Math.round(day.main.temp)}°C</p>
                <p>${day.weather[0].main}</p>
            `;

            container.appendChild(card);
        });
    } catch (error) {
        console.error(error);
    }
}

function changeWeatherBackground(weather) {
    document.body.classList.remove(
        "weather-clear", "weather-clouds", "weather-rain",
        "weather-storm", "weather-snow", "weather-default"
    );

    const condition = weather.toLowerCase();

    if (condition.includes("clear")) {
        document.body.classList.add("weather-clear");
    } else if (condition.includes("cloud")) {
        document.body.classList.add("weather-clouds");
    } else if (condition.includes("rain") || condition.includes("drizzle")) {
        document.body.classList.add("weather-rain");
    } else if (condition.includes("thunder")) {
        document.body.classList.add("weather-storm");
    } else if (condition.includes("snow")) {
        document.body.classList.add("weather-snow");
    } else {
        document.body.classList.add("weather-default");
    }
}

searchBtn.addEventListener("click", () => {
    const city = searchInput.value.trim();
    if (city) getWeather(city);
});

searchInput.addEventListener("keypress", event => {
    if (event.key === "Enter") {
        const city = searchInput.value.trim();
        if (city) getWeather(city);
    }
});

getWeather("Colombo");
 ======================================
// SKYCAST WEATHER APP
// ======================================
       
