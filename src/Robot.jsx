const INK = '#12304A';

function Robot({color = '#3DDC97', size = 96, className = ''}){
    return (
        <svg
            className={`robot ${className}`}
            width={size}
            height={size * 1.08}
            viewBox="0 0 120 130"
            aria-hidden="true"
        >
            <g className="antenna">
                <line x1="60" y1="26" x2="60" y2="11" stroke={INK} strokeWidth="4" strokeLinecap="round" />
                <circle cx="60" cy="9" r="6" fill="#5AB0FF" stroke={INK} strokeWidth="3.5" />
            </g>

            <rect x="8" y="52" width="12" height="24" rx="5" fill={color} stroke={INK} strokeWidth="4" />
            <rect x="100" y="52" width="12" height="24" rx="5" fill={color} stroke={INK} strokeWidth="4" />

            <rect x="18" y="26" width="84" height="66" rx="24" fill={color} stroke={INK} strokeWidth="4" />
            <rect x="30" y="40" width="60" height="38" rx="16" fill="#F2FFFA" stroke={INK} strokeWidth="3" />

            <ellipse className="eye" cx="47" cy="57" rx="5" ry="6.5" fill={INK} />
            <ellipse className="eye" cx="73" cy="57" rx="5" ry="6.5" fill={INK} />
            <path d="M52 68 Q60 75 68 68" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            <circle cx="38" cy="67" r="3.5" fill="#FF9EB5" />
            <circle cx="82" cy="67" r="3.5" fill="#FF9EB5" />

            <rect x="16" y="100" width="14" height="9" rx="4.5" fill={color} stroke={INK} strokeWidth="3.5" />
            <rect x="90" y="100" width="14" height="9" rx="4.5" fill={color} stroke={INK} strokeWidth="3.5" />
            <rect x="34" y="96" width="52" height="26" rx="10" fill={color} stroke={INK} strokeWidth="4" />
            <circle cx="60" cy="109" r="5" fill="#F2FFFA" stroke={INK} strokeWidth="3" />
        </svg>
    );
}

export default Robot;
