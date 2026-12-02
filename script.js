
console.log("JS FILE CONNECTED");
const form=document.getElementById("city-search");
const cityInput=document.getElementById("city-input");
const cityName=document.getElementById("city-name");

const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snowfall",
    73: "Moderate snowfall",
    75: "Heavy snowfall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail"
};

const weatherIcons = {
    0: "☀️",
    1: "🌤️",
    2: "⛅",
    3: "☁️",
    45: "🌫️",
    48: "🌫️",
    51: "🌦️",
    53: "🌦️",
    55: "🌧️",
    56: "🌧️",
    57: "🌧️",
    61: "🌧️",
    63: "🌧️",
    65: "🌧️",
    66: "🌧️",
    67: "🌧️",
    71: "🌨️",
    73: "❄️",
    75: "❄️",
    77: "❄️",
    80: "🌦️",
    81: "🌧️",
    82: "⛈️",
    85: "🌨️",
    86: "❄️",
    95: "⛈️",
    96: "⛈️",
    99: "⛈️"
};

const loadingMessage=document.getElementById("loadingMessage");

const hourlyScrollContainer = document.getElementById("hourly-container");

document.getElementById("scroll-left").addEventListener("click", function() {
    hourlyScrollContainer.scrollBy({
        left: -300,
        behavior: "smooth"
    });
});

document.getElementById("scroll-right").addEventListener("click", function() {
    hourlyScrollContainer.scrollBy({
        left: 300,
        behavior: "smooth"
    });
});

form.addEventListener("submit",async function(event){
    event.preventDefault();
    const city=cityInput.value.trim();

    if(city===""){
        loadingMessage.textContent="";
        alert("Please enter a city!");
        return;
    }

    try{
        loadingMessage.textContent="Fetching Weather Data......";

        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response= await fetch(url);

        if(!response.ok){
            throw new Error("Geocoding request failed. Please try again.")
        };

        const data=await response.json();

        if(!data.results||data.results.length===0){
            loadingMessage.textContent="";
            alert("City not found!");
            return;
        }

        const location=data.results[0];

        const latitude=location.latitude;
        const longitude=location.longitude;

        const temperatureUnit=document.querySelector('input[name="temperature"]:checked').value;
        const windUnit=document.querySelector('input[name="wndspd"]:checked').value;
        const precipitationUnit=document.querySelector('input[name="prcptn"]:checked').value;

        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&temperature_unit=${temperatureUnit}&wind_speed_unit=${windUnit}&precipitation_unit=${precipitationUnit}&timezone=auto`;

        const weatherResponse=await fetch(weatherURL);

        if(!weatherResponse.ok){
            throw new Error("Weather condition request failed. Please try again.")
        };

        const weatherData=await weatherResponse.json();

        cityName.textContent= location.name;
        console.log(weatherData);

        const current=weatherData.current;

        const temperature=document.getElementById("temperature");
        temperature.textContent=`${current.temperature_2m} °`;

        const feelslike=document.getElementById("feels-like");
        feelslike.textContent=`${current.apparent_temperature} °`;

        const humidity=document.getElementById("humidity");
        humidity.textContent=`${current.relative_humidity_2m} %`;

        const wind=document.getElementById("wind");
        wind.textContent=`${current.wind_speed_10m} ${windUnit}`;

        const precipitation=document.getElementById("precipitation");
        precipitation.textContent=`${current.precipitation} ${precipitationUnit}`;

        console.log(weatherData.daily);

        const daily=weatherData.daily;
        const dailyContainer=document.getElementById("daily-container");
        dailyContainer.innerHTML="";

        daily.time.forEach((date,i) => {
            const formattedDate = new Date(date).toLocaleDateString("en-US", {
                weekday: "short"
            });

            const dailyElement=document.createElement("div");

            dailyElement.innerHTML=`
                <p class="day">${formattedDate}</p>
                <p>Max:${daily.temperature_2m_max[i]} °</p>
                <p>Min:${daily.temperature_2m_min[i]} °</p>
                <p>${weatherIcons[daily.weather_code[i]]||"🌡️"} ${weatherDescriptions[daily.weather_code[i]]|| "Unknown Conditions"}</p>
            `;

            dailyContainer.appendChild(dailyElement);
        });

        console.log(weatherData.hourly);

        const hourly=weatherData.hourly;
        const hourlyContainer=document.getElementById('hourly-container');
        hourlyContainer.innerHTML="";

        for(let i=0;i<24;i++){
            const formattedTime = new Date(hourly.time[i]).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true
            });

            const hourlyElement=document.createElement("div");

            hourlyElement.innerHTML=`
                <p>${formattedTime}</p>
                <p>Temperature:${hourly.temperature_2m[i]} °</p>
                <p>${weatherIcons[hourly.weather_code[i]]||"🌡️"} ${weatherDescriptions[hourly.weather_code[i]]||"Unknown Conditions"}</p>
            `;

            hourlyContainer.appendChild(hourlyElement);
        }

        console.log(weatherData.current.weather_code);
        console.log(weatherData.hourly.weather_code);
        console.log(weatherData.daily.weather_code);

        const currentCode=weatherData.current.weather_code;
        const currentWeather=document.getElementById("currentWeather");

        currentWeather.innerText=weatherDescriptions[currentCode]|| "Unknown Conditions";

        const currentIcon=document.getElementById("currentWeatherIcon");
        currentIcon.textContent=weatherIcons[currentCode]|| "🌡️";

        loadingMessage.textContent="";

    } catch(error) {
        console.error(error);
        loadingMessage.textContent="Unable to fetch weather data. Please try again.";
    }

});
