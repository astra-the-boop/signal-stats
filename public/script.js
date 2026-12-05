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

window.addEventListener('DOMContentLoaded', async () => {
    const total = await retrieveData("/api/stats/total");
    document.getElementById("title-main-body").innerHTML = `<p>${JSON.stringify(total)}</p>`;
    console.log(JSON.stringify(total));
});