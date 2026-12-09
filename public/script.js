async function retrieveData(url){
    try{
        const response = await fetch(url);

        if(!response.ok){
            throw new Error(`HTTP error (status: ${response.status}, statusText: ${response.statusText})`);
        }
        return await response.json();

    }catch(error){
        console.log("Failed to fetch JSON: ", error)
    }
}

async function getTotal(){
    const data = await retrieveData("/api/stats/total");
    const stringified = JSON.stringify(data);
    const allTime = JSON.parse(stringified).allTime;
    const allTimeStringified = JSON.stringify(allTime);
    return [JSON.parse(allTimeStringified).total, new Date(JSON.parse(allTimeStringified).firstMsg).toLocaleDateString("en-UK")];
}

async function getDaily(){
    const data = await retrieveData("/api/stats/daily");
    const stringified = JSON.stringify(data);
    const body = JSON.parse(stringified).data;
    let arr = [[],[]];
    for (let i = 0; i < body.length; i++){
        // console.log(body[i]);
        const stringified = JSON.stringify(body[i]);
        arr[0].push(JSON.parse(stringified).day);
        arr[1].push(JSON.parse(stringified).messages); //FUCK YOU WEBSTORM THIS IS REFERENCED FROM THE API FUCK YOU AND YOUR YELLOW UNDERSCORES
    }
    // console.log(arr)
    return arr;
}

async function getCurrentWeek(){
    const data = await retrieveData("/api/stats/weekday");
    const current = data.current;

    let arr = [];

    for (let i = 0; i < current.length; i++){
        arr.push(current[i].messages);
    }

    return arr
}

window.addEventListener('DOMContentLoaded', async () => {
    let daily = await getDaily();
    let currentWeekdays = await getCurrentWeek();
    const titleMainBody = document.getElementById('title-main-body');

    let displayMode = "dailyMsgs";

    titleMainBody.innerHTML += `<h2 id="data-text-1">MESSAGES SENT TODAY: <span id="msgCountToday">${daily[1][daily[1].length-1]}</span></h2>`
    titleMainBody.innerHTML += `<h4 id="data-text-2">MESSAGES SENT YESTERDAY: ${daily[1][daily[1].length-2]} <span id="msgYesterdayComparison"></span></h4>`;
    titleMainBody.innerHTML += `<h4 id="data-text-3">TOTAL MSGS SENT SINCE ${(await getTotal())[1]}: <span id="msgTotalCount">${(await getTotal())[0]}</span>`;

    // titleMainBody.innerHTML += `<h2>AVERAGE MESSAGES SENT DAILY THIS WEEK: <span id="avgMsgSentCurrentWk">${Math.round(currentWeekdays.reduce((a, b) => a + b) / currentWeekdays.length)}</span></h2>`
    // titleMainBody.innerHTML += `<h4>${["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][currentWeekdays.indexOf(Math.max(...currentWeekdays))]} WAS THE MOST ACTIVE DAY THIS WEEK WITH ${Math.max(...currentWeekdays)} MESSAGES`;
    // titleMainBody.innerHTML += `<h4>${["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][currentWeekdays.indexOf(Math.min(...currentWeekdays))]} WAS THE LEAST ACTIVE DAY THIS WEEK WITH ${Math.min(...currentWeekdays)} MESSAGES`;

    if(daily[1][daily[1].length-2] > daily[1][daily[1].length-3]){
        document.getElementById("msgYesterdayComparison").innerText = "▴";
        document.getElementById("msgYesterdayComparison").style.color = "green";
    }else if(daily[1][daily[1].length-2] < daily[1][daily[1].length-3]){
        document.getElementById("msgYesterdayComparison").innerText = "▾";
        document.getElementById("msgYesterdayComparison").style.color = "red";
    }else{
        document.getElementById("msgYesterdayComparison").innerText = "-";
        document.getElementById("msgYesterdayComparison").style.color = "yellow";
    }
    titleMainBody.innerHTML += `<div id="chart-container"><canvas id="chart"></canvas></div>`;
    titleMainBody.innerHTML += `<button class="default" id="dailyMsgsBtn">Daily messages</button>`;
    titleMainBody.innerHTML += `<button class="default" id="msgsByWkday">Messages by weekday</button>`;
    titleMainBody.innerHTML += `<button class="default" id="AvgMsgsByWkday">Avg messages by weekday</button>`;
    titleMainBody.innerHTML += `<button class="default" id="TotalMsgsByWkday">Total messages by weekday</button>`;
    titleMainBody.innerHTML += `<button class="default" id="MsgsByHr">Messages by hour</button>`;
    titleMainBody.innerHTML += `<button class="default" id="AvgMsgsByHr">Avg messages by hour</button>`;
    titleMainBody.innerHTML += `<button class="default" id="TotalMsgsByHr">Total messages by hour</button>`;
    const ctx = document.getElementById('chart');

    Chart.register(ChartDataLabels);
    Chart.defaults.font.family = '"Pixelated MS Sans Serif",Arial'; //FUCK YOU WEBSTORM AGAIN
    Chart.defaults.color = "#000000"

    const chart = new Chart(ctx, { //FUCK YOU WEBSTORM IT'S IMPORTED FROM THE OTHER SCRIPT KYS
        type: 'bar',
        data: {
            labels: daily[0],
            datasets: [{
                label: 'Number of messages',
                data: daily[1],
                borderWidth: 0,
                backgroundColor: "#010081"
            }]
        },
        options: {
            layout: {
              padding: {
                  top: 25
              }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: "# of messages",
                        font: {
                            size: 17
                        },
                        padding: {
                            bottom: 15
                        }
                    },
                    beginAtZero: true,
                }
            },
            plugins: {
                legend: {
                    display: false,
                },
                datalabels: {
                    anchor: "end",
                    align: "top",
                    color: "#000000",
                    font: {
                        family: "'Pixelated MS Sans Serif', Ariel",
                        size: 12
                    },
                    formatter: (value) => value.toLocaleString()
                }
            }
        }
    });

    async function changeDisplay(mode){
        displayMode = mode;

        let labels = [];
        let values = [];
        let chartTitle = "";

        if(mode === "dailyMsgs"){
            const daily = await getDaily();

            labels = daily[0];
            values = daily[1];
            chartTitle = "# of messages";
        }else if (mode === "msgsByWkday"){
            values = await getCurrentWeek();
            labels = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
            chartTitle = "# of messages";
        }

        chart.data.labels = labels;
        chart.data.datasets[0].data = values;
        chart.options.scales.y.title.text = chartTitle;

        chart.update();
    }


    document.getElementById("dailyMsgsBtn").addEventListener("click", async () => {
        await changeDisplay("dailyMsgs");
    });

    document.getElementById("msgsByWkday").addEventListener("click", async () => {
        await changeDisplay("msgsByWkday")
    });

    async function refresh(){
        try{
            let daily = await getDaily();
            document.getElementById("msgCountToday").innerText = daily[1][daily[1].length - 1];
            document.getElementById("msgTotalCount").innerText = (await getTotal())[0]

            chart.data.labels = daily[0];
            chart.data.datasets[0].data = daily[1];
            chart.update();
        }catch(error){
            console.error("Refresh failed: ", error)
        }
        setTimeout(refresh, 10000);
    }
    await refresh();
});