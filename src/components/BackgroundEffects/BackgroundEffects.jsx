
import "./BackgroundEffects.css";

function BackgroundEffects() {
  return (
    <div className="bg-effects" aria-hidden="true">
      <div className="bg-aurora bg-aurora-blue" />
      <div className="bg-aurora bg-aurora-cyan" />
      <div className="bg-aurora bg-aurora-violet" />

      <div className="bg-noise" />
      <div className="bg-vignette" />
    </div>
  );
}

export default BackgroundEffects;
