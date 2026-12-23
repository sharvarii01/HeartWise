/**
 * Serene, warm editorial illustration for the Heartwise landing hero.
 * Depicts a nursing student listening attentively beside Margaret in a sunlit room
 * with soft curtains, a potted plant, and a ceramic teacup.
 */
export function CareIllustration() {
  return (
    <div className="relative rounded-[2rem] overflow-hidden card-warm bg-[#F6EFE5] p-3 sm:p-4">
      <svg
        viewBox="0 0 640 480"
        className="w-full h-auto rounded-[1.5rem]"
        role="img"
        aria-label="Illustration of a nursing student speaking warmly with an elderly woman sitting by a sunlit window"
      >
        <defs>
          <linearGradient id="sunGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFDF7" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#F4ECE0" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#E7EFEA" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="windowLight" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#FFF9EB" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFF9EB" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Room wall background */}
        <rect width="640" height="480" fill="url(#sunGlow)" />

        {/* Soft organic ambient accents */}
        <circle cx="545" cy="85" r="120" fill="#ECE7F3" fillOpacity="0.55" />
        <circle cx="110" cy="400" r="130" fill="#E1ECE5" fillOpacity="0.55" />

        {/* Wainscoting / calm floor */}
        <rect x="0" y="348" width="640" height="132" fill="#E9DFD1" />
        <line x1="0" y1="348" x2="640" y2="348" stroke="#D8CBB8" strokeWidth="2" />
        {/* Soft woven rug */}
        <ellipse cx="320" cy="415" rx="235" ry="38" fill="#DFEAE3" fillOpacity="0.78" />
        <ellipse cx="320" cy="415" rx="195" ry="27" fill="none" stroke="#B7CBBF" strokeWidth="1.5" strokeDasharray="6 6" />

        {/* Sunlit Window */}
        <rect x="200" y="54" width="230" height="225" rx="12" fill="#FBF8F0" stroke="#D7CBB8" strokeWidth="4" />
        <rect x="212" y="66" width="206" height="201" rx="6" fill="#EBF2EC" />
        {/* Soft morning sky and distant foliage */}
        <circle cx="275" cy="128" r="34" fill="#FFF7DF" />
        <path d="M212 225 Q265 182 325 210 Q380 185 418 218 L418 267 L212 267 Z" fill="#C4D8CB" />
        <path d="M212 242 Q290 218 355 245 Q390 232 418 248 L418 267 L212 267 Z" fill="#A5C0AE" />
        {/* Window mullions */}
        <line x1="315" y1="66" x2="315" y2="267" stroke="#FBF8F0" strokeWidth="5" />
        <line x1="212" y1="168" x2="418" y2="168" stroke="#FBF8F0" strokeWidth="5" />
        {/* Gentle diagonal sunlight wash */}
        <polygon points="212,66 418,66 500,400 175,400" fill="url(#windowLight)" />

        {/* Flowing soft curtains */}
        <path d="M180 48 L228 48 C222 140 234 220 205 292 L166 292 C182 210 170 130 180 48 Z" fill="#EFEBF5" />
        <path d="M402 48 L450 48 C462 135 450 215 466 292 L426 292 C398 220 410 140 402 48 Z" fill="#EFEBF5" />
        <line x1="162" y1="48" x2="468" y2="48" stroke="#B7AA98" strokeWidth="5" strokeLinecap="round" />

        {/* Potted plant on left */}
        <path d="M108 320 L146 320 L139 365 L115 365 Z" fill="#C7A992" />
        <ellipse cx="127" cy="320" rx="19" ry="5" fill="#B5957C" />
        <path d="M127 318 C116 286 92 276 88 250 C112 254 128 274 127 318 Z" fill="#7D9D8A" />
        <path d="M127 318 C134 278 158 262 170 238 C144 244 129 270 127 318 Z" fill="#6F8F7D" />
        <path d="M127 316 C125 278 118 248 128 224 C139 248 136 278 127 316 Z" fill="#92B09D" />

        {/* Cozy armchair for Margaret (right) */}
        <path d="M368 245 Q368 212 406 212 L488 212 Q522 212 522 248 L522 360 L368 360 Z" fill="#DFD4C4" />
        <path d="M380 232 Q445 218 506 234 L506 325 L380 325 Z" fill="#EBE2D5" />
        {/* Armrests */}
        <rect x="358" y="294" width="32" height="72" rx="15" fill="#D5C8B5" />
        <rect x="502" y="294" width="32" height="72" rx="15" fill="#D5C8B5" />
        {/* Cushion & wooden legs */}
        <rect x="380" y="328" width="132" height="28" rx="10" fill="#EAE2D6" />
        <rect x="388" y="362" width="10" height="32" rx="4" fill="#9B836C" />
        <rect x="494" y="362" width="10" height="32" rx="4" fill="#9B836C" />

        {/* Margaret (seated gracefully, sage cardigan, warm thoughtful face) */}
        {/* Blanket / skirt */}
        <path d="M394 316 L496 316 L478 398 L398 398 Z" fill="#8D84A8" fillOpacity="0.48" />
        {/* Legs & gentle slippers */}
        <path d="M402 368 L396 404 L414 404 L418 368 Z" fill="#E3C7B0" />
        <path d="M430 368 L426 404 L444 404 L446 368 Z" fill="#E3C7B0" />
        <ellipse cx="404" cy="406" rx="12" ry="6" fill="#6F8F7D" />
        <ellipse cx="434" cy="406" rx="12" ry="6" fill="#6F8F7D" />
        {/* Cardigan torso */}
        <path d="M408 242 C412 226 468 226 476 244 L490 326 L396 326 Z" fill="#6F8F7D" />
        <path d="M432 238 L448 238 L444 275 L428 275 Z" fill="#FAF6EE" />
        {/* Margaret's folded hands */}
        <path d="M405 268 C392 288 398 308 416 314 L436 314" stroke="#6F8F7D" strokeWidth="18" strokeLinecap="round" fill="none" />
        <path d="M475 268 C482 292 470 308 448 314" stroke="#5F7E6D" strokeWidth="17" strokeLinecap="round" fill="none" />
        <ellipse cx="435" cy="314" rx="13" ry="7.5" fill="#F0D8C3" />
        {/* Margaret head & silver hair */}
        <circle cx="445" cy="204" r="24" fill="#F2DBC6" />
        <path d="M422 204 C420 176 446 168 463 176 C474 182 476 200 468 208 C462 192 448 186 436 189 C428 191 424 198 422 204 Z" fill="#D2D3DA" />
        <circle cx="468" cy="184" r="11" fill="#C4C5CD" />
        {/* Profile gentle features */}
        <circle cx="435" cy="203" r="1.9" fill="#3B4447" />
        <path d="M428 214 Q434 218.5 440 214.5" stroke="#A67063" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <ellipse cx="438" cy="209" rx="3.4" ry="2" fill="#E3B39F" fillOpacity="0.45" />

        {/* Small wooden side table with warm teacup */}
        <ellipse cx="322" cy="336" rx="38" ry="8" fill="#D2BEA8" />
        <rect x="317" y="340" width="10" height="58" rx="4" fill="#B59B82" />
        <ellipse cx="322" cy="398" rx="22" ry="5" fill="#B59B82" />
        {/* Ceramic teacup & gentle steam */}
        <ellipse cx="322" cy="333" rx="11" ry="3.2" fill="#FBF8F3" />
        <path d="M313 321 L331 321 L329 332 Q322 336 315 332 Z" fill="#FFFDF9" stroke="#D5C8B8" strokeWidth="1" />
        <path d="M330 323 Q336 324 335 328 Q334 331 329 330" stroke="#D5C8B8" strokeWidth="1.2" fill="none" />
        <path d="M318 314 Q315 307 319 301" stroke="#C5BBAE" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.65" />
        <path d="M326 312 Q329 305 325 299" stroke="#C5BBAE" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.65" />

        {/* Nursing student seated calmly on a soft stool (left) */}
        {/* Stool */}
        <rect x="172" y="346" width="84" height="14" rx="7" fill="#C9B6A2" />
        <rect x="184" y="360" width="8" height="44" rx="3" fill="#9E8771" />
        <rect x="236" y="360" width="8" height="44" rx="3" fill="#9E8771" />
        {/* Student trousers */}
        <path d="M196 322 L272 322 L286 392 L268 394 L256 346 L204 346 Z" fill="#465861" />
        <ellipse cx="282" cy="396" rx="14" ry="6" fill="#2F383C" />
        {/* Student calm tunic / scrubs */}
        <path d="M174 238 C178 220 226 220 238 242 L252 332 L172 332 Z" fill="#E7EFEA" stroke="#C9DACF" strokeWidth="1.5" />
        {/* Soft stethoscope drape */}
        <path d="M194 230 C194 260 214 268 224 252" stroke="#6F8F7D" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <circle cx="225" cy="251" r="4" fill="#5D7C6B" />
        {/* Student attentive reaching arm */}
        <path d="M220 248 C242 276 266 286 294 286" stroke="#E7EFEA" strokeWidth="18" strokeLinecap="round" fill="none" />
        <path d="M220 248 C242 276 266 286 294 286" stroke="#C9DACF" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.5" />
        <ellipse cx="298" cy="286" rx="10" ry="6.5" fill="#E8C6AB" />
        {/* Student head */}
        <circle cx="212" cy="196" r="22" fill="#E9C9AF" />
        <path d="M188 198 C186 168 214 162 228 174 C236 181 236 190 232 195 C224 184 206 182 196 198 Z" fill="#463830" />
        <circle cx="192" cy="202" r="9.5" fill="#463830" />
        <circle cx="221" cy="195" r="1.9" fill="#2B2D2F" />
        <path d="M216 206 Q222 210 227 206" stroke="#9C6A5B" strokeWidth="1.6" fill="none" strokeLinecap="round" />

        {/* Subtle speech connection arc — evoking gentle conversation */}
        <path
          d="M272 190 Q332 152 396 186"
          stroke="#6F8F7D"
          strokeWidth="2"
          strokeDasharray="4 7"
          strokeLinecap="round"
          fill="none"
          opacity="0.55"
        />
        <circle cx="334" cy="166" r="14" fill="#FFFDF9" stroke="#C9DACF" strokeWidth="1.5" />
        <path
          d="M334 172.5 C334 172.5 327.5 168.5 327.5 163.8 C327.5 161.6 329.2 160 331.2 160 C332.4 160 333.4 160.7 334 161.6 C334.6 160.7 335.6 160 336.8 160 C338.8 160 340.5 161.6 340.5 163.8 C340.5 168.5 334 172.5 334 172.5 Z"
          fill="#6F8F7D"
        />
      </svg>
    </div>
  );
}
