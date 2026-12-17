//TODO:
// Hypothesis: the damn thing doesn't know what day it's on, and assumes the latest record is "today"
// To do: find out whether the hyp is true or not n fuckin fix it
// Fix: fill out days with 0 msgs as {date: yyyy-mm-dd, msgs: 0} or something and also double check when "yesterday" is.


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
        const stringified = JSON.stringify(body[i]);
        arr[0].push(JSON.parse(stringified).day);
        arr[1].push(JSON.parse(stringified).messages); //FUCK YOU WEBSTORM THIS IS REFERENCED FROM THE API FUCK YOU AND YOUR YELLOW UNDERSCORES
    }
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

async function getAllTimeWeek(){
    const data = await retrieveData("/api/stats/weekday");
    const allTime = data.allTime;
    let arr = [];
    for (let i = 0; i < allTime.length; i++){
        arr.push(allTime[i].messages); //fuck off webstorm and your yellow swigglies
    }
    return arr;
}

async function getAvgWkday(){
    const data = await retrieveData("/api/stats/weekday");
    const avg = data.avg;
    let arr = [];
    for (let i = 0; i < avg.length; i++){
        console.log(avg[i]);
        arr.push(avg[i].average);
    }
    return arr;
}

async function getCurrentMsgsByHr(){
    const data = await retrieveData();
}

async function getAvgMsgsByHr(){

}

async function getTotalMsgsByHr(){

}

