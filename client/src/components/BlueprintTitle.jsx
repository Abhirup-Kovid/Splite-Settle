import "../styles/blueprintTitle.css";

function getUnicodeTag(char) {
  return `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`;
}

export default function BlueprintTitle({
  as: Tag = "h1",
  segments = [],
  className = "",
}) {
  return (
    <Tag className={`bp-title ${className}`} data-cursor="glyph">
      {segments.map((seg, segIdx) => {
        const toneClass =
          seg.tone === "gold"
            ? "bp-char--gold"
            : seg.tone === "muted"
            ? "bp-char--muted"
            : "bp-char--pearl";

        const wrapperClass = [seg.italic ? "italic" : "", seg.serif ? "bp-serif" : ""]
          .filter(Boolean)
          .join(" ");

        const tokens = seg.text.split(/(\s+)/);

        return (
          <span key={segIdx} className={wrapperClass || undefined}>
            {tokens.map((token, tokenIdx) => {
              if (!token) return null;

              if (/^\s+$/.test(token)) {
                return <span key={`${segIdx}-${tokenIdx}`}>{token}</span>;
              }

              return (
                <span key={`${segIdx}-${tokenIdx}`} className="bp-word">
                  {Array.from(token).map((char, charIdx) => (
                    <span
                      key={`${segIdx}-${tokenIdx}-${charIdx}`}
                      className={`bp-char ${toneClass}`}
                    >
                      {char}
                      <span className="bp-box" aria-hidden="true">
                        <span className="bp-meta">{getUnicodeTag(char)}</span>
                        <span className="bp-handle bp-handle--tl" />
                        <span className="bp-handle bp-handle--tr" />
                        <span className="bp-handle bp-handle--bl" />
                        <span className="bp-handle bp-handle--br" />
                      </span>
                    </span>
                  ))}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}