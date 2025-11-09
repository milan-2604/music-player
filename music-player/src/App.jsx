
import './App.css'
import { useEffect, useState, useRef } from 'react'

function App() {

const [results,setResults]=useState([]);
const [currentIndex,setCurrentIndex] = useState(0);
const [errorMessage,setErrorMessage]=useState("");
const [currentTime,setCurrentTime]=useState(0);
const [duration,setDuration]=useState(0);
const [searchTerm,setSearchTerm]=useState("adele");
const [previousResults, setPreviousResults] = useState([]);

const audioRef = useRef(null);

useEffect(()=>{
  const fetchData = async ()=>{
    try {
      const response = await fetch("https://itunes.apple.com/search?term=adele&media=music&entity=musicTrack&limit=5");
      if(!response.ok) throw new Error("Response was not ok");
      const data = await response.json();
      setResults(data.results);

    } catch (error) {
      console.log("Error Ouccured: ",error);
      setErrorMessage(error.message);
    }
  }  
  fetchData();
},[])

 const handleSearch = async()=>{
    try {
      setPreviousResults(results);
      const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&media=music&entity=musicTrack&limit=30`)
      if(!response.ok) throw new Error("Response was not ok");
      const data = await response.json();
      setResults(data.results);
      setCurrentIndex(0);//reset to first song for every artist
    } catch (error) {
      setErrorMessage(error.message);
    }
 }

 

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
  },[results])


  //Auto Play
  useEffect(()=>{
    const audio = audioRef.current;
    if(!audio) return;
    const handleEnded = ()=>{
      handleNext();
    }
    audio.addEventListener("ended",handleEnded);
    return ()=>audio.removeEventListener("ended",handleEnded);

  },[currentIndex,results])

  //auto play when song changes
  useEffect(()=>{
    const audio = audioRef.current;
    if(audio){
      audio.play();
    }
  },[currentIndex])

  if(errorMessage){
    return <p className="text-red-500 text-center mt-10">Error: {errorMessage}</p>
  }

if (results.length === 0) {
  return (
    <div className="text-center mt-10">
      <p className="text-gray-600 mb-4">No songs found for "{searchTerm}"</p>
      {previousResults.length > 0 && (
        <button
          onClick={() => setResults(previousResults)}
          className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded"
        >
          Go Back
        </button>
      )}
    </div>
  );
}


  const currentSong = results[currentIndex];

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
  const handleNext = ()=>{
    if(currentIndex<results.length-1){
      setCurrentIndex(currentIndex+1);
    }else{
      setCurrentIndex(0);
    }
  }
  const handlePrevious = ()=>{
    if(currentIndex>0){
      setCurrentIndex(currentIndex-1);
    }else{
      setCurrentIndex(results.length-1);
    }
  }

//   return (
//    <div className="flex flex-col items-center justify-center bg-gray-100 p-6 rounded-xl shadow-lg w-80 mx-auto my-10">
//   <img
//     src={currentSong.artworkUrl100.replace("100x100", "400x400")}
//     alt={currentSong.trackName}
//     className="w-64 h-64 object-cover rounded-lg mb-4"
//   />
//   <p className="text-lg font-semibold text-gray-800 mb-1">{currentSong.trackName}</p>
//   <p className="text-sm text-gray-500 mb-4">{currentSong.artistName}</p>

//     <audio ref={audioRef} src={currentSong.previewUrl}className="w-full mb-4 rounded-md"></audio>

//          {/* Progress bar */}
//       <input
//         type="range"
//         min="0"
//         max={duration || 0}
//         value={currentTime}
//         onChange={handleSeek}
//         className="w-full mb-4"
//       />
//       <div className="flex justify-between w-full text-xs text-gray-600 mb-4">
//         <span>{Math.floor(currentTime)}s</span>
//         <span>{Math.floor(duration)}s</span>
//       </div>

//   <div className="flex space-x-4">
//     <button onClick={handleRestart} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full">🔄</button>
//     <button onClick={handleBack} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full">⏮️</button>
//     <button onClick={handlePause} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full">⏸️</button>
//     <button onClick={handlePlay} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full">▶️</button>
//     <button onClick={handleForward} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full">⏭️</button>
//   </div>
 
//  <div className="flex space-x-4 mt-4">
//   <button
//     onClick={handlePrevious}
//     className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full transition-colors duration-200"
//   >
//     ⏮️ Previous
//   </button>
//   <button
//     onClick={handleNext}
//     className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-full transition-colors duration-200"
//   >
//     Next ⏭️
//   </button>
// </div>

// <div className="mt-6 w-full">
//   <h2 className="text-lg font-semibold mb-2">Playlist</h2>
//   <ul className="space-y-2">
//     {results.map((song, index) => (
//       <li
//         key={song.trackId}
//         className={`flex items-center justify-between p-2 rounded cursor-pointer hover:bg-gray-200 ${
//           index === currentIndex ? 'bg-gray-300 font-bold' : ''
//         }`}
//         onClick={() => setCurrentIndex(index)}
//       >
//         <span>{song.trackName}</span>
//         <span className="text-sm text-gray-500">{song.artistName}</span>
//       </li>
//     ))}
//   </ul>
// </div>

// <div className="flex mb-4 w-full space-x-2">
//   <input
//     type="text"
//     value={searchTerm}
//     onChange={(e) => setSearchTerm(e.target.value)}
//     placeholder="Search songs..."
//     className="flex-1 p-2 border border-gray-300 rounded"
//   />
//   <button
//     onClick={handleSearch}
//     className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded"
//   >
//     Search
//   </button>
// </div>


// </div>

//   )
return (
  <div className="bg-gray-100 p-6 rounded-xl shadow-lg w-full max-w-5xl mx-auto my-10">
    <div className="flex flex-col md:flex-row gap-6">
      
      {/* Left Column: Search + Playlist */}
      <div className="md:w-1/3 flex flex-col">
        {/* Search */}
        <div className="flex mb-4 space-x-2">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search songs..."
            className="flex-1 p-2 border border-gray-300 rounded"
          />
          <button
            onClick={handleSearch}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded"
          >
            Search
          </button>
        </div>

        {/* Playlist */}
        <div className="flex-1 overflow-y-auto">
          <h2 className="text-lg font-semibold mb-2">Playlist</h2>
          <ul className="space-y-2 max-h-[60vh]">
            {results.map((song, index) => (
              <li
                key={song.trackId}
                className={`flex items-center justify-between p-2 rounded cursor-pointer hover:bg-gray-200 ${
                  index === currentIndex ? 'bg-gray-300 font-bold' : ''
                }`}
                onClick={() => setCurrentIndex(index)}
              >
                <span>{song.trackName}</span>
                <span className="text-sm text-gray-500">{song.artistName}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right Column: Song Cover + Controls */}
      <div className="md:w-2/3 flex flex-col items-center">
        <img
          src={currentSong.artworkUrl100.replace("100x100", "400x400")}
          alt={currentSong.trackName}
          className="w-64 h-64 object-cover rounded-lg mb-4"
        />
        <p className="text-lg font-semibold text-gray-800 mb-1">{currentSong.trackName}</p>
        <p className="text-sm text-gray-500 mb-4">{currentSong.artistName}</p>

        <audio
          ref={audioRef}
          src={currentSong.previewUrl}
          className="w-full mb-4 rounded-md"
        ></audio>

        {/* Progress bar */}
        <input
          type="range"
          min="0"
          max={duration || 0}
          value={currentTime}
          onChange={handleSeek}
          className="w-full mb-2"
        />
        <div className="flex justify-between w-full text-xs text-gray-600 mb-4">
          <span>{Math.floor(currentTime)}s</span>
          <span>{Math.floor(duration)}s</span>
        </div>

        {/* Controls */}
        <div className="flex space-x-4 mb-4">
          <button
            onClick={handleRestart}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full"
          >
            🔄
          </button>
          <button
            onClick={handleBack}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full"
          >
            ⏮️
          </button>
          <button
            onClick={handlePause}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full"
          >
            ⏸️
          </button>
          <button
            onClick={handlePlay}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full"
          >
            ▶️
          </button>
          <button
            onClick={handleForward}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full"
          >
            ⏭️
          </button>
        </div>

        {/* Next/Previous */}
        <div className="flex space-x-4">
          <button
            onClick={handlePrevious}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-full transition-colors duration-200"
          >
            ⏮️ Previous
          </button>
          <button
            onClick={handleNext}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-full transition-colors duration-200"
          >
            Next ⏭️
          </button>
        </div>
      </div>
    </div>
  </div>
);

}

export default App


