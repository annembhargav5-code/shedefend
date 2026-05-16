/* =========================================================
   COMPLETE SCRIPT.JS
   ALL STATES + REGIONS INCLUDED
========================================================= */

let currentUser = {};
let map;
let mediaRecorder;
let audioChunks = [];

/* =========================================================
   ALL STATES + REGIONS
========================================================= */

const regionsData = {

    "Andhra Pradesh": [
        "Visakhapatnam",
        "Vijayawada",
        "Guntur",
        "Tirupati",
        "Kurnool",
        "Rajahmundry",
        "Nellore",
        "Kadapa",
        "Anantapur"
    ],

    "Telangana": [
        "Hyderabad",
        "Warangal",
        "Karimnagar",
        "Nizamabad",
        "Khammam"
    ],

    "Tamil Nadu": [
        "Chennai",
        "Coimbatore",
        "Madurai",
        "Salem",
        "Tiruchirappalli"
    ],

    "Karnataka": [
        "Bangalore",
        "Mysore",
        "Mangalore",
        "Hubli",
        "Belgaum"
    ],

    "Kerala": [
        "Thiruvananthapuram",
        "Kochi",
        "Kozhikode",
        "Thrissur"
    ],

    "Maharashtra": [
        "Mumbai",
        "Pune",
        "Nagpur",
        "Nashik",
        "Aurangabad"
    ],

    "Delhi": [
        "New Delhi"
    ],

    "West Bengal": [
        "Kolkata",
        "Siliguri"
    ],

    "Uttar Pradesh": [
        "Lucknow",
        "Kanpur",
        "Agra",
        "Varanasi"
    ],

    "Gujarat": [
        "Ahmedabad",
        "Surat",
        "Vadodara"
    ],

    "Rajasthan": [
        "Jaipur",
        "Jodhpur",
        "Udaipur"
    ],

    "Punjab": [
        "Amritsar",
        "Ludhiana"
    ],

    "Bihar": [
        "Patna",
        "Gaya"
    ],

    "Odisha": [
        "Bhubaneswar",
        "Cuttack"
    ],

    "Assam": [
        "Guwahati",
        "Dibrugarh"
    ],

    "Madhya Pradesh": [
        "Bhopal",
        "Indore"
    ],

    "Jharkhand": [
        "Ranchi"
    ],

    "Chhattisgarh": [
        "Raipur"
    ],

    "Goa": [
        "Panaji"
    ],

    "Himachal Pradesh": [
        "Shimla",
        "Manali"
    ],

    "Uttarakhand": [
        "Dehradun"
    ],

    "Jammu and Kashmir": [
        "Srinagar",
        "Jammu"
    ]
};

/* =========================================================
   LOAD STATES
========================================================= */

window.addEventListener("DOMContentLoaded", () => {

    const stateSelect =
    document.getElementById("state");

    Object.keys(regionsData).forEach(state => {

        const option =
        document.createElement("option");

        option.value = state;
        option.textContent = state;

        stateSelect.appendChild(option);

    });

});

/* =========================================================
   UPDATE REGIONS
========================================================= */

function updateRegions(){

    const state =
    document.getElementById("state").value;

    const regionSelect =
    document.getElementById("region");

    regionSelect.innerHTML =
    `<option value="">Select Region</option>`;

    if(regionsData[state]){

        regionsData[state].forEach(region => {

            const option =
            document.createElement("option");

            option.value = region;
            option.textContent = region;

            regionSelect.appendChild(option);

        });

    }
}

/* =========================================================
   REGISTER USER
========================================================= */

function registerUser(){

    const name =
    document.getElementById("name").value.trim();

    const phone =
    document.getElementById("phone").value.trim();

    const state =
    document.getElementById("state").value;

    const region =
    document.getElementById("region").value;

    if(!name || !phone || !state || !region){

        alert("Please fill all fields");
        return;
    }

    currentUser = {
        name,
        phone,
        state,
        region
    };

    document.getElementById(
        "registration-section"
    ).style.display = "none";

    document.getElementById(
        "dashboard-section"
    ).style.display = "block";

    document.getElementById(
        "welcome-user"
    ).innerHTML =
    `👋 Welcome ${name}`;
}

