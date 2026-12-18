// Original vector portraits share a muzzle and eyes.
export function Pet({ n }: { n: number }) {
  const fur = ["#f5a450", "#c57c48", "#aaa9c2"][n],
    ink = "#302820";
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 150"
      fill={fur}
      stroke={ink}
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {n === 2 && (
        <>
          <path d="M56 77C7 -2 57 -22 77 65L86 67C99 -22 153 -4 105 81Z" />
          <path
            d="M59 60Q36 3 55 31L71 65M92 65Q117 3 112 37L102 67"
            stroke="none"
            fill="#ffb5ab"
          />
        </>
      )}
      {n === 1 && (
        <path
          d="M54 54Q31 32 12 95Q8 126 43 118L120 119Q158 125 146 86Q126 33 104 55"
          fill="#87502f"
        />
      )}
      <path
        d={
          n === 0
            ? "M30 89Q26 67 31 39Q32 31 40 36L64 53Q80 49 97 53L121 35Q130 30 130 44L131 89C151 150 10 151 30 89Z"
            : "M33 95C37 31 124 31 127 95C142 150 15 150 33 95Z"
        }
      />
      {n === 0 ? (
        <>
          <path
            fill="#f98379"
            stroke="none"
            d="M39 66L39 46L55 58M106 58L122 46L122 68"
          />
          <path
            d="M65 56L69 67M80 54V69M94 56L91 66"
            stroke="#ae5728"
            strokeWidth="6"
          />
        </>
      ) : n === 1 ? (
        <path fill="#fff3dc" stroke="none" d="M72 50L66 91H94L85 50Z" />
      ) : null}
      <path
        d="M47 115Q46 99 70 95Q80 84 90 95Q114 99 113 115Q112 132 80 133Q47 132 47 115"
        fill="#fff7df"
        stroke="none"
      />
      {[57, 103].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="88" rx="5" ry="7" fill={ink} />
          <circle cx={x - 1} cy="86" r="2" fill="white" stroke="none" />
          <ellipse
            cx={x + (x < 80 ? -10 : 10)}
            cy="102"
            rx="8"
            ry="4.5"
            stroke="none"
            fill="#fa9181"
          />
        </g>
      ))}
      {n === 1 && <path d="M72 111Q72 136 89 123L90 110" fill="#fa8079" />}
      <path
        d="M74 98Q80 95 86 98Q86 101 80 104Q74 101 74 98"
        fill={n === 1 ? ink : "#f68d81"}
      />
      <path d="M80 104V110M69 109Q73 118 80 110Q88 118 91 109" fill="none" />
      {n === 0 && (
        <path d="M39 105L16 102M40 112L20 118M121 105L144 102M120 112L140 118" />
      )}
    </svg>
  );
}