window.addEventListener('DOMContentLoaded', async () => {
    let daily = await getDaily();
    const titleMainBody = document.getElementById('title-main-body');

    let displayMode = "dailyMsgs";

    titleMainBody.innerHTML += `<h2 id="data-text-1">MESSAGES SENT TODAY: <span id="msgCountToday">${daily[1][daily[1].length-1]}</span></h2>`
    titleMainBody.innerHTML += `<h4 id="data-text-2">MESSAGES SENT YESTERDAY: ${daily[1][daily[1].length-2]} <span id="msgYesterdayComparison"></span></h4>`;
    titleMainBody.innerHTML += `<h4 id="data-text-3">TOTAL MSGS SENT SINCE ${(await getTotal())[1]}: <span id="msgTotalCount">${(await getTotal())[0]}</span>`;

    if(daily[1][daily[1].length-2] > daily[1][daily[1].length-3]){ //aaaaaaaa yellow swigglies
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
    Chart.defaults.color = "#000000";

    const dataText1 = document.getElementById("data-text-1");
    const dataText2 = document.getElementById("data-text-2");
    const dataText3 = document.getElementById("data-text-3");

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

            dataText1.innerHTML = `MESSAGES SENT TODAY: <span id="msgCountToday">${daily[1][daily[1].length-1]}</span>`;
            dataText2.innerHTML = `MESSAGES SENT YESTERDAY: ${daily[1][daily[1].length-2]} <span id="msgYesterdayComparison"></span>`;
            dataText3.innerHTML = `TOTAL MSGS SENT SINCE ${(await getTotal())[1]}: <span id="msgTotalCount">${(await getTotal())[0]}</span>`;

            if(daily[1][daily[1].length-2] > daily[1][daily[1].length-3]){ //webstorm is yelling at me that this is a duplicate,
                document.getElementById("msgYesterdayComparison").innerText = "▴";//i know i'm just not bothered to make it a damn function
                document.getElementById("msgYesterdayComparison").style.color = "green";//i'm so fuckign sleepy rn
            }else if(daily[1][daily[1].length-2] < daily[1][daily[1].length-3]){//get me some sleeperies
                document.getElementById("msgYesterdayComparison").innerText = "▾";
                document.getElementById("msgYesterdayComparison").style.color = "red";
            }else{
                document.getElementById("msgYesterdayComparison").innerText = "-";
                document.getElementById("msgYesterdayComparison").style.color = "yellow";
            }

            labels = daily[0];
            values = daily[1];
            chartTitle = "# of messages";
        }else if (mode === "msgsByWkday"){
            const currentWeekdays = await getCurrentWeek();
            dataText1.innerHTML = `TOTAL MESSAGES SENT THIS WEEK: <span id="totalWkMsgCount">${currentWeekdays.reduce((acc, a) => acc+a, 0)}</span>`;
            //dataText1.innerHTML = `AVERAGE MESSAGES SENT DAILY THIS WEEK: <span id="avgMsgSentCurrentWk">${Math.round(currentWeekdays.reduce((a, b) => a + b) / currentWeekdays.length)}</span>`;
            dataText2.innerHTML = `<span id="mostActiveWkday">${["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][currentWeekdays.indexOf(Math.max(...currentWeekdays))]}</span> WAS THE MOST ACTIVE DAY THIS WEEK WITH <span id="mostActiveWkdayVal">${Math.max(...currentWeekdays)}</span> MESSAGES`;
            dataText3.innerHTML = `<span id="leastActiveWkday">${["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][currentWeekdays.indexOf(Math.min(...currentWeekdays))]}</span> WAS THE LEAST ACTIVE DAY THIS WEEK WITH <span id="leastActiveWkdayVal">${Math.min(...currentWeekdays)}</span> MESSAGES`;

            values = currentWeekdays;
            labels = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
            chartTitle = "# of messages";
        }else if (mode === "TotalMsgsByWkday"){
            const totalWeekdays = await getAllTimeWeek();

            dataText1.innerHTML = `<span id="allTimeMostActiveWkday">${["SUNDAY", "MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"][totalWeekdays.indexOf(Math.max(...totalWeekdays))]}</span> HAD THE MOST MESSAGES WITH <span id="allTimeMostActiveWkdayVal">${Math.max(...totalWeekdays)}</span> TOTAL MSGS`;
            dataText2.innerHTML = `<span id="allTimeLeastActiveWkday">${["SUNDAY", "MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"][totalWeekdays.indexOf(Math.min(...totalWeekdays))]}</span> HAD THE LEAST MESSAGES WITH <span id="allTimeLeastActiveWkdayVal">${Math.min(...totalWeekdays)}</span> TOTAL MESSAGES`;
            dataText3.innerHTML = `TOTAL DIFFERENCE BETWEEN MOST ACTIVE AND LEAST ACTIVE WEEKDAY IS <span id="allTimeDeltaActivity">${Math.max(...totalWeekdays) - Math.min(...totalWeekdays)}</span> MESSAGES`;
            values = totalWeekdays;
            labels = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
            chartTitle = "total # of messages";
        }else if(mode === "AvgMsgsByWkday"){
            const avgWeekdays = await getAvgWkday();

            console.log(avgWeekdays);

            dataText1.innerHTML = `ON AVERAGE, <span id="avgMessagesSentDaily">${Math.round(avgWeekdays.reduce((acc, a) => acc+a, 0)/avgWeekdays.length)}</span> MESSAGES ARE SENT EACH DAY.`;
            dataText2.innerHTML = `<span id="avgMostActiveWkday">${["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"][avgWeekdays.indexOf(Math.max(...avgWeekdays))]}</span> IS THE MOST ACTIVE WEEKDAY WITH <span id="avgMostActiveWkdayVal">${Math.round(Math.max(...avgWeekdays))}</span> MSGS ON AVG`;
            dataText3.innerHTML = `<span id="avgLeastActiveWkday">${["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"][avgWeekdays.indexOf(Math.min(...avgWeekdays))]}</span> IS THE LEAST ACTIVE WEEKDAY WITH <span id="avgLeastActiveWkdayVal">${Math.round(Math.min(...avgWeekdays))}</span> MSGS ON AVG`;

            values = avgWeekdays;
            labels = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
            chartTitle = "average # of messages";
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

    document.getElementById("TotalMsgsByWkday").addEventListener("click", async () => {
        await changeDisplay("TotalMsgsByWkday");
    });

    document.getElementById("AvgMsgsByWkday").addEventListener("click", async () => {
        console.log("sfakjfsjadk")
        await changeDisplay("AvgMsgsByWkday");
    });


    async function refresh(){
        try{
            if(displayMode === "dailyMsgs"){
                const daily = await getDaily();
                document.getElementById("msgCountToday").innerText = daily[1][daily[1].length - 1];
                document.getElementById("msgTotalCount").innerText = (await getTotal())[0];

                chart.data.labels = daily[0];
                chart.data.datasets[0].data = daily[1];
                chart.update();
            }else if(displayMode === "msgsByWkday"){
                const currentWeekdays = await getCurrentWeek();
                document.getElementById("totalWkMsgCount").innerText = currentWeekdays.reduce((acc, a) => acc+a, 0); //idk why my ide is saying this shit's fucked i'm just gonna ignore it
                document.getElementById("mostActiveWkday").innerText = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][currentWeekdays.indexOf(Math.max(...currentWeekdays))];
                document.getElementById("mostActiveWkdayVal").innerText = Math.max(...currentWeekdays);//this asw idk why it is doing that
                document.getElementById("leastActiveWkday").innerText = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][currentWeekdays.indexOf(Math.min(...currentWeekdays))];
                document.getElementById("leastActiveWkdayVal").innerText = Math.min(...currentWeekdays); //i'm too tired for this, i need a 30 hour nap
                chart.data.datasets[0].data = currentWeekdays;
                chart.update();
            }else if(displayMode === "TotalMsgsByWkday"){
                const totalWeekdays = await getAllTimeWeek();

                document.getElementById("allTimeMostActiveWkday").innerText = ["SUNDAY", "MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"][totalWeekdays.indexOf(Math.max(...totalWeekdays))];
                document.getElementById("allTimeMostActiveWkdayVal").innerText = Math.max(...totalWeekdays);
                document.getElementById("allTimeLeastActiveWkday").innerText = ["SUNDAY", "MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"][totalWeekdays.indexOf(Math.min(...totalWeekdays))];
                document.getElementById("allTimeLeastActiveWkdayVal").innerText = Math.min(...totalWeekdays);
                document.getElementById("allTimeDeltaActivity").innerText = Math.max(...totalWeekdays) - Math.min(...totalWeekdays); //fuck this shit man

                chart.data.dataset[0].data = totalWeekdays;
                chart.update();
            }else if(displayMode === "AvgMsgsByWkday"){
                const avgWeekdays = await getAvgWkday();

                document.getElementById("avgMessagesSentDaily").innerText = Math.round(avgWeekdays.reduce((acc, a) => acc + a, 0)/avgWeekdays.length); //piss yellow lines
                //TODO: account for cases when data size n < 7 (i.e. less than 7 days are recorded)
                document.getElementById("avgMostActiveWkday").innerText = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][avgWeekdays.indexOf(Math.max(...avgWeekdays))];
                document.getElementById("avgLeastActiveWkday").innerText = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][avgWeekday.indexOf(Math.min(...avgWeekdays))];
                document.getElementById("avgMostActiveWkdayVal").innerText = Math.max(...avgWeekdays);
                document.getElementById("avgLeastActiveWkdayVal").innerText = Math.min(...avgWeekdays);

                chart.data.dataset[0].data = avgWeekdays;
                chart.update();
            }
        }catch(error){
            console.error("Refresh failed: ", error)
        }
        setTimeout(refresh, 10000);
    }
    await refresh();
});