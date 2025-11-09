
import './App.css'
import { useEffect, useState, useRef } from 'react'

function App() {

const [result,setResult]=useState(null);
const [errorMessage,setErrorMessage]=useState("");
const [currentTime,setCurrentTime]=useState(0);
const [duration,setDuration]=useState(0);
const audioRef = useRef(null);
useEffect(()=>{
  const fetchData = async ()=>{
    try {
      const response = await fetch("https://itunes.apple.com/search?term=adele&media=music&entity=musicTrack&limit=1");
      if(!response.ok) throw new Error("Response was not ok");
      const data = await response.json();
      setResult(data.results[0]);

    } catch (error) {
      console.log("Error Ouccured: ",error);
      setErrorMessage(error.message);
    }
  }  
  fetchData();
},[])

    //update progress bar
  useEffect(()=>{
    const audio = audioRef.current;
    if(!audio) return;

    const updateTime = ()=> setCurrentTime(audio.currentTime);
    const setAudioDuration = ()=> setDuration(audio.duration);

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", setAudioDuration);

    return ()=>{
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", setAudioDuration);
    }
  },[result])

  if(errorMessage){
    return <p className="text-red-500 text-center mt-10">Error: {errorMessage}</p>
  }
  if(!result){
    return <p className="text-center mt-10 text-gray-600">Loading...</p>
  }



  //handle audio buttons
  const handlePlay = ()=> audioRef.current.play();
  const handlePause = ()=> audioRef.current.pause();
  const handleBack = ()=>{
    if (audioRef.current) {
    audioRef.current.currentTime -= 10; // go back 10 seconds
    if (audioRef.current.currentTime < 0) {
      audioRef.current.currentTime = 0; // don't go below 0
    }
  }
  };
  const handleForward = ()=>{
    audioRef.current.currentTime+=10;//forward 10sec
  }
  const handleRestart = ()=>{
    audioRef.current.currentTime = 0;
    audioRef.current.play();
  }

  const handleSeek = (e)=>{
    if(audioRef.current){
      audioRef.current.currentTime = e.target.value;
    }
  }  

  return (
   <div className="flex flex-col items-center justify-center bg-gray-100 p-6 rounded-xl shadow-lg w-80 mx-auto my-10">
  <img
    src={result.artworkUrl100.replace("100x100", "400x400")}
    alt={result.trackName}
    className="w-64 h-64 object-cover rounded-lg mb-4"
  />
  <p className="text-lg font-semibold text-gray-800 mb-1">{result.trackName}</p>
  <p className="text-sm text-gray-500 mb-4">{result.artistName}</p>

    <audio ref={audioRef} src={result.previewUrl}className="w-full mb-4 rounded-md"></audio>

         {/* Progress bar */}
      <input
        type="range"
        min="0"
        max={duration || 0}
        value={currentTime}
        onChange={handleSeek}
        className="w-full mb-4"
      />
      <div className="flex justify-between w-full text-xs text-gray-600 mb-4">
        <span>{Math.floor(currentTime)}s</span>
        <span>{Math.floor(duration)}s</span>
      </div>

  <div className="flex space-x-4">
    <button onClick={handleRestart} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full">🔄</button>
    <button onClick={handleBack} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full">⏮️</button>
    <button onClick={handlePause} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full">⏸️</button>
    <button onClick={handlePlay} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full">▶️</button>
    <button onClick={handleForward} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full">⏭️</button>
  </div>
</div>

  )
}

export default App


