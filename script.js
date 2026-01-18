const API_KEY = "db61d9af011ada341fa03c6f26ecca0e";

const form = document.getElementById("weatherForm");
const result = document.getElementById("result");

// 🔔 Enable browser notifications
function enableNotifications() {
  if ("Notification" in window) {
    Notification.requestPermission().then(permission => {
      if (permission === "granted") {
        alert("Weather notifications enabled!");
      } else {
        alert("Notification permission denied.");
      }
    });
  }
}

// 🔔 Send notification
function sendWeatherNotification(title, message) {
  if (Notification.permission === "granted") {
    new Notification(title, {
      body: message,
      icon: "https://cdn-icons-png.flaticon.com/512/1779/1779940.png"
    });
  }
}

// 🌦 Fetch weather
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const location = document.getElementById("location").value.trim();
  let url = "";

  // Pincode detection
  if (/^\d{6}$/.test(location)) {
    url = `https://api.openweathermap.org/data/2.5/weather?zip=${location},IN&appid=${API_KEY}&units=metric`;
  } else {
    url = `https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${API_KEY}&units=metric`;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Invalid location");

    const data = await response.json();

    const temp = data.main.temp;
    const condition = data.weather[0].main;
    const humidity = data.main.humidity;
    const wind = data.wind.speed;

    let advisory = "Weather is normal";

    if (condition.includes("Rain")) {
      advisory = "🌧 Carry an umbrella";
      sendWeatherNotification("Rain Alert", "Rain expected. Carry an umbrella!");
    }

    if (temp > 38) {
      advisory = "🔥 Extreme heat warning";
      sendWeatherNotification("Heat Alert", "High temperature detected. Stay hydrated!");
    }

    if (temp < 10) {
      advisory = "❄ Cold weather warning";
      sendWeatherNotification("Cold Alert", "Cold conditions detected. Wear warm clothes!");
    }

    result.innerHTML = `
      <h3>${data.name}</h3>
      <p>🌡 Temperature: ${temp}°C</p>
      <p>🌥 Condition: ${condition}</p>
      <p>💧 Humidity: ${humidity}%</p>
      <p>💨 Wind Speed: ${wind} m/s</p>
      <h4>⚠ Advisory: ${advisory}</h4>
    `;

  } catch (error) {
    result.innerHTML = "<p>❌ Unable to fetch weather data.</p>";
  }
});

// ⏱ Auto check every 30 minutes
setInterval(() => {
  const location = document.getElementById("location").value;
  if (location) {
    form.dispatchEvent(new Event("submit"));
  }
}, 30 * 60 * 1000);
