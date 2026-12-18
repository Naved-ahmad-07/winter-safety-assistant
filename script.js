
// =====================================
// WINTER SAFETY ASSISTANT
// JavaScript + Open-Meteo Weather API
// =====================================

// 1. Weather condition ko readable text mein badalna

function getWeatherDescription(code) {

    const weatherCodes = {
        0: "Clear Sky ☀️",
        1: "Mostly Clear 🌤️",
        2: "Partly Cloudy ⛅",
        3: "Cloudy ☁️",
        45: "Foggy 🌫️",
        48: "Foggy 🌫️",
        51: "Light Drizzle 🌦️",
        53: "Drizzle 🌧️",
        55: "Heavy Drizzle 🌧️",
        61: "Light Rain 🌧️",
        63: "Rain 🌧️",
        65: "Heavy Rain 🌧️",
        71: "Light Snow ❄️",
        73: "Snowfall ❄️",
        75: "Heavy Snow ❄️",
        80: "Rain Showers 🌦️",
        81: "Rain Showers 🌧️",
        82: "Heavy Rain Showers 🌧️",
        95: "Thunderstorm ⛈️"
    };

    return weatherCodes[code] || "Weather condition unavailable";
}


// 2. Main weather function

async function getWeather() {

    // City input lena
    const city = document.getElementById("city").value.trim();

    const result = document.getElementById("weatherResult");
    const alert = document.getElementById("alertMessage");

    // Empty input check
    if (city === "") {
        result.innerHTML = "Please enter a city name!";
        return;
    }

    // Loading message
    result.innerHTML = "Loading weather data... ⏳";
    alert.innerHTML = "Checking weather conditions...";

    try {

        // 3. City ko coordinates mein convert karna

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Location service unavailable");
        }

        const geoData = await geoResponse.json();

        // City nahi mili toh error
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // 4. Weather API call

        
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=auto`;


        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather service unavailable");
        }

        const weatherData = await weatherResponse.json();

        // 5. Weather information extract karna

        const current = weatherData.current;

        const temperature = current.temperature_2m;
        const feelsLike = current.apparent_temperature;
        const humidity = current.relative_humidity_2m;
        const wind = current.wind_speed_10m;
        const condition = getWeatherDescription(current.weather_code);

        // 6. Website par weather display karna

        result.innerHTML = `
            <h3>📍 ${location.name}, ${location.country}</h3>

            <h2>${temperature}°C</h2>

            <p>${condition}</p>

            <p>🌡️ Feels Like: ${feelsLike}°C</p>

            <p>💧 Humidity: ${humidity}%</p>

            <p>💨 Wind Speed: ${wind} km/h</p>
        `;

        // 7. Winter safety advice

        let advice = "";

        if (feelsLike <= 5) {

            advice = "Very cold conditions! Wear multiple warm layers, cover your head and hands, and limit unnecessary outdoor exposure.";

        } else if (feelsLike <= 10) {

            advice = "Cold weather! Wear a warm jacket, socks and comfortable winter clothing.";

        } else if (feelsLike <= 18) {

            advice = "Cool weather! Keep a light jacket or sweater with you.";

        } else {

            advice = "Weather is relatively mild. Stay comfortable and check local weather updates.";
        }

        alert.innerHTML = `
            <strong>❄️ Winter Safety Advice:</strong>
            <p>${advice}</p>
        `;

            // 9. Seven-day forecast display

        const daily = weatherData.daily;

        const forecastHTML = daily.time.map((date, index) => {

            const day = new Date(date + "T00:00:00")
                .toLocaleDateString("en-IN", {
                    weekday: "short"
                });

            const description = getWeatherDescription(
                daily.weather_code[index]
            );

            return `
                <div class="forecast-card">
                    <h3>${day}</h3>
                    <p>${description}</p>
                    <p class="temp">
                        ${daily.temperature_2m_max[index]}°C
                    </p>
                    <p>
                        Low: ${daily.temperature_2m_min[index]}°C
                    </p>
                </div>
            `;

        }).join("");

        document.getElementById("forecastResult").innerHTML =
            forecastHTML;


        // 10. Smart clothing suggestions

        const clothing = document.getElementById("clothingResult");

        if (feelsLike <= 5) {

            clothing.innerHTML = `
                <h3>🧥 Very Cold Weather</h3>
                <p>• Wear a thermal inner layer.</p>
                <p>• Wear a thick winter jacket.</p>
                <p>• Use gloves, cap and woollen socks.</p>
                <p>• Cover your ears and neck.</p>
            `;

        } else if (feelsLike <= 10) {

            clothing.innerHTML = `
                <h3>🧣 Cold Weather</h3>
                <p>• Wear a warm sweater.</p>
                <p>• Use a jacket.</p>
                <p>• Carry a scarf.</p>
                <p>• Wear comfortable closed shoes.</p>
            `;

        } else if (feelsLike <= 18) {

            clothing.innerHTML = `
                <h3>🧥 Cool Weather</h3>
                <p>• Wear a light jacket.</p>
                <p>• Carry a sweater.</p>
                <p>• Choose comfortable clothes.</p>
            `;

        } else {

            clothing.innerHTML = `
                <h3>☀️ Mild Weather</h3>
                <p>• Wear comfortable clothes.</p>
                <p>• Keep a light layer if needed.</p>
                <p>• Stay hydrated.</p>
            `;
        }

    }


    


    // 8. Error handling

    catch (error) {

        result.innerHTML = "⚠️ " + error.message;

        alert.innerHTML =
            "Please try again or check your internet connection.";

        console.error("Weather Error:", error);
    }

}
