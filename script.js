const API_KEY = "fb26c27fd76a4e1539219ad798fb138e";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const currentBlock = document.getElementById("current");
const hourlyBlock = document.getElementById("hourly");
const nearbyBlock = document.getElementById("nearby");
const daysBlock = document.getElementById("days");
const forecastHourly = document.getElementById("forecastHourly");
const errorBlock = document.getElementById("error");

const pages = document.querySelectorAll(".page");
const tabs = document.querySelectorAll(".nav-link");
tabs.forEach(tab => {
    tab.onclick = () => {
        tabs.forEach(t => t.classList.remove("active", "text-white"));
        tab.classList.add("active", "text-white");

        pages.forEach(p => p.classList.add("d-none"));
        document.getElementById(tab.dataset.page).classList.remove("d-none");
    };
});
searchBtn.onclick = () => {
    if (cityInput.value.trim()) loadByCity(cityInput.value.trim());
};
navigator.geolocation?.getCurrentPosition(pos => {
    loadByCoords(pos.coords.latitude, pos.coords.longitude);
});
function loadByCity(city) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`)
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(data => {
            cityInput.value = data.name;
            errorBlock.classList.add("d-none");

            renderToday(data);
            loadForecast(data.coord.lat, data.coord.lon);
            loadNearby(data.coord.lat, data.coord.lon);
        })
        .catch(() => errorBlock.classList.remove("d-none"));
}

function loadByCoords(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
        .then(r => r.json())
        .then(data => {
            cityInput.value = data.name;
            renderToday(data);
            loadForecast(lat, lon);
            loadNearby(lat, lon);
        });
}
function renderToday(d) {
    currentBlock.innerHTML = `
        <h6 class="text-teal">CURRENT WEATHER</h6>
        <div class="row align-items-center">
            <div class="col-md-4">
                <img src="https://openweathermap.org/img/wn/${d.weather[0].icon}@2x.png">
                <h1>${Math.round(d.main.temp)}°C</h1>
                <p>Feels ${Math.round(d.main.feels_like)}°</p>
                <p>Wind: ${d.wind.speed} m/s ${windDir(d.wind.deg)}</p>
            </div>
            <div class="col-md-4 text-center">
                ${d.weather[0].description}
            </div>
            <div class="col-md-4 text-end">
                <div>Sunrise: ${time(d.sys.sunrise)}</div>
                <div>Sunset: ${time(d.sys.sunset)}</div>
                <div>Duration: ${duration(d.sys.sunrise, d.sys.sunset)}</div>
            </div>
        </div>
    `;
}
function loadForecast(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
        .then(r => r.json())
        .then(data => {
            renderDays(data.list);
            renderHourly(data.list.slice(0, 6));
        });
}

function renderDays(list) {
    daysBlock.innerHTML = "";
    const days = {};

    list.forEach(item => {
        const day = item.dt_txt.split(" ")[0];
        if (!days[day]) days[day] = [];
        days[day].push(item);
    });

    Object.keys(days).slice(0, 5).forEach((day, index) => {
        const d = days[day][0];
        const el = document.createElement("div");
        el.className = "card p-3 text-center";
        if (index === 0) el.classList.add("border-primary");

        el.innerHTML = `
            <div>${weekDay(day)}</div>
            <div>${day}</div>
            <img src="https://openweathermap.org/img/wn/${d.weather[0].icon}.png">
            <div>${Math.round(d.main.temp)}°C</div>
        `;

        el.onclick = () => {
            document.querySelectorAll("#days .card")
                .forEach(c => c.classList.remove("border-primary"));
            el.classList.add("border-primary");
            renderHourly(days[day]);
        };

        daysBlock.append(el);
    });
}

function renderHourly(list) {
    forecastHourly.innerHTML = "<h6 class='text-teal'>HOURLY</h6>";
    list.forEach(i => {
        forecastHourly.innerHTML += `
            <div>
                ${i.dt_txt.split(" ")[1]}
                ${Math.round(i.main.temp)}°
                ${i.weather[0].description}
                | Wind: ${i.wind.speed} m/s ${windDir(i.wind.deg)}
            </div>
        `;
    });
}
function loadNearby(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/find?lat=${lat}&lon=${lon}&cnt=4&appid=${API_KEY}&units=metric`)
        .then(r => r.json())
        .then(data => {
            nearbyBlock.innerHTML = "<h6 class='text-teal'>NEARBY PLACES</h6>";
            data.list.forEach(c => {
                nearbyBlock.innerHTML += `
                    <div class="d-flex justify-content-between border p-2 mb-2">
                        <span>${c.name}</span>
                        <span>
                            <img src="https://openweathermap.org/img/wn/${c.weather[0].icon}.png">
                            ${Math.round(c.main.temp)}°C
                        </span>
                    </div>
                `;
            });
        });
}
function time(t) {
    return new Date(t * 1000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function duration(a, b) {
    const diff = b - a;
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    return `${h}:${m}`;
}

function weekDay(dateStr) {
    return new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" });
}

function windDir(deg) {
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(deg / 45) % 8];
}
