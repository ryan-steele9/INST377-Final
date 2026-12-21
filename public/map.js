const map = L.map('map').setView([42.36, -71.06], 11)

const url = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
const options = {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}
L.tileLayer(url, options).addTo(map)

let scores = []
let zips = []
let dates = []
const markerLayer = L.layerGroup().addTo(map)

function getColor(score) {
    if (score < 3) {
        return '#2e7d32';
    }
    else if (score < 10) {
        return '#f57c00';
    }
    else {
        return '#c62828';
    }
}

async function loadData() {
    const response = await fetch('/api/forecast');
    if (!response.ok) {
        console.log(await response.text());
        alert('Request Failed');
        return;
      }
    scores = await response.json();

    const options = {
        'method': 'POST',
        'headers': {'Content-Type': 'application/json'},
        'body': JSON.stringify(scores)
    };
    const saveResponse = await fetch('/api/risk_scores', options);
    if (!saveResponse.ok) {
        console.log('Error posting scores');
    }

    const zipsResponse = await fetch('/api/zips');
    if (!zipsResponse.ok) {
        console.log('Error getting zips');
        return;
    }
    zips = await zipsResponse.json();

    dates = [...new Set(scores.map(s => s.date))]

    drawDay(0)
}

function drawDay(dayIndex) {
    markerLayer.clearLayers();
    const date = dates[dayIndex];
    document.getElementById('dayLabel').textContent = date;

    for (const z of zips) {
        const s = scores.find(x => x.zip === z.zip && x.date === date);
        if (!s) {
            continue
        }

        const options = { 
            radius: 8,
            color: getColor(s.score),
            fillColor: getColor(s.score),
            fillOpacity: 0.7 
        }
        L.circleMarker([z.lat, z.long], options)
            .bindPopup(`Zip ${z.zip}<br>Score: ${s.score}`)
            .addTo(markerLayer);
    }

}

document.getElementById('daySlider')
    .addEventListener('input', (event) => {
        drawDay(Number(event.target.value));
    });


loadData();