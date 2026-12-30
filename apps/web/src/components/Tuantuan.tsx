import { useId } from "react";

type TuantuanProps = {
  /** Extra class names for layout; the drawing itself is fixed. */
  className?: string;
};

/**
 * Tuántuan, the panda guide.
 *
 * Shapes and colours are reused exactly from the official signature design
 * (400×500 viewBox, scarf, sprout and 团 medallion). Only the caption under the
 * panda was dropped: the name is already shown next to the speech.
 * Colours come from the --tuantuan-* tokens so the design values live in one place.
 */
export function Tuantuan({ className }: TuantuanProps) {
  // useId() returns characters such as ':' that are awkward inside url(#...).
  const gradientId = `tuantuan-body-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <svg
      className={className ? `tuantuan ${className}` : "tuantuan"}
      width="400"
      height="500"
      viewBox="0 0 400 500"
      role="img"
      aria-label="Tuántuan, your panda guide"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2=".5" y2="1">
          <stop offset=".45" stopColor="var(--tuantuan-body-light)" />
          <stop offset="1" stopColor="var(--tuantuan-body-shade)" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="436" rx="125" ry="14" fill="var(--tuantuan-shadow)" opacity=".25" />
      <g className="hwrap">
        <ellipse cx="152" cy="414" rx="40" ry="27" fill="var(--tuantuan-dark)" />
        <ellipse cx="248" cy="414" rx="40" ry="27" fill="var(--tuantuan-dark)" />
        <ellipse cx="200" cy="366" rx="84" ry="66" fill={`url(#${gradientId})`} />
        <g className="arm-l">
          <path
            d="M128 340Q76 356 94 394"
            fill="none"
            stroke="var(--tuantuan-dark)"
            strokeWidth="40"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g className="arm-r">
          <path
            d="M272 336Q330 314 324 258"
            fill="none"
            stroke="var(--tuantuan-dark)"
            strokeWidth="40"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g className="head">
          <ellipse cx="98" cy="110" rx="42" ry="42" fill="var(--tuantuan-dark)" />
          <ellipse cx="302" cy="110" rx="42" ry="42" fill="var(--tuantuan-dark)" />
          <ellipse cx="98" cy="113" rx="20" ry="20" fill="var(--tuantuan-ear)" />
          <ellipse cx="302" cy="113" rx="20" ry="20" fill="var(--tuantuan-ear)" />
          <path
            d="M200 76C308 76 344 138 344 212C344 296 282 322 200 322S56 296 56 212C56 138 92 76 200 76Z"
            fill={`url(#${gradientId})`}
          />
          <g className="sprout">
            <path
              d="M200 82Q196 62 202 48"
              fill="none"
              stroke="var(--tuantuan-sprout-stem)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M202 52Q214 14 262 18Q246 54 202 52Z" fill="var(--tuantuan-leaf-light)" />
            <path d="M201 56Q178 30 148 40Q164 66 201 56Z" fill="var(--tuantuan-leaf-dark)" />
          </g>
          <path
            d="M188 162C142 140 92 176 72 254C136 262 192 224 188 162Z"
            fill="var(--tuantuan-dark)"
          />
          <path
            d="M212 162C258 140 308 176 328 254C264 262 208 224 212 162Z"
            fill="var(--tuantuan-dark)"
          />
          <g className="heyes">
            <ellipse cx="148" cy="198" rx="27" ry="31" fill="var(--tuantuan-white)" />
            <ellipse cx="152" cy="202" rx="18" ry="22" fill="var(--tuantuan-eye)" />
            <ellipse cx="146" cy="192" rx="7" ry="7" fill="var(--tuantuan-white)" />
            <ellipse cx="252" cy="198" rx="27" ry="31" fill="var(--tuantuan-white)" />
            <ellipse cx="248" cy="202" rx="18" ry="22" fill="var(--tuantuan-eye)" />
            <ellipse cx="242" cy="192" rx="7" ry="7" fill="var(--tuantuan-white)" />
          </g>
          <ellipse cx="200" cy="244" rx="17" ry="11" fill="var(--tuantuan-dark)" />
          <path
            d="M176 262Q200 268 224 262Q219 294 200 294T176 262Z"
            fill="var(--tuantuan-mouth)"
          />
          <ellipse cx="200" cy="284" rx="13" ry="7" fill="var(--tuantuan-tongue)" />
          <path
            d="M100 148Q120 108 164 94"
            fill="none"
            stroke="var(--tuantuan-white)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g className="scarf">
          <path
            d="M110 302Q200 350 290 302L296 326Q200 384 104 326Z"
            fill="var(--tuantuan-scarf)"
          />
          <path d="M248 340L288 396L256 402L228 354Z" fill="var(--tuantuan-scarf-tail)" />
          <path
            d="M118 316Q200 362 282 316"
            fill="none"
            stroke="var(--tuantuan-scarf-stripe)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx="200" cy="356" rx="25" ry="25" fill="var(--tuantuan-medallion)" />
          <text
            className="tuantuan-medallion-text"
            x="200"
            y="366"
            textAnchor="middle"
            fontSize="28"
            fontWeight="700"
            fill="var(--tuantuan-medallion-ink)"
          >
            团
          </text>
        </g>
      </g>
    </svg>
  );
}
