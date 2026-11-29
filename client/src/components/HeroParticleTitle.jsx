import ParticleText from "./ParticleText";

export default function HeroParticleTitle({
  text,
  fontSize = "clamp(3rem, 12vw, 8rem)",
  className = "h-[240px] sm:h-[270px]",
}) {
  return (
    <div className={`w-full text-[#F2F1ED] ${className}`.trim()}>
      <ParticleText
        text={text}
        particleSize={2}
        density={4}
        color="currentColor"
        highlightColor="#D4AF37"
        highlightMode="motion"
        shape="circle"
        intro="gather"
        scatter={180}
        gatherDuration={1600}
        stagger={420}
        clickBurst
        burstStrength={1}
        pointerRepel={40}
        repelRadius={120}
        idleDrift={0.7}
        trigger="mount"
        fontSize={fontSize}
        fontWeight={800}
        fontFamily="inherit"
        glow
      />
    </div>
  );
}