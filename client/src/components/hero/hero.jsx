import './hero.css'
import play_icon from '../../assets/play_icon.png'
import pause_icon from '../../assets/pause_icon.png'

export const Hero = ({ heroData, heroCount, setHeroCount, setPlayStatus, playStatus }) => {
  return (
    <div className='hero'>
      {/* Only show text when video is NOT playing */}
      {!playStatus && (
        <div className="hero-text">
          <p>{heroData.text1}</p>
          <p>{heroData.text2}</p>
        </div>
      )}

      <div className={`hero-dot-play ${playStatus ? "playing" : ""}`}>
        {/* Show dots only if video is NOT playing */}
        {!playStatus && (
          <ul className="hero-dots">
            <li onClick={() => setHeroCount(0)} className={heroCount === 0 ? "hero-dot orange" : "hero-dot"}></li>
            <li onClick={() => setHeroCount(1)} className={heroCount === 1 ? "hero-dot orange" : "hero-dot"}></li>
            <li onClick={() => setHeroCount(2)} className={heroCount === 2 ? "hero-dot orange" : "hero-dot"}></li>
          </ul>
        )}

        {/* Play/Pause icon */}
        <div className={`hero-play ${playStatus ? "bottom-position" : ""}`}>
          <img
            onClick={() => setPlayStatus(!playStatus)}
            src={playStatus ? pause_icon : play_icon}
            alt=""
          />
          {!playStatus && <p>See the video for information</p>}
        </div>
      </div>
    </div>
  )
}
