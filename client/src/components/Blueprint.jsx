const TONE_STYLES = {
  pearl: {
    base: "text-[#F2F1ED]",
    hover: "text-[#E5C66B]",
  },
  muted: {
    base: "text-[#9A938B]",
    hover: "text-[#F2F1ED]",
  },
  gold: {
    base: "text-[#D4AF37]",
    hover: "text-[#FFF3C4]",
  },
};

export default function BlueprintTitle({ as: Tag = "h1", segments = [], className = "" }) {
  const fullText = segments.map((s) => s.text).join("");

  return (
    <Tag className={className} aria-label={fullText}>
      {segments.map((seg, segIdx) => {
        const tokens = seg.text.split(/(\s+)/);
        const colors = TONE_STYLES[seg.tone] || TONE_STYLES.pearl;

        return tokens.map((token, tokIdx) => {
          if (!token) return null;
          if (/^\s+$/.test(token)) {
            return <span key={`${segIdx}-${tokIdx}`}> </span>;
          }

          return (
            <span
              key={`${segIdx}-${tokIdx}`}
              aria-hidden="true"
              className="group/word inline-flex cursor-default"
            >
              {Array.from(token).map((char, charIdx) => (
                <span
                  key={charIdx}
                  className="relative inline-block overflow-hidden pb-[0.08em] -mb-[0.08em]"
                >
                  <span
                    style={{ transitionDelay: `${charIdx * 24}ms` }}
                    className={`inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/word:-translate-y-[115%] ${colors.base}`}
                  >
                    {char}
                  </span>
                  <span
                    style={{ transitionDelay: `${charIdx * 24}ms` }}
                    className={`pointer-events-none absolute inset-0 inline-block translate-y-[115%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/word:translate-y-0 ${colors.hover}`}
                  >
                    {char}
                  </span>
                </span>
              ))}
            </span>
          );
        });
      })}
    </Tag>
  );
}