let songs;
let currfolder;
function formatTime(seconds) {
  if (isNaN(seconds)) return "00.00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}.${secs.toString().padStart(2, '0')}`;
}



async function get_songs(folder) {
  currfolder=folder;
let a=await fetch(`http://127.0.0.1:5500/${folder}/`);
let response=await a.text();
    let div=document.createElement("div");
    div.innerHTML=response;
    let as=div.getElementsByTagName("a");
    songs=[];
    for(let index=0;index<as.length;index++)
    {
        const element=as[index];
        if(element.href.endsWith(".mp3"))
        {
           songs.push(element.href.split(`/${folder}/`)[1]);
        }
    }
       let songul=document.querySelector(".songlist").getElementsByTagName("ul")[0];
       songul.innerHTML=""
    for(const song of songs)
    {
        songul.innerHTML=songul.innerHTML+`<li>
        <img class="music"src="music.svg" alt="">
            <div class="info">
              <div>${song.replaceAll("%20"," ")}</div>
              <div></div>
            </div>
            <div class="playnow">
              <span>Play Now</span>
              <img src="play.svg" alt="">
            </div> </li>`;
    }

    //attach an event listener to each song

    Array.from(document.querySelector(".songlist").getElementsByTagName("li")).forEach(e=>{
        e.addEventListener("click",element=>{
              playmusic(`/${currfolder}/`+e.querySelector(".info").firstElementChild.innerHTML.trimStart(),e.querySelector(".info").firstElementChild.innerHTML.trimStart(),true);

        })
    })

}
let audio = new Audio(); 

const playmusic = (track,track1,pause=false) => {
  if(!pause)
  {
    audio.play();
  }
  if (!audio.paused) {
    audio.pause();        
  }
  audio.src = track;       
  audio.play();    
  play.src="play.svg";
  document.querySelector(".songinfo").innerHTML=decodeURI(track1);
  document.querySelector(".songtime").innerHTML="00.00/00.00";
  
};


async function displayalbums() {
  let a=await fetch(`http://127.0.0.1:5500/songs/`);
let response=await a.text();
    // console.log(response);
    let div=document.createElement("div");
    div.innerHTML=response;
    let anchors=div.getElementsByTagName("a");
    let folders=[];
    let cardcontainer=document.querySelector(".cardcontainer");
    let array=Array.from(anchors);
      for(let index=0;index<array.length;index++)
      {
        const e=array[index];
      
      if(e.href.includes("/songs"))
      {
            let hrefParts = e.href.split("/");
            let folder = hrefParts[hrefParts.length - 1] || hrefParts[hrefParts.length - 2];  // Handles trailing slashes

            //get the meta data
      try {
  let res = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
  if (!res.ok) throw new Error("info.json not found");
  let response = await res.json();

  cardcontainer.innerHTML += `
    <div data-folder="${folder}" class="card">
      <div class="play">
        <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="50" fill="#1DB954" />
          <polygon points="40,30 40,70 70,50" fill="black" />
        </svg>
      </div>
      <img src="/songs/${folder}/cover.jpg" alt="">
      <h2>${response.title}</h2>
      <p>${response.description}</p>
    </div>`;
} catch (err) {
  console.warn(`Skipping folder ${folder}:`, err.message);
}


      }
      }
     //Load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e=>{
      e.addEventListener("click", async item=>{
        songs=await get_songs(`songs/${item.currentTarget.dataset.folder}`)
      })
    })
  
}

function setupSidebarToggle() {
  const sidebar = document.querySelector(".left");
  const hamburger = document.querySelector(".hamburger");
  const closeBtn = document.querySelector(".close");

  hamburger.addEventListener("click", () => {
    sidebar.style.left = "0";
    sidebar.style.transition = "left 0.3s ease-in-out";
  });

  closeBtn.addEventListener("click", () => {
    sidebar.style.left = "-120%";
    sidebar.style.transition = "left 0.3s ease-in-out";
  });
}


async function main() {

    await get_songs("songs/cs");
   playmusic(`/${currfolder}/`+songs[0].trimStart(),songs[0],true);
     //display all the albums on the page
     displayalbums() 


    //attach eventlistenr to play,previous,and next buttons;
    

    play.addEventListener("click",()=>{
        if(audio.paused)
        {
            audio.play();
            play.src="play.svg";
        }
        else
        {
            audio.pause();
            play.src="pause.svg"
        }

    })


    //Listen for time update event
    audio.addEventListener("timeupdate",()=>{
      // console.log(audio.currentTime,audio.duration);
      document.querySelector(".songtime").innerHTML=`${formatTime(audio.currentTime)}/${formatTime(audio.duration)}`
      document.querySelector(".circle").style.left=(audio.currentTime/audio.duration)*100 +"%";
    })


    //Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click",e=>{
      let percent=(e.offsetX/e.target.getBoundingClientRect().width)*100;
      document.querySelector(".circle").style.left= percent + "%";
      audio.currentTime=(audio.duration*percent)/100;
    })

    // //add an event listtnr for hamburger
    // document.querySelector(".hamburger").addEventListener("click",()=>{
    //   document.querySelector(".left").style.left="0";
    // })


    // //add event listener to closed button
    // document.querySelector(".close").addEventListener("click",()=>{
    //   document.querySelector(".left").style.left="-120%";
    // })

    setupSidebarToggle();

    //add event listener to previuos and next button
    previous.addEventListener("click",()=>{
        let index=songs.indexOf(audio.src.split("/").slice(-1)[0])
      if(index-1>=0)
      playmusic(`/${currfolder}/`+songs[index-1],songs[index-1],true)
    })
    next.addEventListener("click",()=>{
      let index=songs.indexOf(audio.src.split("/").slice(-1)[0])
      if(index+1<songs.length && songs[index+1]!=undefined)
      playmusic(`/${currfolder}/`+songs[index+1],songs[index+1],true)
    })

    //add an event to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change",(e)=>{
      audio.volume=parseInt(e.target.value)/100;
    })


    document.querySelector(".volume>img").addEventListener("click",e=>{
      if(e.target.src.includes("volumehigh.svg"))
      {
     e.target.src=e.target.src.replace("volumehigh.svg","volumemute.svg");
      audio.volume=0;
      document.querySelector(".range").getElementsByTagName("input")[0].value=0;
      }
      else
      {
        e.target.src=e.target.src.replace("volumemute.svg","volumehigh.svg");
        audio.volume=.1;
        document.querySelector(".range").getElementsByTagName("input")[0].value=10;
      }
    })
    
}
main();
