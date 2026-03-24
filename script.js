const input = document.getElementById("cityInput");
const button = document.getElementById("searchBtn");
const result = document.getElementById("result");

button.addEventListener("click", async function () {
  const city = input.value.trim();
  if (city === "") {
    result.innerHTML = "Куоратын аатын суруйууй";
    return;
  }
  result.innerHTML = "Загрузка...";

  try {
    const geoResponse = await fetch(`https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(city)}&format=json&limit=1`);
    const geoData = await geoResponse.json();

    if (geoData.length === 0) {
      result.innerHTML = "Город не найден";
      return;
    }

    const lat = geoData[0].lat;
    const lon = geoData[0].lon;
    const name = geoData[0].display_name;

    const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
    const weatherData = await weatherResponse.json();

    if (!weatherData.current_weather) {
      result.innerHTML = "Погода недоступна для этого города.";
      return;
    }

    const weatherTime = weatherData.current_weather.time;
    const temp = weatherData.current_weather.temperature;
    const wind = weatherData.current_weather.windspeed;
    const hourlyResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m`);
const hourlyData = await hourlyResponse.json();

const hoursForecast = hourlyData.hourly.time.slice(0, 4); // первые 4 часа
const temperaturesForecast = hourlyData.hourly.temperature_2m.slice(0, 4);

let forecastHtml = '<b>Прогноз на ближайшие часы:</b><br>';
for (let i = 0; i < hoursForecast.length; i++) {
  forecastHtml += `<p>${hoursForecast[i]}: ${temperaturesForecast[i]}°C</p>`;
}


    let bgColor = "";
    if (temp <= 0) {
      bgColor = "#3399ff"; 
    } else if (temp > 0 && temp <= 15) {
      bgColor = "#66cc66";
    } else if (temp > 15 && temp <= 25) {
      bgColor = "#ffae00";
    } else {
      bgColor = "#ff6666";
    }

    result.innerHTML = `
      <div class="card" style="background-color: ${bgColor};">
        <h2>${name}</h2>
        <p>Координаты: (${lat}, ${lon})</p>
        <p>Температура: ${temp}°C</p>
        <p>Ветер: ${wind} км/ч</p>
        <p>Обновлено: ${weatherTime}</p>
        ${forecastHtml}
      </div>
    `;
  } catch (error) {
    result.innerHTML = "Произошла ошибка. Попробуйте снова.";
    console.error(error);
  }
});