/* =========================================================
   PANIC BUTTON
========================================================= */

document
.getElementById("panic-btn")
.addEventListener("click", activatePanic);

/* =========================================================
   ACTIVATE PANIC
========================================================= */

async function activatePanic(){

    const status =
    document.getElementById("status");

    status.innerHTML = `

    <div class="sending-alert">

        <h1>🚨 Sending Emergency Alert...</h1>

        <p>Connecting to nearest police station...</p>

    </div>

    `;

    navigator.geolocation.getCurrentPosition(

    async position => {

        const lat =
        position.coords.latitude;

        const lon =
        position.coords.longitude;

        try{

            /* GET NEAREST POLICE */

            const policeRes = await fetch(

            `http://127.0.0.1:8000/nearest-police?lat=${lat}&lon=${lon}`

            );

            const police =
            await policeRes.json();

            /* SEND ALERT */

            const formData =
            new FormData();

            formData.append(
                "name",
                currentUser.name
            );

            formData.append(
                "phone",
                currentUser.phone
            );

            formData.append(
                "state",
                currentUser.state
            );

            formData.append(
                "region",
                currentUser.region
            );

            formData.append(
                "lat",
                lat
            );

            formData.append(
                "lon",
                lon
            );

            /* AUDIO */

            if(audioChunks.length > 0){

                const audioBlob =
                new Blob(
                    audioChunks,
                    {
                        type:"audio/wav"
                    }
                );

                formData.append(
                    "audio",
                    audioBlob,
                    "record.wav"
                );
            }

            const alertRes =
            await fetch(

            "http://127.0.0.1:8000/alert",

            {
                method:"POST",
                body:formData
            }

            );

            const alertData =
            await alertRes.json();

            /* SIREN */

            const siren =
            new Audio(
            "https://actions.google.com/sounds/v1/alarms/emergency_siren.ogg"
            );

            siren.play();

            /* SUCCESS UI */

            status.innerHTML = `

            <div class="mega-alert-box">

                <h1>
                🚨 ALERT SENT
                </h1>

                <br>

                <h2>
                🚓 Police Station
                </h2>

                <h1 style="
                color:#ffcc00;
                ">

                ${alertData.nearest_police}

                </h1>

                <br>

                <p>
                📍 State:
                <b>${alertData.police_state}</b>
                </p>

                <p>
                📍 Region:
                <b>${alertData.police_region}</b>
                </p>

                <p>
                📏 Distance:
                <b>${alertData.distance_km} KM</b>
                </p>

                <br>

                <div class="safe-box-big">

                    👮 Police Team Notified

                </div>

                <br>

                <div class="user-info-box">

                    👤 ${currentUser.name}

                    <br><br>

                    📞 ${currentUser.phone}

                    <br><br>

                    📍 ${currentUser.region},
                    ${currentUser.state}

                </div>

            </div>

            `;

            /* SHOW MAP */

            showMap(
                lat,
                lon,
                police.lat,
                police.lon
            );

        }

        catch(error){

            console.log(error);

            status.innerHTML = `

            <div class="error-box">

                ❌ Backend Server Error

            </div>

            `;
        }

    },

    () => {

        status.innerHTML = `

        <div class="error-box">

            ❌ Location Access Denied

        </div>

        `;
    });
}

/* =========================================================
   SHOW MAP
========================================================= */

function showMap(
    lat,
    lon,
    policeLat,
    policeLon
){

    if(map){

        map.remove();
    }

    map = L.map("map")
    .setView([lat, lon], 10);

    L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    ).addTo(map);

    /* USER */

    L.marker([lat, lon])
    .addTo(map)
    .bindPopup("🚨 Victim Location")
    .openPopup();

    /* POLICE */

    L.marker([policeLat, policeLon])
    .addTo(map)
    .bindPopup("🚓 Police Station");

    /* ROUTE */

    L.polyline(
        [
            [lat, lon],
            [policeLat, policeLon]
        ],
        {
            color:"red",
            weight:5
        }
    ).addTo(map);
}

