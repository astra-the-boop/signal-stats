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
    return JSON.stringify(body);
}

window.addEventListener('DOMContentLoaded', async () => {
    // todo: add recurring promise timeout to call retrieveData() ever n seconds

    document.getElementById("title-main-body").innerHTML = `<h3>TOTAL MESSAGES: ${await getTotal()}</h3>`;
    document.getElementById("title-main-body").innerHTML += `<p>${await getDaily()}</p>`;
    console.log(JSON.stringify(total));
});