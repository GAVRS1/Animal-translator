const ink = "#362a29";
const coats = [
  "#ffae58",
  "#d18a51",
  "#c7bed7",
  "#6bc99d",
  "#bb7146",
  "#97ce74",
];
const shapes = [
  "M24 92Q24 85 27 76L26 36Q26 24 36 30L62 47Q80 43 98 47L124 30Q134 24 134 36L133 76Q136 85 136 92C136 150 24 150 24 92Z",
  "M31 92C31 20 129 20 129 92C129 150 31 150 31 92Z",
  "M29 96C29 32 131 32 131 96C131 151 29 151 29 96Z",
  "M28 85C28 14 132 14 132 85C132 154 28 154 28 85Z",
  "M40 72C40 8 120 8 120 72Q120 89 112 112Q80 125 48 112Q40 89 40 72Z",
  "M20 89C20 24 140 24 140 89C140 148 20 148 20 89Z",
];
export function Pet({ n, mood = "neutral" }: { n: number; mood?: string }) {
  const horse = n === 4,
    bird = n === 3,
    turtle = n === 5,
    happy = mood === "happy",
    calm = mood === "calm",
    worried = mood === "worried",
    stern = mood === "stern",
    alert = mood === "alert",
    curious = mood === "curious";
  const y = horse ? 77 : n === 2 ? 91 : 84,
    x = horse ? 58 : turtle ? 50 : 55;
  return (
    <svg
      key={mood}
      aria-hidden="true"
      className={"portrait " + mood}
      viewBox="0 0 160 150"
      fill={coats[n]}
      stroke={ink}
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[0, 1].map((side) => (
        <g
          key={side}
          transform={side ? "translate(160 0) scale(-1 1)" : undefined}
        >
          {n === 1 && (
            <path
              d="M66 54C36 27 23 50 11 86C2 112 31 124 46 99Z"
              fill="#915333"
            />
          )}
          {n === 2 && (
            <>
              <path d="M48 75C3 1 61 -21 74 61Z" />
              <path d="M54 62C26 6 55 14 65 62Z" fill="#fa9a9e" stroke="none" />
            </>
          )}
          {horse && (
            <>
              <path d="M42 61Q25 39 36 12Q58 19 63 48Z" />
              <path
                d="M43 49Q36 34 40 23L55 47Z"
                fill="#733d30"
                stroke="none"
              />
            </>
          )}
          {turtle && (
            <>
              <path d="M80 141H23C7 141 7 103 31 80L80 96" fill="#447e53" />
              <path
                d="M37 120L28 141M36 122L13 118"
                fill="none"
                stroke="#28573d"
                strokeWidth="3"
              />
            </>
          )}
        </g>
      ))}
      {bird && <path d="M68 49Q68 30 48 18Q71 13 83 30Q86 18 105 13L96 48" />}
      <path d={shapes[n]} />
      {n === 0 && (
        <>
          <path
            d="M36 64L35 40L54 53M124 64L125 40L106 53"
            fill="#fa8080"
            stroke="none"
          />
          <path
            d="M68 51L70 60M80 50V64M92 51L90 60"
            stroke="#c06a30"
            strokeWidth="5"
          />
          <path
            d="M44 104L33 103M47 111L37 115M116 104L127 103M113 111L123 115"
            strokeWidth="3"
          />
        </>
      )}
      {n === 1 && (
        <path d="M73 40Q80 38 87 40L94 103H66Z" stroke="none" fill="#fff3db" />
      )}
      {horse && (
        <>
          <path d="M71 50L75 105H85L89 50" fill="#ffefce" stroke="none" />
          <path
            d="M44 50C51 21 86 13 111 34Q96 36 88 50L85 42Q68 55 44 50Z"
            fill="#623629"
          />
        </>
      )}
      {bird && (
        <path
          d="M80 72C45 28 20 94 49 115Q80 140 111 115C140 94 115 28 80 72"
          stroke="none"
          fill="#fff0b3"
        />
      )}
      {turtle && (
        <>
          <path
            d="M31 94L40 100M129 94L120 100"
            stroke="#d85541"
            strokeWidth="7"
          />
          <path
            d="M70 58L72 56M80 54V51M90 58L88 56"
            stroke="#57934b"
            strokeWidth="5"
          />
        </>
      )}
      {n < 3 && (
        <ellipse
          cx="80"
          cy="111"
          rx="28"
          ry="18"
          stroke="none"
          fill="#fff6e3"
        />
      )}
      {[x, 160 - x].map((cx, i) => (
        <g key={cx} transform={"translate(" + cx + " " + y + ")"}>
          {(stern || worried || alert || (curious && i === 1)) && (
            <path
              transform={i ? "scale(-1 1)" : undefined}
              d={
                stern
                  ? "M-8 -18L7 -12"
                  : worried
                    ? "M-8 -13Q1 -13 7 -19"
                    : "M-7 -16Q0 -21 7 -16"
              }
              fill="none"
              strokeWidth="3"
            />
          )}
          <g className="eyes">
            {happy || calm ? (
              <path
                d={happy ? "M-8 2Q0 -10 8 2" : "M-8 -1Q0 7 8 -1"}
                fill="none"
                strokeWidth="4.4"
              />
            ) : (
              <g stroke="none">
                <ellipse rx={alert ? 8 : 6.4} ry={alert ? 10 : 8} fill={ink} />
                <circle cx={curious ? 1 : -2} cy="-3" r="2.2" fill="white" />
              </g>
            )}
          </g>
          {!horse && !turtle && (
            <ellipse
              cx={i ? 7 : -7}
              cy="14"
              rx="7"
              ry="4"
              fill={bird ? "#ff8b49" : "#f68179"}
              stroke="none"
            />
          )}
        </g>
      ))}
      {bird ? (
        <>
          <path d="M68 99Q80 141 92 99" fill="#c15b28" />
          <path
            d="M66 100C66 81 94 81 94 100Q85 101 80 112Q75 101 66 100Z"
            fill="#ffb534"
          />
        </>
      ) : (
        <>
          {horse && <ellipse cx="80" cy="113" rx="33" ry="23" fill="#ffcf9f" />}
          {horse || turtle ? (
            [67, 93].map((cx) => (
              <ellipse
                key={cx}
                cx={cx}
                cy={horse ? 108 : 95}
                rx={horse ? 3 : 2}
                ry={horse ? 4 : 2.5}
                stroke="none"
                fill={ink}
              />
            ))
          ) : (
            <path
              d="M73 102C71 97 89 97 87 102Q80 113 73 102Z"
              fill={n === 1 ? ink : "#f68d81"}
              strokeWidth="2.7"
            />
          )}
          <g
            transform={
              "translate(80 " + (horse ? 122 : turtle ? 111 : 115) + ")"
            }
            fill="none"
            strokeWidth="3.2"
          >
            {alert ? (
              <ellipse rx="4" ry="5" fill={ink} />
            ) : (
              <path
                d={
                  worried
                    ? "M-8 2Q0 -5 8 2"
                    : stern
                      ? "M-8 0H8"
                      : happy
                        ? "M-12 -2Q0 11 12 -2"
                        : curious
                          ? "M-6 0Q1 4 9 -3"
                          : "M-8 0Q0 6 8 0"
                }
              />
            )}
          </g>
        </>
      )}
    </svg>
  );
}
