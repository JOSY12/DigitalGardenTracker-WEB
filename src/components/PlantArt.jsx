const colors = {
  fitness: ['#e9bc64', '#d77b45'],
  learning: ['#8da886', '#436d4a'],
  mindfulness: ['#d59aab', '#a75c72'],
  nutrition: ['#99b86d', '#4a783a'],
  creativity: ['#d6a66d', '#b26c3e'],
  social: ['#ce9281', '#a2574a'],
  custom: ['#85a890', '#3c6d51']
}
export default function PlantArt({
  category = 'custom',
  health = 70,
  className = '',
  hero = false
}) {
  const [soft, bold] = colors[category] || colors.custom
  const flower = ['fitness', 'mindfulness', 'social'].includes(category)
  return (
    <svg
      className={'plant-art ' + className}
      viewBox={hero ? '0 0 420 250' : '0 0 220 190'}
      fill="none"
      aria-hidden="true"
    >
      {hero ? (
        <>
          <path
            d="M25 223h370M48 218v-18m320 18v-13"
            stroke="#254934"
            strokeWidth="2"
          />
          <circle
            cx="325"
            cy="58"
            r="35"
            fill="#e4bd68"
            stroke="#254934"
            strokeWidth="2"
          />
          <path
            d="M325 9v-8m0 113v-8m49-48h10m-117 0h10m84-36 7-7m-86 86 7-7"
            stroke="#254934"
            strokeWidth="2"
          />
          <g transform="translate(9 10)">
            <path
              d="M97 162V47m0 86C40 134 40 92 40 92c44-4 57 41 57 41Zm0-35c56 4 65-43 65-43-51-6-65 43-65 43Z"
              fill="#718d60"
              stroke="#254934"
              strokeWidth="2.5"
            />
            <path
              d="M62 164h73l-10 49H73z"
              fill="#c97c58"
              stroke="#254934"
              strokeWidth="2.5"
            />
            <path
              d="M57 158h83v14H57z"
              fill="#e0a280"
              stroke="#254934"
              strokeWidth="2.5"
            />
            <path
              d="m84 183 3 18m23-18-3 18"
              stroke="#9a573c"
              strokeWidth="2"
            />
          </g>
          <g transform="translate(161 20)">
            <path
              d="M65 172V77m0 52c-38 0-46-30-46-30 38-4 46 30 46 30Zm0-19c41-1 48-33 48-33-38-4-48 33-48 33Z"
              fill="#9dac71"
              stroke="#254934"
              strokeWidth="2.5"
            />
            <path
              d="M57 78C15 64 47 27 65 56c6-42 50-25 30 3 34 0 28 43-3 39-5 29-37 17-35-20Z"
              fill="#ead389"
              stroke="#254934"
              strokeWidth="2.5"
            />
            <circle
              cx="73"
              cy="76"
              r="13"
              fill="#c78454"
              stroke="#254934"
              strokeWidth="2"
            />
            <path
              d="M34 173h69l-9 29H44z"
              fill="#3d694b"
              stroke="#254934"
              strokeWidth="2.5"
            />
            <path
              d="M28 165h81v14H28z"
              fill="#6d9367"
              stroke="#254934"
              strokeWidth="2.5"
            />
          </g>
          <g transform="translate(292 83)">
            <path
              d="M36 101V26m0 57C5 74 5 47 5 47c29-1 31 36 31 36Zm0-23C72 62 73 28 73 28c-32-2-37 32-37 32Z"
              fill="#467b54"
              stroke="#254934"
              strokeWidth="2.5"
            />
            <path
              d="M12 103h57l-8 33H20z"
              fill="#b9c39a"
              stroke="#254934"
              strokeWidth="2.5"
            />
            <path
              d="M8 97h65v12H8z"
              fill="#d9dfbf"
              stroke="#254934"
              strokeWidth="2.5"
            />
          </g>
          <path d="m177 55 4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#254934" />
          <path d="m387 142 3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#254934" />
        </>
      ) : (
        <>
          <ellipse
            cx="110"
            cy="175"
            rx="57"
            ry="7"
            fill="#254934"
            opacity=".1"
          />
          <g opacity={health < 30 ? '.68' : '1'}>
            <path
              d={health < 30 ? 'M110 142V86c0-28-31-37-35-12' : 'M110 144V52'}
              stroke="#31583e"
              strokeWidth="3"
            />
            {flower ? (
              <>
                <path
                  d="M108 108C65 110 58 78 58 78c39-3 50 30 50 30Z"
                  fill="#789b63"
                  stroke="#31583e"
                  strokeWidth="2"
                />
                <path
                  d="M111 127c40 1 50-32 50-32-38-5-50 32-50 32Z"
                  fill="#a2b87a"
                  stroke="#31583e"
                  strokeWidth="2"
                />
                <g
                  transform={
                    health < 30 ? 'translate(-37 26) rotate(-12 110 52)' : ''
                  }
                >
                  <path
                    d="M109 35C86 4 61 36 82 53c-30 12-12 43 12 30 1 32 36 32 38 0 26 13 42-21 12-30 21-20-7-49-27-18Z"
                    fill={soft}
                    stroke="#31583e"
                    strokeWidth="2"
                  />
                  <circle
                    cx="112"
                    cy="56"
                    r="17"
                    fill={bold}
                    stroke="#31583e"
                    strokeWidth="2"
                  />
                  <path
                    d="m108 51 3 4m8 2-4 3m-9 3 3-2"
                    stroke="#31583e"
                    strokeWidth="1.5"
                  />
                </g>
              </>
            ) : (
              <>
                <path
                  d="M109 93C57 96 48 51 48 51c47-6 61 42 61 42Z"
                  fill={soft}
                  stroke="#31583e"
                  strokeWidth="2"
                />
                <path
                  d="M111 114c55 1 64-47 64-47-48-5-64 47-64 47Z"
                  fill={bold}
                  stroke="#31583e"
                  strokeWidth="2"
                />
                <path
                  d="M110 68C81 57 85 23 85 23c36 6 25 45 25 45Z"
                  fill="#94ad73"
                  stroke="#31583e"
                  strokeWidth="2"
                />
                <path
                  d="m64 63 43 29m8 17 44-29"
                  stroke="#31583e"
                  strokeWidth="1.3"
                />
                <path
                  d="M111 50c34 1 39-30 39-30-34-1-39 30-39 30Z"
                  fill={soft}
                  stroke="#31583e"
                  strokeWidth="2"
                />
              </>
            )}
            <path
              d="M77 140h67l-11 35H88z"
              fill="#c48160"
              stroke="#31583e"
              strokeWidth="2"
            />
            <path
              d="M72 135h77v13H72z"
              fill="#dfa080"
              stroke="#31583e"
              strokeWidth="2"
            />
            <path
              d="m98 154 3 14m20-14-3 14"
              stroke="#a36549"
              strokeWidth="1.5"
            />
          </g>
          {health >= 100 && (
            <>
              <path
                d="m181 29 3 8 8 3-8 3-3 8-3-8-8-3 8-3zM43 113l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
                fill="#c28e38"
              />
              <path
                d="m44 35 5 5m125 89 5-5"
                stroke="#c28e38"
                strokeWidth="2"
              />
            </>
          )}
        </>
      )}
    </svg>
  )
}
