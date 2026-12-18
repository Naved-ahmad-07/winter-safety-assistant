
// =============================================
// WINTERGUARD - SMART WINTER WEATHER DASHBOARD
// Open-Meteo API | No API key required
// =============================================

// 1. Weather descriptions

function getWeatherDescription(code) {
    const weatherCodes = {
        0: "Clear Sky",
        1: "Mostly Clear",
        2: "Partly Cloudy",
        3: "Cloudy",
        45: "Foggy",
        48: "Depositing Rime Fog",
        51: "Light Drizzle",
        53: "Drizzle",
        55: "Heavy Drizzle",
        56: "Freezing Drizzle",
        57: "Heavy Freezing Drizzle",
        61: "Light Rain",
        63: "Rain",
        65: "Heavy Rain",
        66: "Freezing Rain",
        67: "Heavy Freezing Rain",
        71: "Light Snow",
        73: "Snowfall",
        75: "Heavy Snow",
        77: "Snow Grains",
        80: "Rain Showers",
        81: "Rain Showers",
        82: "Heavy Rain Showers",
        85: "Snow Showers",
        86: "Heavy Snow Showers",
        95: "Thunderstorm",
        96: "Thunderstorm with Hail",
        99: "Heavy Thunderstorm with Hail"
    };

    return weatherCodes[code] || "Weather Unavailable";
}


// 2. Weather icon helper

function getWeatherIcon(code) {
    if ([0].includes(code)) return "☀️";
    if ([1].includes(code)) return "🌤️";
    if ([2].includes(code)) return "⛅";
    if ([3].includes(code)) return "☁️";
    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
    if ([95, 96, 99].includes(code)) return "⛈️";

    return "🌡️";
}


// 3. Loading animation

function showLoading() {
    document.getElementById("weatherResult").innerHTML = `
        <div class="loading-state">
            <div class="weather-spinner"></div>
            <strong>Fetching weather information...</strong>
            <p>Getting the latest weather for your city.</p>
        </div>
    `;

    document.getElementById("forecastResult").innerHTML = `
        <div class="loading-state">
            <div class="weather-spinner"></div>
            <p>Loading 7-day forecast...</p>
        </div>
    `;

    document.getElementById("clothingResult").innerHTML = `
        <div class="loading-state">
            <div class="weather-spinner"></div>
            <p>Preparing your clothing recommendations...</p>
        </div>
    `;
}


// 4. Main weather function

