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
    const total = await retrieveData("http://localhost:3000/api/stats/total");
    console.log(JSON.stringify(total));
});