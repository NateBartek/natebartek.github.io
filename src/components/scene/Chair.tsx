type ChairProps = {
  jacket?: string // jacket color of the rider on the left
  empty?: boolean // true for chairs coming back down with nobody on them
  seat?: string // color of the seat and backrest
}

// A two-seat chair. (0, 0) is where the hanger grips the cable.
export function Chair({ jacket = '#E2553A', empty = false, seat = '#E2553A' }: ChairProps) {
  return (
    <g transform="scale(2)">
      <line x1={0} y1={0} x2={0} y2={12} stroke="#4A5560" strokeWidth={1.2} />
      <path d="M-14 12 H14 M-14 12 V30 M14 12 V30" stroke="#4A5560" strokeWidth={1} fill="none" />
      <rect x={-14} y={20} width={28} height={2} fill={seat} />

      {!empty && (
        <>
          {/* left rider */}
          <circle cx={-6} cy={19} r={3.2} fill="#F1C9A5" />
          <path d="M-9.2 19 A3.2 3.2 0 0 1 -2.8 19 Z" fill={jacket} />
          <rect x={-9.5} y={22} width={7} height={8} rx={2} fill={jacket} />

          {/* right rider */}
          <circle cx={6} cy={19} r={3.2} fill="#F1C9A5" />
          <path d="M2.8 19 A3.2 3.2 0 0 1 9.2 19 Z" fill="#22303C" />
          <rect x={2.5} y={22} width={7} height={8} rx={2} fill="#22303C" />
        </>
      )}

      {/* seat */}
      <rect x={-14} y={29} width={28} height={3} rx={1} fill={seat} />

      {!empty && (
        <>
          {/* legs and skis */}
          <path d="M-5 32 L-2 39 M7 32 L10 39" stroke="#22303C" strokeWidth={2} strokeLinecap="round" />
          <path d="M-6 40 L8 37 M6 40 L20 37" stroke="#22303C" strokeWidth={1.4} strokeLinecap="round" />
        </>
      )}
    </g>
  )
}