// Denna fil innehåller lösning på Laboration 5.1 - av Riina Aaltonen 2025

"use strict";

//Starta webbapplikationen och anropa en funktion
window.onload = init;

//funktion för att anropa ytterliggare funktioner
function init() {
    homePage();
    fetchChannels();
}

//funktion för startsidan
function homePage() {

    //hämtat ut div1 ur DOM
    const rightContainer = document.querySelector(".right"); 

    //hämtat ut div2 ur DOM
    const textContainer = document.querySelector("#info"); 

    //Lägger till rubrik i div1 
    const heading = document.createElement("h3");
    heading.textContent = "Välkommen till Sveriges Radio";
    
    //skriver ut h3 och placerar före div2
    rightContainer.insertBefore(heading, textContainer); 

    //Lägger till text i div2 
    const text = document.createElement("p");
    text.textContent = "Tryck på en kanal för att se respektive tablå";
    
    //skriver ut text 
    textContainer.appendChild(text); 
}

//skapar en tom global variabel
let allChannels = [];

//hämtar kanaler
function fetchChannels() {
    fetch("https://api.sr.se/api/v2/channels?format=json&size=2000")
        .then(response => response.json())
        .then(data => {
            allChannels = data.channels; //lagrar datan i globala variabeln
            writeLiName(allChannels, 10); //skickar med array med alla kanaler och default-värde
            channelPlayerList(allChannels);
        })
        .catch(errors => console.log(errors))
};

//skriver ut en lista med kanaler
function writeLiName(channels, amountToShow) {

    //hämtar ul-listan från DOM
    const listElement = document.querySelector("#mainnavlist")

    //rensar listan innan vi skriver ut nya 
    listElement.innerHTML = "";

    //loopar igenom kanaler och visar endast det antal som sagts 
    channels.slice(0, amountToShow).forEach(channel => {

        //skapar ett li-element
        const listItem = document.createElement("li");

        //lägger till innehåll i li-element
        listItem.textContent = channel.name;
        listItem.title = channel.tagline;

        //skriver ut li-elementen till DOM
        listElement.appendChild(listItem)

        //gör li-elementen klickbara och anropar funktion för att hämta tablå
        listItem.addEventListener("click", () => {
            fetchPrograms(channel);
        });
    });
}

//hämta värde från form och lägga på en eventlyssnare och anropa funktionen writeLiName 
let amountInput = document.querySelector("#numrows");
amountInput.addEventListener("input", () => {
    const value = Number(amountInput.value);
    writeLiName(allChannels, value);

})


function channelPlayerList(channels) {

    //hämtar ut select-rutan från DOM
    const playerSelectEl = document.querySelector("#playchannel");

    //loopar igenom alla kanaler
    channels.forEach(channel => {

        //skapar ett <option>-element
        const playerListItem = document.createElement("option");

        //lägger till innehåll i option-elementet
        playerListItem.textContent = channel.name;

        //skriver ut option-elementen i DOM 
        playerSelectEl.appendChild(playerListItem);
    })
}

//aktiverar EventListener på spela-knappen som anropar en funktion
let playButton = document.querySelector("#playbutton")
playButton.addEventListener("click", () => {
    findRadio(allChannels);
})

//en funktion för att hitta den kanal man valt 
function findRadio(channels) {

    //hämtar vilken kanal man valt i select-rutan 
    const selectedChannel = document.querySelector("#playchannel").value

    //loopar igenom alla kanaler 
    channels.forEach(channel => {

        //kontroll för att hitta rätt kanal i arrayen 
        if (selectedChannel === channel.name) {
            
            //sparar rätt kanals url i en variabel 
            let radioURL = channel.liveaudio.url 
            
            //anropar en ny funktion med URL som argument 
            playRadio(radioURL);

            //hoppar ur loopen när rätt kanal har hittats 
            return;
        }
    })
}

//en funktion för att skriva ut radiospelare 
function playRadio(URL) {
    
    //plockar ut div-elementet från DOM
    const playerContainer = document.querySelector("#radioplayer");

    //rensar div-elementet innan nytt skrivs ut
    playerContainer.innerHTML = ""; 

    //skapar ett audio-element
    const audioEl = document.createElement("audio")

    //lägger till controls och source samt aktiverar autoplay
    audioEl.controls = true; 
    audioEl.autoplay = true; 
    audioEl.src = URL

    //skriver ut audio i DOM
    playerContainer.appendChild(audioEl)
}

//STEG 4 - hämtar PROGRAM (tablåer) 
function fetchPrograms(channel) {
    fetch(channel.scheduleurl + "&format=json&size=100")
        .then(response => response.json())
        .then(programs => writePrograms(programs.schedule))
}

//STEG 5 - HÖGER - skriver ut tablån 
function writePrograms(programs) {

    //hämtar ut div från DOM
    const textContainer = document.querySelector("#info");

    //rensar div från annan text 
    textContainer.innerHTML = "";

    //loopar igenom alla program 
    programs.forEach(program => {

        const rawEndtime = program.endtimeutc.slice(6, -2);
        const endTime = new Date(Number(rawEndtime));
        const currentTime = new Date();


        if (endTime >= currentTime) {
            //skapa alla HTML-element
            const titleEl = document.createElement("h3");
            const secondTitleEl = document.createElement("h4");
            const timeEl = document.createElement("p");
            const descriptionEl = document.createElement("p");
            const divider = document.createElement("hr");
            const space = document.createElement("br");

            //Lägg till text i HTML-elementen
            titleEl.textContent = program.title
            secondTitleEl.textContent = program.subtitle
            timeEl.textContent = getTime(program);
            descriptionEl.textContent = program.description

            //skriva ut i DOM
            textContainer.appendChild(space)
            textContainer.appendChild(titleEl)
            textContainer.appendChild(secondTitleEl)
            textContainer.appendChild(timeEl)
            textContainer.appendChild(descriptionEl)
            textContainer.appendChild(divider)
        }
    })
}

function getTime(program) {
    //få fram starttid
    const rawStarttime = program.starttimeutc
    const cleanStarttime = rawStarttime.slice(6, -2)
    //få fram sluttid
    const rawEndtime = program.endtimeutc
    const cleanEndtime = rawEndtime.slice(6, -2)
    //skapa datum-variabel 
    const startDate = new Date(Number(cleanStarttime))
    const endDate = new Date(Number(cleanEndtime))
    //skapa rätt format
    const timeFormat = startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        + " - "
        + endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

    return timeFormat;
}