/* =========================================================
   AUDIO RECORDING
========================================================= */

async function startRecording(){

    const stream =
    await navigator.mediaDevices
    .getUserMedia({
        audio:true
    });

    mediaRecorder =
    new MediaRecorder(stream);

    audioChunks = [];

    mediaRecorder.ondataavailable = e => {

        audioChunks.push(e.data);

    };

    mediaRecorder.start();

    document.getElementById(
        "record-status"
    ).innerHTML =
    "🎤 Recording...";
}

function stopRecording(){

    mediaRecorder.stop();

    document.getElementById(
        "record-status"
    ).innerHTML =
    "✅ Audio Saved";
}

/* =========================================================
   SHOW POLICE LOGIN
========================================================= */

function showPoliceLogin(){

    document.getElementById(
        "registration-section"
    ).style.display = "none";

    document.getElementById(
        "dashboard-section"
    ).style.display = "none";

    document.getElementById(
        "police-login-section"
    ).style.display = "block";
}

/* =========================================================
   POLICE LOGIN
========================================================= */

async function policeLogin(){

    const username =
    document.getElementById(
        "police-username"
    ).value.trim();

    const password =
    document.getElementById(
        "police-password"
    ).value.trim();

    try{

        const res = await fetch(

        "http://127.0.0.1:8000/police-login",

        {
            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                username,
                password
            })
        });

        const data =
        await res.json();

        if(data.status === "success"){

            document.getElementById(
                "police-login-section"
            ).style.display = "none";

            document.getElementById(
                "police-dashboard"
            ).style.display = "block";

            loadAlerts();

        }else{

            document.getElementById(
                "police-login-status"
            ).innerHTML =
            "❌ Invalid Credentials";
        }

    }catch(error){

        console.log(error);

        document.getElementById(
            "police-login-status"
        ).innerHTML =
        "❌ Server Error";
    }
}

/* =========================================================
   LOAD ALERTS
========================================================= */

async function loadAlerts(){

    const res =
    await fetch(
        "http://127.0.0.1:8000/police-alerts"
    );

    const alerts =
    await res.json();

    const container =
    document.getElementById(
        "alerts-container"
    );

    container.innerHTML = "";

    if(alerts.length === 0){

        container.innerHTML = `

        <div class="safe-box-big">

            ✅ No Active Alerts

        </div>

        `;

        return;
    }

    alerts.forEach(alert => {

        container.innerHTML += `

        <div class="alert-card">

            <h2>
            🚨 Emergency Alert
            </h2>

            <br>

            <p>
            <b>Victim:</b>
            ${alert.name}
            </p>

            <p>
            <b>Phone:</b>
            ${alert.phone}
            </p>

            <p>
            <b>Victim State:</b>
            ${alert.state}
            </p>

            <p>
            <b>Victim Region:</b>
            ${alert.region}
            </p>

            <p>
            <b>Police Station:</b>
            ${alert.nearest_police}
            </p>

            <p>
            <b>Distance:</b>
            ${alert.distance_km} KM
            </p>

            <p>
            <b>Coordinates:</b>
            ${alert.lat},
            ${alert.lon}
            </p>

            <button
            onclick="markRescued(${alert.id})">

            ✅ MARK SAFE

            </button>

        </div>

        `;
    });
}

/* =========================================================
   MARK SAFE
========================================================= */

async function markRescued(id){

    await fetch(

    `http://127.0.0.1:8000/mark-rescued/${id}`,

    {
        method:"POST"
    });

    alert("Victim marked safe");

    loadAlerts();
}

/* =========================================================
   AUTO REFRESH ALERTS
========================================================= */

setInterval(() => {

    const policeDashboard =
    document.getElementById(
        "police-dashboard"
    );

    if(
        policeDashboard.style.display === "block"
    ){

        loadAlerts();
    }

}, 5000);