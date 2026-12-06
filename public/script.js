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
    return JSON.parse(stringified).totalMessages;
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

window.addEventListener('DOMContentLoaded', async () => {
    // todo: add recurring promise timeout to call retrieveData() ever n seconds
    let daily = await getDaily();
    document.getElementById("title-main-body").innerHTML = `<h3>TOTAL MESSAGES: ${await getTotal()}</h3>`;
    // document.getElementById("title-main-body").innerHTML += `<p>${daily}</p>`;
    document.getElementById("title-main-body").innerHTML += `<div id="chart-container"><canvas id="chart"></canvas></div>`
    const ctx = document.getElementById('chart');

    Chart.defaults.font.family = '"Pixelated MS Sans Serif",Arial'; //FUCK YOU WEBSTORM AGAIN
    Chart.defaults.color = "#000000"

    new Chart(ctx, { //FUCK YOU WEBSTORM IT'S IMPORTED FROM THE OTHER SCRIPT KYS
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

                }
            }
        }
    });
});