async function getWeather() {

    const cityInput = document.getElementById("city");
    const result = document.getElementById("weatherResult");
    const alertMessage = document.getElementById("alertMessage");
    const forecastResult = document.getElementById("forecastResult");
    const clothingResult = document.getElementById("clothingResult");
    const searchButton = document.querySelector(".search-button");
    const alertPanel = document.querySelector(".alert");

    const city = cityInput.value.trim();

    // Empty input validation

    if (!city) {
        result.innerHTML = `
            <div class="error-state">
                <span>⚠️</span>
                Please enter a city name before searching.
            </div>
        `;

        cityInput.focus();
        return;
    }

    // Loading state

    searchButton.disabled = true;
    searchButton.innerHTML = "Checking... ⏳";

    showLoading();

    alertMessage.textContent = "Analyzing local weather conditions...";

    alertPanel.classList.remove(
        "alert-safe",
        "alert-warning",
        "alert-danger"
    );

    try {

        // 5. Find city coordinates

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Location service is temporarily unavailable.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // 6. Fetch current and 7-day weather

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather service is temporarily unavailable.");
        }

        const weatherData = await weatherResponse.json();

        // 7. Extract weather details

        const current = weatherData.current;

        const temperature = current.temperature_2m;
        const feelsLike = current.apparent_temperature;
        const humidity = current.relative_humidity_2m;
        const wind = current.wind_speed_10m;
        const weatherCode = current.weather_code;

        const condition = getWeatherDescription(weatherCode);
        const weatherIcon = getWeatherIcon(weatherCode);

        const formatTemp = value => `${Math.round(value)}°C`;

        // 8. Display premium current weather card

        result.innerHTML = `
            <div class="current-weather-card">

                <div class="weather-location">
                    <div>
                        <span class="weather-label">CURRENT CONDITIONS</span>
                        <h3>📍 ${location.name}, ${location.country}</h3>
                    </div>
                    <span class="live-indicator">
                        <span></span> LIVE
                    </span>
                </div>

                <div class="weather-main">
                    <div class="temperature-display">
                        <span class="main-weather-icon">${weatherIcon}</span>
                        <div>
                            <div class="main-temperature">
                                ${formatTemp(temperature)}
                            </div>
                            <p>${condition}</p>
                        </div>
                    </div>

                    <div class="feels-display">
                        <span>FEELS LIKE</span>
                        <strong>${formatTemp(feelsLike)}</strong>
                    </div>
                </div>

                <div class="weather-stats">

                    <div class="weather-stat">
                        <span>🌡️</span>
                        <div>
                            <small>Feels Like</small>
                            <strong>${formatTemp(feelsLike)}</strong>
                        </div>
                    </div>

                    <div class="weather-stat">
                        <span>💧</span>
                        <div>
                            <small>Humidity</small>
                            <strong>${humidity}%</strong>
                        </div>
                    </div>

                    <div class="weather-stat">
                        <span>💨</span>
                        <div>
                            <small>Wind Speed</small>
                            <strong>${wind} km/h</strong>
                        </div>
                    </div>

                </div>
            </div>
        `;


        // 9. Dynamic winter safety alert

        let advice = "";
        let alertType = "alert-safe";
        let alertTitle = "Weather Safety Update";
        let alertIcon = "✅";

        if (feelsLike <= 5) {

            alertType = "alert-danger";
            alertTitle = "Extreme Cold Warning";
            alertIcon = "🚨";

            advice = "Very cold conditions! Wear multiple warm layers, cover your head, hands and feet, and limit unnecessary outdoor exposure. Check on children and older adults.";

        } else if (feelsLike <= 10) {

            alertType = "alert-warning";
            alertTitle = "Cold Weather Advisory";
            alertIcon = "⚠️";

            advice = "Cold weather detected. Wear a warm jacket, thermal layers, socks and gloves. Avoid prolonged exposure to cold.";

        } else if (feelsLike <= 18) {

            alertType = "alert-warning";
            alertTitle = "Cool Weather Advisory";
            alertIcon = "🧣";

            advice = "Cool conditions expected. Keep a light jacket or sweater with you and stay comfortable.";

        } else {

            alertType = "alert-safe";
            alertTitle = "Weather Looks Comfortable";
            alertIcon = "✅";

            advice = "The current feels-like temperature is relatively mild. Stay hydrated, dress comfortably and keep checking local weather updates.";
        }

        alertPanel.classList.remove(
            "alert-safe",
            "alert-warning",
            "alert-danger"
        );

        alertPanel.classList.add(alertType);

        alertMessage.innerHTML = `
            <strong>${alertIcon} ${alertTitle}</strong>
            <p>${advice}</p>
            <small>Based on the current feels-like temperature of ${formatTemp(feelsLike)}.</small>
        `;


        // 10. Seven-day forecast

        const daily = weatherData.daily;

        const forecastHTML = daily.time.map((date, index) => {

            const day = new Date(date + "T00:00:00")
                .toLocaleDateString("en-IN", {
                    weekday: "short"
                });

            const dateLabel = new Date(date + "T00:00:00")
                .toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short"
                });

            const maxTemp = daily.temperature_2m_max[index];
            const minTemp = daily.temperature_2m_min[index];
            const code = daily.weather_code[index];

            const icon = getWeatherIcon(code);
            const description = getWeatherDescription(code);

            return `
                <div class="forecast-card">

                    <span class="forecast-date">${dateLabel}</span>

                    <h3>${day}</h3>

                    <div class="forecast-icon">${icon}</div>

                    <p class="forecast-condition">${description}</p>

                    <p class="temp">${formatTemp(maxTemp)}</p>

                    <p class="forecast-low">
                        Low: ${formatTemp(minTemp)}
                    </p>

                </div>
            `;

        }).join("");

        forecastResult.innerHTML = forecastHTML;


        // 11. Smart clothing suggestions

        let clothingHTML = "";

        if (feelsLike <= 5) {

            clothingHTML = `
                <div class="clothing-advice">
                    <div class="clothing-title">
                        <span>🥶</span>
                        <div>
                            <h3>Extreme Cold Outfit</h3>
                            <p>Maximum warmth recommended</p>
                        </div>
                    </div>

                    <div class="clothing-list">
                        <p>🧥 Wear thermal inner layers and a thick winter jacket.</p>
                        <p>🧤 Use gloves, a warm cap and woollen socks.</p>
                        <p>🧣 Cover your neck, ears and face.</p>
                        <p>👢 Wear warm, comfortable footwear.</p>
                    </div>
                </div>
            `;

        } else if (feelsLike <= 10) {

            clothingHTML = `
                <div class="clothing-advice">
                    <div class="clothing-title">
                        <span>🧣</span>
                        <div>
                            <h3>Cold Weather Outfit</h3>
                            <p>Stay warm and comfortable</p>
                        </div>
                    </div>

                    <div class="clothing-list">
                        <p>🧥 Wear a warm sweater or jacket.</p>
                        <p>🧣 Carry a scarf or muffler.</p>
                        <p>🧤 Use gloves if going outdoors.</p>
                        <p>👟 Wear comfortable closed shoes.</p>
                    </div>
                </div>
            `;

        } else if (feelsLike <= 18) {

            clothingHTML = `
                <div class="clothing-advice">
                    <div class="clothing-title">
                        <span>🧥</span>
                        <div>
                            <h3>Cool Weather Outfit</h3>
                            <p>Light winter protection is enough</p>
                        </div>
                    </div>

                    <div class="clothing-list">
                        <p>🧥 Carry a light jacket or sweater.</p>
                        <p>👕 Wear comfortable layered clothing.</p>
                        <p>🧣 Keep a scarf handy for cooler evenings.</p>
                    </div>
                </div>
            `;

        } else {

            clothingHTML = `
                <div class="clothing-advice">
                    <div class="clothing-title">
                        <span>☀️</span>
                        <div>
                            <h3>Comfortable Weather Outfit</h3>
                            <p>Keep your outfit light and comfortable</p>
                        </div>
                    </div>

                    <div class="clothing-list">
                        <p>👕 Choose comfortable everyday clothes.</p>
                        <p>🧥 Keep a light layer if needed.</p>
                        <p>💧 Stay hydrated throughout the day.</p>
                    </div>
                </div>
            `;
        }

        clothingResult.innerHTML = clothingHTML;

    }

    catch (error) {

        result.innerHTML = `
            <div class="error-state">
                <span>⚠️</span>
                <div>
                    <strong>Unable to get weather</strong>
                    <p>${error.message}</p>
                </div>
            </div>
        `;

        forecastResult.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🌤️</span>
                <div>
                    <strong>Forecast unavailable</strong>
                    <p>Try searching for a valid city again.</p>
                </div>
            </div>
        `;

        clothingResult.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🧥</span>
                <div>
                    <strong>Recommendations unavailable</strong>
                    <p>Check the weather first.</p>
                </div>
            </div>
        `;

        alertPanel.classList.remove(
            "alert-safe",
            "alert-warning",
            "alert-danger"
        );

        alertMessage.textContent =
            "Weather information could not be retrieved. Please try again.";

        console.error("Weather Error:", error);
    }

    finally {

        searchButton.disabled = false;
        searchButton.innerHTML = 'Check Weather <span>→</span>';
    }
}


// 12. Press Enter to search

document.getElementById("city").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
