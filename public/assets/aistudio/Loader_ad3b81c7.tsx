
import './Loader.css';

interface LoaderProps {
  fullScreen?: boolean;
  message?: string;
}

export const Loader = ({
  fullScreen = true,
  message = 'Loading',
}: LoaderProps) => {
  return (
    <div
      className={`loader-container ${
        fullScreen
          ? 'loader-fullscreen'
          : 'loader-inline'
      }`}
      role="status"
      aria-label={message}
    >
      <div className="loader-wrapper">

        {/* Animated Energy Glow */}
        <div className="loader-glow" />

        {/* Expanding Energy Waves */}
        <div className="loader-pulse loader-pulse-1" />
        <div className="loader-pulse loader-pulse-2" />

        {/* Outer Gradient Ring */}
        <div className="loader-circle" />

        {/* Rotating Dashed Ring */}
        <div className="loader-dashed-circle" />

        {/* Inner Reverse Ring */}
        <div className="loader-inner-circle" />

        {/* Dual Glowing Orbit Particles */}
        <div className="loader-orbit" />

        {/* Original QUBINEX Logo */}
        <img
          src="/assets/aistudio/Glossy_Blue_Q_Ribbon_Logo_65e35144.png"
          alt="Qubinex Technologies"
          className="loader-image"
        />

      </div>
    </div>
  );
};
