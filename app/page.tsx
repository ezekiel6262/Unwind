"use client";
import { useState } from "react";
import { valid } from "../lib/address";
export default function Home() {
  const [v, setV] = useState(640);
  function noSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem(
      "address",
    ) as HTMLInputElement;
    const addr = input.value.trim();
    if (valid(addr)) location.href = "/app/" + addr;
    else {
      input.setCustomValidity("Enter a valid Solana address");
      input.reportValidity();
      input.oninput = () => input.setCustomValidity("");
    }
  }
  function onV(e: React.ChangeEvent<HTMLInputElement>) {
    setV(Number(e.target.value));
  }
  function money(n: number) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }
  const {
    sizeTxt,
    gotTxt,
    keptTxt,
    keptColor,
    moveTxt,
    sentence,
    curveD,
    areaD,
    mx,
    my,
    presets,
  } = (() => {
    const y = 54545.45,
      V = 120000,
      L = Math.log(V / 100);

    const s = 100 * Math.exp((L * v) / 1000);
    const r = y / (y + s);
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48,
        ss = 100 * Math.exp(L * t),
        rr = y / (y + ss);
      pts.push(
        (20 + t * 560).toFixed(1) + "," + (20 + (1 - rr) * 200).toFixed(1),
      );
    }
    const curveD = "M" + pts.join(" L");
    const areaD = "M20,20 L580,20 L" + pts.slice().reverse().join(" L") + " Z";
    const mk = (label: string, target: number) => {
      const tv = Math.round((1000 * Math.log(target / 100)) / L);
      const on = Math.abs(tv - v) < 3;
      return {
        label,
        pick: () => setV(tv),
        bg: on ? "#B5FF63" : "transparent",
        fg: on ? "#090B0E" : "#C4CAD3",
        bd: on ? "#B5FF63" : "#262D36",
      };
    };
    const lost = s - s * r;
    return {
      sizeTxt: money(s),
      gotTxt: money(s * r),
      keptTxt: (r * 100).toFixed(1) + "%",
      keptColor: r > 0.9 ? "#B5FF63" : r > 0.6 ? "#FFB547" : "#FF626D",
      moveTxt: "-" + ((1 - r * r) * 100).toFixed(1) + "%",
      sentence:
        r > 0.97
          ? "At this size the pool barely notices you. The screen price is close to the truth."
          : "At this size you leave " +
            money(lost) +
            " in the pool. The screen price never mentioned it.",
      curveD,
      areaD,
      mx: (20 + (v / 1000) * 560).toFixed(1),
      my: (20 + (1 - r) * 200).toFixed(1),
      presets: [
        mk("$1k", 1000),
        mk("$10k", 10000),
        mk("$50k", 50000),
        mk("All of it", 120000),
      ],
    };
  })();
  return (
    <div
      style={{
        background: `#090B0E`,
        color: `#F5F7FA`,
        fontFamily: `var(--font-geist-sans), Inter, system-ui, sans-serif`,
        overflowX: `hidden`,
      }}
    >
      <header
        style={{
          maxWidth: `1240px`,
          margin: `0 auto`,
          padding: `20px clamp(16px, 4vw, 40px)`,
          display: `flex`,
          flexWrap: `wrap`,
          alignItems: `center`,
          justifyContent: `space-between`,
          gap: `16px`,
        }}
      >
        <a
          href="#top"
          style={{
            display: `flex`,
            alignItems: `center`,
            gap: `10px`,
            textDecoration: `none`,
          }}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            stroke="#B5FF63"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4v10a10 10 0 0 0 20 0V4"></path>
            <path d="M8.5 4v10a5.5 5.5 0 0 0 11 0V9"></path>
            <path d="M13 4v10a1 1 0 0 0 2 0v-1"></path>
          </svg>
          <span
            style={{
              fontFamily: `var(--font-geist-mono), monospace`,
              fontWeight: `600`,
              fontSize: `15px`,
              letterSpacing: `0.18em`,
            }}
          >
            UNWIND
          </span>
        </a>
        <nav
          aria-label="Main"
          style={{
            display: `flex`,
            flexWrap: `wrap`,
            alignItems: `center`,
            gap: `clamp(12px, 2.4vw, 28px)`,
            fontSize: `14px`,
          }}
        >
          <a href="/markets" style={{textDecoration:"none",color:"#B5FF63"}}>Unwind Index</a>
          <a href="#how" style={{ textDecoration: `none`, color: `#C4CAD3` }}>
            How it works
          </a>
          <a
            href="/method"
            style={{ textDecoration: `none`, color: `#C4CAD3` }}
          >
            Method
          </a>
          <a
            href="#pricing"
            style={{ textDecoration: `none`, color: `#C4CAD3` }}
          >
            Pricing
          </a>
          <a
            className="uw-btn"
            href="/app"
            style={{
              textDecoration: `none`,
              background: `#B5FF63`,
              color: `#090B0E`,
              fontWeight: `600`,
              padding: `11px 18px`,
              borderRadius: `999px`,
              minHeight: `44px`,
              boxSizing: `border-box`,
              display: `inline-flex`,
              alignItems: `center`,
            }}
          >
            Open app
          </a>
        </nav>
      </header>

      <section
        id="top"
        style={{
          maxWidth: `1240px`,
          margin: `0 auto`,
          padding: `clamp(32px, 6vw, 80px) clamp(16px, 4vw, 40px) clamp(56px, 8vw, 110px)`,
          display: `grid`,
          gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 440px), 1fr))`,
          gap: `clamp(40px, 6vw, 80px)`,
          alignItems: `center`,
        }}
      >
        <div style={{ display: `flex`, flexDirection: `column`, gap: `28px` }}>
          <div
            style={{
              display: `inline-flex`,
              alignSelf: `flex-start`,
              alignItems: `center`,
              gap: `8px`,
              border: `1px solid #262D36`,
              borderRadius: `999px`,
              padding: `7px 14px`,
              fontFamily: `var(--font-geist-mono), monospace`,
              fontSize: `12px`,
              color: `#C4CAD3`,
              letterSpacing: `0.04em`,
            }}
          >
            <span
              style={{
                width: `7px`,
                height: `7px`,
                borderRadius: `50%`,
                background: `#B5FF63`,
              }}
            ></span>
            Liquidity intelligence for Solana
          </div>
          <h1
            style={{
              margin: `0`,
              fontSize: `clamp(42px, 6vw, 80px)`,
              lineHeight: `0.98`,
              letterSpacing: `-0.04em`,
              fontWeight: `600`,
            }}
          >
            Your wallet shows one number.{" "}
            <span style={{ color: `#B5FF63` }}>The market pays another.</span>
          </h1>
          <p
            style={{
              margin: `0`,
              fontSize: `clamp(17px, 1.6vw, 20px)`,
              lineHeight: `1.55`,
              color: `#A9B1BC`,
              maxWidth: `520px`,
            }}
          >
            Unwind checks sell quotes for your exact positions, then prints the
            receipt. No signature required.
          </p>
          <form
            style={{
              display: `flex`,
              flexWrap: `wrap`,
              gap: `10px`,
              maxWidth: `560px`,
            }}
            onSubmit={noSubmit}
          >
            <label
              style={{
                flex: `1 1 260px`,
                display: `flex`,
                flexDirection: `column`,
              }}
            >
              <span
                style={{
                  position: `absolute`,
                  width: `1px`,
                  height: `1px`,
                  overflow: `hidden`,
                  clip: `rect(0 0 0 0)`,
                }}
              >
                Solana wallet or token address
              </span>
              <input
                required
                name="address"
                type="text"
                placeholder="Paste a Solana wallet or token address"
                style={{
                  height: `54px`,
                  boxSizing: `border-box`,
                  background: `#11151A`,
                  border: `1px solid #262D36`,
                  borderRadius: `14px`,
                  padding: `0 18px`,
                  color: `#F5F7FA`,
                  fontFamily: `var(--font-geist-mono), monospace`,
                  fontSize: `14px`,
                  outlineColor: `#B5FF63`,
                }}
              />
            </label>
            <button
              className="uw-btn"
              style={{
                height: `54px`,
                boxSizing: `border-box`,
                display: `inline-flex`,
                alignItems: `center`,
                gap: `10px`,
                padding: `0 24px`,
                borderRadius: `14px`,
                background: `#B5FF63`,
                color: `#090B0E`,
                fontWeight: `600`,
                textDecoration: `none`,
                fontSize: `16px`,
              }}
            >
              Unwind it
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6"></path>
              </svg>
            </button>
          </form>
          <div
            style={{
              display: `flex`,
              flexWrap: `wrap`,
              gap: `8px 24px`,
              fontSize: `14px`,
              color: `#929BA8`,
            }}
          >
            <a
              href="/app"
              style={{ color: `#F5F7FA`, textUnderlineOffset: `4px` }}
            >
              Try the example wallet
            </a>
            <span>Read-only. We never ask for a seed phrase.</span>
          </div>
        </div>

        <div
          style={{
            position: `relative`,
            maxWidth: `440px`,
            width: `100%`,
            justifySelf: `center`,
          }}
        >
          <div
            style={{
              height: `18px`,
              borderRadius: `10px`,
              background: `#000`,
              border: `1px solid #262D36`,
              position: `relative`,
              zIndex: `2`,
              boxShadow: `0 10px 30px rgba(0,0,0,0.6)`,
            }}
          ></div>
          <div
            style={{
              margin: `-9px 14px 0`,
              overflow: `hidden`,
              position: `relative`,
              zIndex: `1`,
            }}
          >
            <div className="uw-print">
              <div
                style={{
                  background: `#EEEBE3`,
                  color: `#15171A`,
                  padding: `30px 26px 22px`,
                  fontFamily: `var(--font-geist-mono), monospace`,
                  fontSize: `13px`,
                  lineHeight: `1.5`,
                }}
              >
                <div
                  style={{
                    display: `flex`,
                    justifyContent: `space-between`,
                    alignItems: `center`,
                    fontWeight: `600`,
                    letterSpacing: `0.14em`,
                    fontSize: `12px`,
                  }}
                >
                  <span>UNWIND</span>
                  <span>RECEIPT No. 0048</span>
                </div>
                <div
                  style={{
                    color: `#55595F`,
                    fontSize: `12px`,
                    marginTop: `4px`,
                  }}
                >
                  Example wallet / 12 Dec 2026 15:40 WAT
                </div>
                <div
                  style={{
                    borderTop: `1px dashed #9A9A94`,
                    margin: `16px 0 12px`,
                  }}
                ></div>
                <div
                  style={{
                    display: `grid`,
                    gridTemplateColumns: `1fr auto auto`,
                    gap: `7px 16px`,
                    fontSize: `12.5px`,
                  }}
                >
                  <span style={{ color: `#55595F` }}>ASSET</span>
                  <span style={{ color: `#55595F`, textAlign: `right` }}>
                    SHOWN
                  </span>
                  <span style={{ color: `#55595F`, textAlign: `right` }}>
                    YOU GET
                  </span>
                  <span>SOL</span>
                  <span style={{ textAlign: `right` }}>45,000</span>
                  <span style={{ textAlign: `right` }}>44,945</span>
                  <span>USDC</span>
                  <span style={{ textAlign: `right` }}>15,000</span>
                  <span style={{ textAlign: `right` }}>15,000</span>
                  <span>TOKEN A</span>
                  <span style={{ textAlign: `right` }}>120,000</span>
                  <span style={{ textAlign: `right`, fontWeight: `600` }}>
                    37,500
                  </span>
                  <span>TOKEN B</span>
                  <span style={{ textAlign: `right` }}>65,000</span>
                  <span style={{ textAlign: `right`, fontWeight: `600` }}>
                    19,240
                  </span>
                  <span>TOKEN C</span>
                  <span style={{ textAlign: `right` }}>8,000</span>
                  <span style={{ textAlign: `right`, color: `#55595F` }}>
                    NO ROUTE
                  </span>
                </div>
                <div
                  style={{
                    borderTop: `1px dashed #9A9A94`,
                    margin: `14px 0 12px`,
                  }}
                ></div>
                <div
                  style={{ display: `flex`, justifyContent: `space-between` }}
                >
                  <span>Wallet shows</span>
                  <span
                    style={{
                      textDecoration: `line-through`,
                      textDecorationColor: `#C2343F`,
                    }}
                  >
                    $253,000
                  </span>
                </div>
                <div
                  style={{
                    display: `flex`,
                    justifyContent: `space-between`,
                    marginTop: `4px`,
                  }}
                >
                  <span>Unquoted value</span>
                  <span>-$8,000</span>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px"}}>
                  <span>Liquidity gap</span>
                  <span>-$128,315</span>
                </div>
                <div
                  style={{
                    display: `flex`,
                    justifyContent: `space-between`,
                    alignItems: `baseline`,
                    marginTop: `12px`,
                    fontSize: `15px`,
                    fontWeight: `600`,
                  }}
                >
                  <span>QUOTED TOTAL</span>
                  <span style={{ fontSize: `26px`, letterSpacing: `-0.02em` }}>
                    $116,685
                  </span>
                </div>
                <div
                  style={{
                    color: `#55595F`,
                    fontSize: `12px`,
                    textAlign: `right`,
                  }}
                >
                  in USDC · example
                </div>
                <div
                  style={{ borderTop: `1px dashed #9A9A94`, margin: `14px 0` }}
                ></div>
                <div
                  style={{
                    display: `flex`,
                    justifyContent: `space-between`,
                    alignItems: `center`,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: `11px`,
                        letterSpacing: `0.14em`,
                        color: `#55595F`,
                      }}
                    >
                      UNWIND SCORE
                    </div>
                    <div
                      style={{
                        fontSize: `40px`,
                        fontWeight: `600`,
                        lineHeight: `1.1`,
                        letterSpacing: `-0.03em`,
                      }}
                    >
                      48
                      <span style={{ fontSize: `16px`, color: `#55595F` }}>
                        /100
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      textAlign: `right`,
                      fontSize: `12px`,
                      color: `#55595F`,
                      maxWidth: `150px`,
                    }}
                  >
                    96.8% covered
                    <br />1 holding unquoted, not zeroed
                  </div>
                </div>
                <div
                  style={{
                    display: `flex`,
                    gap: `2px`,
                    height: `34px`,
                    marginTop: `16px`,
                    alignItems: `stretch`,
                  }}
                  aria-hidden="true"
                >
                  <span style={{ flex: `3`, background: `#15171A` }}></span>
                  <span style={{ flex: `1` }}></span>
                  <span style={{ flex: `1`, background: `#15171A` }}></span>
                  <span style={{ flex: `2`, background: `#15171A` }}></span>
                  <span style={{ flex: `1` }}></span>
                  <span style={{ flex: `4`, background: `#15171A` }}></span>
                  <span style={{ flex: `1`, background: `#15171A` }}></span>
                  <span style={{ flex: `2` }}></span>
                  <span style={{ flex: `1`, background: `#15171A` }}></span>
                  <span style={{ flex: `3`, background: `#15171A` }}></span>
                  <span style={{ flex: `1` }}></span>
                  <span style={{ flex: `2`, background: `#15171A` }}></span>
                  <span style={{ flex: `1`, background: `#15171A` }}></span>
                  <span style={{ flex: `1` }}></span>
                  <span style={{ flex: `3`, background: `#15171A` }}></span>
                </div>
                <div
                  style={{
                    textAlign: `center`,
                    fontSize: `11px`,
                    color: `#55595F`,
                    marginTop: `8px`,
                    letterSpacing: `0.1em`,
                  }}
                >
                  KNOW WHAT YOU CAN TAKE OUT
                </div>
              </div>
              <div className="uw-zig"></div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="how"
        style={{ borderTop: `1px solid #1B2028`, background: `#0C0F13` }}
      >
        <div
          style={{
            maxWidth: `1240px`,
            margin: `0 auto`,
            padding: `clamp(56px, 8vw, 110px) clamp(16px, 4vw, 40px)`,
            display: `flex`,
            flexDirection: `column`,
            gap: `40px`,
          }}
        >
          <div
            style={{
              display: `flex`,
              flexDirection: `column`,
              gap: `14px`,
              maxWidth: `760px`,
            }}
          >
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `12px`,
                letterSpacing: `0.16em`,
                color: `#B5FF63`,
              }}
            >
              TRY IT / LIQUIDITY FINGERPRINT
            </div>
            <h2
              style={{
                margin: `0`,
                fontSize: `clamp(32px, 4.2vw, 54px)`,
                lineHeight: `1.04`,
                letterSpacing: `-0.035em`,
                fontWeight: `600`,
              }}
            >
              Selling $100 is easy. Selling all of it is a different trade.
            </h2>
            <p
              style={{
                margin: `0`,
                color: `#A9B1BC`,
                fontSize: `17px`,
                lineHeight: `1.55`,
              }}
            >
              Drag the slider. This is Token A from the example wallet: the more
              you sell, the less each dollar fetches.
            </p>
          </div>
          <div
            style={{
              display: `grid`,
              gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 380px), 1fr))`,
              gap: `24px`,
              alignItems: `stretch`,
            }}
          >
            <div
              style={{
                background: `#11151A`,
                border: `1px solid #1F252D`,
                borderRadius: `22px`,
                padding: `clamp(20px, 3vw, 32px)`,
                display: `flex`,
                flexDirection: `column`,
                gap: `24px`,
              }}
            >
              <div>
                <div style={{ fontSize: `14px`, color: `#929BA8` }}>
                  If you sell
                </div>
                <div
                  style={{
                    fontFamily: `var(--font-geist-mono), monospace`,
                    fontSize: `clamp(36px, 5vw, 56px)`,
                    fontWeight: `500`,
                    letterSpacing: `-0.04em`,
                    lineHeight: `1.1`,
                  }}
                >
                  {sizeTxt}
                </div>
              </div>
              <label
                style={{
                  display: `flex`,
                  flexDirection: `column`,
                  gap: `10px`,
                }}
              >
                <span style={{ fontSize: `13px`, color: `#929BA8` }}>
                  Sale size, $100 to the full $120,000 position
                </span>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="1"
                  value={v}
                  onChange={onV}
                  style={{
                    width: `100%`,
                    accentColor: `#B5FF63`,
                    height: `28px`,
                  }}
                />
              </label>
              <div style={{ display: `flex`, flexWrap: `wrap`, gap: `8px` }}>
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={p.pick}
                    style={{
                      minHeight: `40px`,
                      padding: `0 16px`,
                      borderRadius: `999px`,
                      border: `1px solid ${p.bd}`,
                      background: `${p.bg}`,
                      color: `${p.fg}`,
                      fontFamily: `var(--font-geist-mono), monospace`,
                      fontSize: `13px`,
                      cursor: `pointer`,
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div
                style={{
                  display: `grid`,
                  gridTemplateColumns: `repeat(3, minmax(0, 1fr))`,
                  gap: `1px`,
                  background: `#1F252D`,
                  borderRadius: `14px`,
                  overflow: `hidden`,
                }}
              >
                <div style={{ background: `#0C0F13`, padding: `16px` }}>
                  <div style={{ fontSize: `12px`, color: `#929BA8` }}>
                    You receive
                  </div>
                  <div
                    style={{
                      fontFamily: `var(--font-geist-mono), monospace`,
                      fontSize: `18px`,
                      marginTop: `6px`,
                      color: `#B5FF63`,
                    }}
                  >
                    {gotTxt}
                  </div>
                </div>
                <div style={{ background: `#0C0F13`, padding: `16px` }}>
                  <div style={{ fontSize: `12px`, color: `#929BA8` }}>
                    Value kept
                  </div>
                  <div
                    style={{
                      fontFamily: `var(--font-geist-mono), monospace`,
                      fontSize: `18px`,
                      marginTop: `6px`,
                      color: `${keptColor}`,
                    }}
                  >
                    {keptTxt}
                  </div>
                </div>
                <div style={{ background: `#0C0F13`, padding: `16px` }}>
                  <div style={{ fontSize: `12px`, color: `#929BA8` }}>
                    Price after
                  </div>
                  <div
                    style={{
                      fontFamily: `var(--font-geist-mono), monospace`,
                      fontSize: `18px`,
                      marginTop: `6px`,
                    }}
                  >
                    {moveTxt}
                  </div>
                </div>
              </div>
              <p
                style={{
                  margin: `0`,
                  fontSize: `15px`,
                  lineHeight: `1.5`,
                  color: `#C4CAD3`,
                }}
              >
                {sentence}
              </p>
            </div>
            <div
              style={{
                background: `#11151A`,
                border: `1px solid #1F252D`,
                borderRadius: `22px`,
                padding: `clamp(16px, 3vw, 28px)`,
                display: `flex`,
                flexDirection: `column`,
                gap: `14px`,
              }}
            >
              <div
                style={{
                  display: `flex`,
                  justifyContent: `space-between`,
                  flexWrap: `wrap`,
                  gap: `8px`,
                  fontSize: `13px`,
                  color: `#929BA8`,
                }}
              >
                <span>Value kept vs sale size</span>
                <span style={{ display: `flex`, gap: `16px` }}>
                  <span
                    style={{
                      display: `inline-flex`,
                      alignItems: `center`,
                      gap: `6px`,
                    }}
                  >
                    <span
                      style={{
                        width: `14px`,
                        height: `2px`,
                        background: `#5B636E`,
                      }}
                    ></span>
                    Price on screen
                  </span>
                  <span
                    style={{
                      display: `inline-flex`,
                      alignItems: `center`,
                      gap: `6px`,
                    }}
                  >
                    <span
                      style={{
                        width: `14px`,
                        height: `3px`,
                        background: `#B5FF63`,
                      }}
                    ></span>
                    What you get
                  </span>
                </span>
              </div>
              <svg
                viewBox="0 0 600 260"
                style={{ width: `100%`, height: `auto`, display: `block` }}
                role="img"
                aria-label="Curve showing value kept falling from 99.8 percent at 100 dollars to 31 percent at 120,000 dollars"
              >
                <line
                  x1="20"
                  y1="20"
                  x2="580"
                  y2="20"
                  stroke="#5B636E"
                  strokeWidth="1.5"
                  strokeDasharray="4 5"
                ></line>
                <line
                  x1="20"
                  y1="120"
                  x2="580"
                  y2="120"
                  stroke="#1F252D"
                  strokeWidth="1"
                ></line>
                <line
                  x1="20"
                  y1="220"
                  x2="580"
                  y2="220"
                  stroke="#262D36"
                  strokeWidth="1"
                ></line>
                <path d={areaD} fill="#B5FF63" fillOpacity="0.08"></path>
                <path
                  d={curveD}
                  fill="none"
                  stroke="#B5FF63"
                  strokeWidth="3"
                  strokeLinecap="round"
                ></path>
                <line
                  x1={mx}
                  y1="20"
                  x2={mx}
                  y2="220"
                  stroke="#B5FF63"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                ></line>
                <circle
                  cx={mx}
                  cy={my}
                  r="7"
                  fill="#090B0E"
                  stroke="#B5FF63"
                  strokeWidth="3"
                ></circle>
                <text
                  x="24"
                  y="14"
                  fill="#929BA8"
                  fontSize="12"
                  fontFamily="Geist Mono, monospace"
                >
                  100%
                </text>
                <text
                  x="24"
                  y="114"
                  fill="#929BA8"
                  fontSize="12"
                  fontFamily="Geist Mono, monospace"
                >
                  50%
                </text>
                <text
                  x="20"
                  y="246"
                  fill="#929BA8"
                  fontSize="12"
                  fontFamily="Geist Mono, monospace"
                >
                  $100
                </text>
                <text
                  x="190"
                  y="246"
                  fill="#929BA8"
                  fontSize="12"
                  fontFamily="Geist Mono, monospace"
                >
                  $1k
                </text>
                <text
                  x="370"
                  y="246"
                  fill="#929BA8"
                  fontSize="12"
                  fontFamily="Geist Mono, monospace"
                >
                  $10k
                </text>
                <text
                  x="540"
                  y="246"
                  fill="#929BA8"
                  fontSize="12"
                  fontFamily="Geist Mono, monospace"
                >
                  $100k
                </text>
              </svg>
              <div
                style={{
                  fontSize: `12px`,
                  color: `#929BA8`,
                  fontFamily: `var(--font-geist-mono), monospace`,
                }}
              >
                Example curve. For live wallets, Unwind estimates intermediate values between Jupiter quotes.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        style={{
          maxWidth: `1240px`,
          margin: `0 auto`,
          padding: `clamp(56px, 8vw, 110px) clamp(16px, 4vw, 40px)`,
          display: `flex`,
          flexDirection: `column`,
          gap: `36px`,
        }}
      >
        <div
          style={{
            display: `flex`,
            flexWrap: `wrap`,
            justifyContent: `space-between`,
            alignItems: `flex-end`,
            gap: `20px`,
          }}
        >
          <h2
            style={{
              margin: `0`,
              fontSize: `clamp(32px, 4.2vw, 54px)`,
              lineHeight: `1.04`,
              letterSpacing: `-0.035em`,
              fontWeight: `600`,
              maxWidth: `640px`,
            }}
          >
            Four questions. That's the whole app.
          </h2>
          <p
            style={{
              margin: `0`,
              color: `#A9B1BC`,
              fontSize: `16px`,
              lineHeight: `1.55`,
              maxWidth: `380px`,
            }}
          >
            No dashboards to learn. Each screen answers one thing in plain
            words, with the numbers underneath.
          </p>
        </div>
        <div style={{ borderTop: `1px solid #1F252D` }}>
          <a
            className="uw-row"
            href="/app?tab=worth"
            style={{
              display: `grid`,
              gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 240px), 1fr))`,
              gap: `12px 32px`,
              padding: `28px 12px`,
              borderBottom: `1px solid #1F252D`,
              textDecoration: `none`,
              alignItems: `center`,
            }}
          >
            <div
              style={{ display: `flex`, gap: `18px`, alignItems: `baseline` }}
            >
              <span
                style={{
                  fontFamily: `var(--font-geist-mono), monospace`,
                  color: `#B5FF63`,
                  fontSize: `14px`,
                }}
              >
                01
              </span>
              <span
                style={{
                  fontSize: `clamp(22px, 2.4vw, 30px)`,
                  fontWeight: `600`,
                  letterSpacing: `-0.02em`,
                }}
              >
                What is it really worth?
              </span>
            </div>
            <div
              style={{ color: `#A9B1BC`, fontSize: `15px`, lineHeight: `1.5` }}
            >
              Portfolio X-Ray compares the price on screen with live exit quotes
              for every holding.
            </div>
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `14px`,
                color: `#C4CAD3`,
              }}
            >
              $253,000 <span style={{ color: `#5B636E` }}>to</span>{" "}
              <span style={{ color: `#B5FF63` }}>$116,685</span>
            </div>
          </a>
          <a
            className="uw-row"
            href="/app?tab=why"
            style={{
              display: `grid`,
              gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 240px), 1fr))`,
              gap: `12px 32px`,
              padding: `28px 12px`,
              borderBottom: `1px solid #1F252D`,
              textDecoration: `none`,
              alignItems: `center`,
            }}
          >
            <div
              style={{ display: `flex`, gap: `18px`, alignItems: `baseline` }}
            >
              <span
                style={{
                  fontFamily: `var(--font-geist-mono), monospace`,
                  color: `#B5FF63`,
                  fontSize: `14px`,
                }}
              >
                02
              </span>
              <span
                style={{
                  fontSize: `clamp(22px, 2.4vw, 30px)`,
                  fontWeight: `600`,
                  letterSpacing: `-0.02em`,
                }}
              >
                Why is it less?
              </span>
            </div>
            <div
              style={{ color: `#A9B1BC`, fontSize: `15px`, lineHeight: `1.5` }}
            >
              The Liquidity Fingerprint shows how each token's price bends as
              your sale gets bigger.
            </div>
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `14px`,
                color: `#C4CAD3`,
              }}
            >
              TOKEN A keeps <span style={{ color: `#FF626D` }}>31.3%</span>
            </div>
          </a>
          <a
            className="uw-row"
            href="/app?tab=whatif"
            style={{
              display: `grid`,
              gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 240px), 1fr))`,
              gap: `12px 32px`,
              padding: `28px 12px`,
              borderBottom: `1px solid #1F252D`,
              textDecoration: `none`,
              alignItems: `center`,
            }}
          >
            <div
              style={{ display: `flex`, gap: `18px`, alignItems: `baseline` }}
            >
              <span
                style={{
                  fontFamily: `var(--font-geist-mono), monospace`,
                  color: `#B5FF63`,
                  fontSize: `14px`,
                }}
              >
                03
              </span>
              <span
                style={{
                  fontSize: `clamp(22px, 2.4vw, 30px)`,
                  fontWeight: `600`,
                  letterSpacing: `-0.02em`,
                }}
              >
                What if the market breaks?
              </span>
            </div>
            <div
              style={{ color: `#A9B1BC`, fontSize: `15px`, lineHeight: `1.5` }}
            >
              Stress Lab drains pools, drops prices and puts a whale ahead of
              you in the queue.
            </div>
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `14px`,
                color: `#C4CAD3`,
              }}
            >
              Liquidity -60% <span style={{ color: `#FFB547` }}>stressed</span>
            </div>
          </a>
          <a
            className="uw-row"
            href="/app?tab=cash"
            style={{
              display: `grid`,
              gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 240px), 1fr))`,
              gap: `12px 32px`,
              padding: `28px 12px`,
              borderBottom: `1px solid #1F252D`,
              textDecoration: `none`,
              alignItems: `center`,
            }}
          >
            <div
              style={{ display: `flex`, gap: `18px`, alignItems: `baseline` }}
            >
              <span
                style={{
                  fontFamily: `var(--font-geist-mono), monospace`,
                  color: `#B5FF63`,
                  fontSize: `14px`,
                }}
              >
                04
              </span>
              <span
                style={{
                  fontSize: `clamp(22px, 2.4vw, 30px)`,
                  fontWeight: `600`,
                  letterSpacing: `-0.02em`,
                }}
              >
                I need cash. What do I sell?
              </span>
            </div>
            <div
              style={{ color: `#A9B1BC`, fontSize: `15px`, lineHeight: `1.5` }}
            >
              Cash Target builds the cheapest plan to raise an exact amount of
              USDC, around what you want to keep.
            </div>
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `14px`,
                color: `#C4CAD3`,
              }}
            >
              Raise $25,000
            </div>
          </a>
        </div>
      </section>

      <section
        id="method"
        style={{ borderTop: `1px solid #1B2028`, background: `#0C0F13` }}
      >
        <div
          style={{
            maxWidth: `1240px`,
            margin: `0 auto`,
            padding: `clamp(56px, 8vw, 110px) clamp(16px, 4vw, 40px)`,
            display: `flex`,
            flexDirection: `column`,
            gap: `40px`,
          }}
        >
          <div
            style={{
              display: `flex`,
              flexDirection: `column`,
              gap: `14px`,
              maxWidth: `760px`,
            }}
          >
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `12px`,
                letterSpacing: `0.16em`,
                color: `#B5FF63`,
              }}
            >
              METHOD
            </div>
            <h2
              style={{
                margin: `0`,
                fontSize: `clamp(32px, 4.2vw, 54px)`,
                lineHeight: `1.04`,
                letterSpacing: `-0.035em`,
                fontWeight: `600`,
              }}
            >
              How the number is made. All of it, in public.
            </h2>
            <a
              href="/method"
              style={{
                color: `#B5FF63`,
                fontSize: `16px`,
                textUnderlineOffset: `4px`,
              }}
            >
              Read the full methodology
            </a>
          </div>
          <div
            style={{
              display: `grid`,
              gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 260px), 1fr))`,
              gap: `1px`,
              background: `#1F252D`,
              border: `1px solid #1F252D`,
              borderRadius: `22px`,
              overflow: `hidden`,
            }}
          >
            <div
              style={{
                background: `#0C0F13`,
                padding: `28px`,
                display: `flex`,
                flexDirection: `column`,
                gap: `14px`,
              }}
            >
              <div style={{ fontSize: `13px`, color: `#929BA8` }}>
                Market value
              </div>
              <div
                style={{
                  fontFamily: `var(--font-geist-mono), monospace`,
                  fontSize: `22px`,
                }}
              >
                V = &#931; Q &#215; P
              </div>
              <div
                style={{
                  fontSize: `14px`,
                  color: `#A9B1BC`,
                  lineHeight: `1.5`,
                }}
              >
                Quantity times the reference price from CoinGecko. What most
                wallets show.
              </div>
            </div>
            <div
              style={{
                background: `#0C0F13`,
                padding: `28px`,
                display: `flex`,
                flexDirection: `column`,
                gap: `14px`,
              }}
            >
              <div style={{ fontSize: `13px`, color: `#929BA8` }}>
                Quoted value
              </div>
              <div
                style={{
                  fontFamily: `var(--font-geist-mono), monospace`,
                  fontSize: `22px`,
                  color: `#B5FF63`,
                }}
              >
                V&#8242; = &#931; R(Q)
              </div>
              <div
                style={{
                  fontSize: `14px`,
                  color: `#A9B1BC`,
                  lineHeight: `1.5`,
                }}
              >
                What a live Jupiter route pays for your full quantity into USDC,
                after fees.
              </div>
            </div>
            <div
              style={{
                background: `#0C0F13`,
                padding: `28px`,
                display: `flex`,
                flexDirection: `column`,
                gap: `14px`,
              }}
            >
              <div style={{ fontSize: `13px`, color: `#929BA8` }}>
                Liquidity gap
              </div>
              <div
                style={{
                  fontFamily: `var(--font-geist-mono), monospace`,
                  fontSize: `22px`,
                }}
              >
                V &#8722; V&#8242;
              </div>
              <div
                style={{
                  fontSize: `14px`,
                  color: `#A9B1BC`,
                  lineHeight: `1.5`,
                }}
              >
                Counted only over holdings that could be valued. Unquoted ones
                are listed apart.
              </div>
            </div>
            <div
              style={{
                background: `#0C0F13`,
                padding: `28px`,
                display: `flex`,
                flexDirection: `column`,
                gap: `14px`,
              }}
            >
              <div style={{ fontSize: `13px`, color: `#929BA8` }}>
                Unwind Score
              </div>
              <div
                style={{
                  fontFamily: `var(--font-geist-mono), monospace`,
                  fontSize: `22px`,
                }}
              >
                100 &#215; V&#8242; / V
              </div>
              <div
                style={{
                  fontSize: `14px`,
                  color: `#A9B1BC`,
                  lineHeight: `1.5`,
                }}
              >
                Capped at 100, always shown next to coverage and quote age.
              </div>
            </div>
          </div>
          <div
            style={{
              display: `grid`,
              gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 380px), 1fr))`,
              gap: `40px`,
              alignItems: `start`,
            }}
          >
            <div
              style={{ display: `flex`, flexDirection: `column`, gap: `16px` }}
            >
              <h3
                style={{
                  margin: `0`,
                  fontSize: `24px`,
                  letterSpacing: `-0.02em`,
                  fontWeight: `600`,
                }}
              >
                A failed request is never a worthless token.
              </h3>
              <p
                style={{
                  margin: `0`,
                  color: `#A9B1BC`,
                  fontSize: `15px`,
                  lineHeight: `1.55`,
                }}
              >
                Every holding gets one honest status, so a provider outage can't
                quietly shrink your portfolio.
              </p>
              <div
                style={{
                  display: `flex`,
                  flexWrap: `wrap`,
                  gap: `8px`,
                  marginTop: `4px`,
                  fontFamily: `var(--font-geist-mono), monospace`,
                  fontSize: `12.5px`,
                }}
              >
                <span
                  style={{
                    display: `inline-flex`,
                    alignItems: `center`,
                    gap: `7px`,
                    padding: `8px 12px`,
                    border: `1px solid #262D36`,
                    borderRadius: `999px`,
                  }}
                >
                  <span
                    style={{
                      width: `7px`,
                      height: `7px`,
                      borderRadius: `50%`,
                      background: `#B5FF63`,
                    }}
                  ></span>
                  Quoted
                </span>
                <span
                  style={{
                    display: `inline-flex`,
                    alignItems: `center`,
                    gap: `7px`,
                    padding: `8px 12px`,
                    border: `1px solid #262D36`,
                    borderRadius: `999px`,
                  }}
                >
                  <span
                    style={{
                      width: `7px`,
                      height: `7px`,
                      borderRadius: `50%`,
                      background: `#FF626D`,
                    }}
                  ></span>
                  No available route
                </span>
                <span
                  style={{
                    display: `inline-flex`,
                    alignItems: `center`,
                    gap: `7px`,
                    padding: `8px 12px`,
                    border: `1px solid #262D36`,
                    borderRadius: `999px`,
                  }}
                >
                  <span
                    style={{
                      width: `7px`,
                      height: `7px`,
                      borderRadius: `50%`,
                      background: `#FF626D`,
                    }}
                  ></span>
                  Restricted or frozen
                </span>
                <span
                  style={{
                    display: `inline-flex`,
                    alignItems: `center`,
                    gap: `7px`,
                    padding: `8px 12px`,
                    border: `1px solid #262D36`,
                    borderRadius: `999px`,
                  }}
                >
                  <span
                    style={{
                      width: `7px`,
                      height: `7px`,
                      borderRadius: `50%`,
                      background: `#FFB547`,
                    }}
                  ></span>
                  Insufficient data
                </span>
                <span
                  style={{
                    display: `inline-flex`,
                    alignItems: `center`,
                    gap: `7px`,
                    padding: `8px 12px`,
                    border: `1px solid #262D36`,
                    borderRadius: `999px`,
                  }}
                >
                  <span
                    style={{
                      width: `7px`,
                      height: `7px`,
                      borderRadius: `50%`,
                      background: `#FFB547`,
                    }}
                  ></span>
                  Stale reference price
                </span>
                <span
                  style={{
                    display: `inline-flex`,
                    alignItems: `center`,
                    gap: `7px`,
                    padding: `8px 12px`,
                    border: `1px solid #262D36`,
                    borderRadius: `999px`,
                  }}
                >
                  <span
                    style={{
                      width: `7px`,
                      height: `7px`,
                      borderRadius: `50%`,
                      background: `#929BA8`,
                    }}
                  ></span>
                  Unsupported asset
                </span>
                <span
                  style={{
                    display: `inline-flex`,
                    alignItems: `center`,
                    gap: `7px`,
                    padding: `8px 12px`,
                    border: `1px solid #262D36`,
                    borderRadius: `999px`,
                  }}
                >
                  <span
                    style={{
                      width: `7px`,
                      height: `7px`,
                      borderRadius: `50%`,
                      background: `#958CFF`,
                    }}
                  ></span>
                  Temporary provider failure
                </span>
              </div>
            </div>
            <div
              style={{ display: `flex`, flexDirection: `column`, gap: `14px` }}
            >
              <h3
                style={{
                  margin: `0`,
                  fontSize: `24px`,
                  letterSpacing: `-0.02em`,
                  fontWeight: `600`,
                }}
              >
                Reading the score
              </h3>
              <div
                style={{
                  display: `flex`,
                  height: `14px`,
                  borderRadius: `999px`,
                  overflow: `hidden`,
                  gap: `3px`,
                }}
                aria-hidden="true"
              >
                <span style={{ flex: `25`, background: `#FF626D` }}></span>
                <span style={{ flex: `25`, background: `#E8835C` }}></span>
                <span style={{ flex: `20`, background: `#FFB547` }}></span>
                <span style={{ flex: `15`, background: `#D7E36A` }}></span>
                <span
                  style={{ flex: `10`, background: `#B5FF63`, opacity: `0.75` }}
                ></span>
                <span style={{ flex: `6`, background: `#B5FF63` }}></span>
              </div>
              <div
                style={{
                  display: `grid`,
                  gridTemplateColumns: `auto 1fr`,
                  gap: `8px 18px`,
                  fontSize: `14px`,
                }}
              >
                <span
                  style={{
                    fontFamily: `var(--font-geist-mono), monospace`,
                    color: `#B5FF63`,
                  }}
                >
                  95-100
                </span>
                <span style={{ color: `#C4CAD3` }}>
                  Highly liquid right now
                </span>
                <span
                  style={{
                    fontFamily: `var(--font-geist-mono), monospace`,
                    color: `#D7E36A`,
                  }}
                >
                  85-94
                </span>
                <span style={{ color: `#C4CAD3` }}>
                  Moderate execution costs
                </span>
                <span
                  style={{
                    fontFamily: `var(--font-geist-mono), monospace`,
                    color: `#FFB547`,
                  }}
                >
                  70-84
                </span>
                <span style={{ color: `#C4CAD3` }}>
                  Meaningful liquidity limits
                </span>
                <span
                  style={{
                    fontFamily: `var(--font-geist-mono), monospace`,
                    color: `#E8835C`,
                  }}
                >
                  50-69
                </span>
                <span style={{ color: `#C4CAD3` }}>
                  Significant liquidation risk
                </span>
                <span
                  style={{
                    fontFamily: `var(--font-geist-mono), monospace`,
                    color: `#FF626D`,
                  }}
                >
                  0-49
                </span>
                <span style={{ color: `#C4CAD3` }}>
                  Severe to extreme limits
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Data providers"
        style={{
          borderTop: `1px solid #1B2028`,
          borderBottom: `1px solid #1B2028`,
        }}
      >
        <div
          style={{
            maxWidth: `1240px`,
            margin: `0 auto`,
            padding: `28px clamp(16px, 4vw, 40px)`,
            display: `flex`,
            flexWrap: `wrap`,
            alignItems: `center`,
            gap: `16px 48px`,
          }}
        >
          <span
            style={{
              fontFamily: `var(--font-geist-mono), monospace`,
              fontSize: `12px`,
              letterSpacing: `0.16em`,
              color: `#929BA8`,
            }}
          >
            BUILT ON
          </span>
          <span
            style={{ display: `flex`, flexDirection: `column`, gap: `2px` }}
          >
            <span style={{ fontSize: `18px`, fontWeight: `600` }}>
              CoinGecko
            </span>
            <span style={{ fontSize: `12px`, color: `#929BA8` }}>
              Prices, pools, volume
            </span>
          </span>
          <span
            style={{ display: `flex`, flexDirection: `column`, gap: `2px` }}
          >
            <span style={{ fontSize: `18px`, fontWeight: `600` }}>Jupiter</span>
            <span style={{ fontSize: `12px`, color: `#929BA8` }}>
              Exit quotes and routes
            </span>
          </span>
          <span
            style={{ display: `flex`, flexDirection: `column`, gap: `2px` }}
          >
            <span style={{ fontSize: `18px`, fontWeight: `600` }}>Solana</span>
            <span style={{ fontSize: `12px`, color: `#929BA8` }}>
              Balances via Helius RPC
            </span>
          </span>
          <span
            style={{ display: `flex`, flexDirection: `column`, gap: `2px` }}
          >
            <span style={{ fontSize: `18px`, fontWeight: `600` }}>
              Raydium, Orca, Meteora
            </span>
            <span style={{ fontSize: `12px`, color: `#929BA8` }}>
              Pool maths for stress tests
            </span>
          </span>
        </div>
      </section>

      <section
        style={{
          maxWidth: `1240px`,
          margin: `0 auto`,
          padding: `clamp(56px, 8vw, 110px) clamp(16px, 4vw, 40px)`,
          display: `grid`,
          gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 380px), 1fr))`,
          gap: `40px`,
        }}
      >
        <h2
          style={{
            margin: `0`,
            fontSize: `clamp(32px, 4.2vw, 54px)`,
            lineHeight: `1.04`,
            letterSpacing: `-0.035em`,
            fontWeight: `600`,
          }}
        >
          Everyone who holds tokens asks the same thing, in their own words.
        </h2>
        <div style={{ borderTop: `1px solid #1F252D`, fontSize: `16px` }}>
          <div
            style={{
              display: `grid`,
              gridTemplateColumns: `minmax(110px, 0.4fr) 1fr`,
              gap: `16px`,
              padding: `16px 0`,
              borderBottom: `1px solid #1F252D`,
            }}
          >
            <span
              style={{
                color: `#929BA8`,
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `13px`,
              }}
            >
              Investor
            </span>
            <span>How much money do I actually have?</span>
          </div>
          <div
            style={{
              display: `grid`,
              gridTemplateColumns: `minmax(110px, 0.4fr) 1fr`,
              gap: `16px`,
              padding: `16px 0`,
              borderBottom: `1px solid #1F252D`,
            }}
          >
            <span
              style={{
                color: `#929BA8`,
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `13px`,
              }}
            >
              Trader
            </span>
            <span>Can I sell this without wrecking the price?</span>
          </div>
          <div
            style={{
              display: `grid`,
              gridTemplateColumns: `minmax(110px, 0.4fr) 1fr`,
              gap: `16px`,
              padding: `16px 0`,
              borderBottom: `1px solid #1F252D`,
            }}
          >
            <span
              style={{
                color: `#929BA8`,
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `13px`,
              }}
            >
              Whale
            </span>
            <span>How long would a safe exit take?</span>
          </div>
          <div
            style={{
              display: `grid`,
              gridTemplateColumns: `minmax(110px, 0.4fr) 1fr`,
              gap: `16px`,
              padding: `16px 0`,
              borderBottom: `1px solid #1F252D`,
            }}
          >
            <span
              style={{
                color: `#929BA8`,
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `13px`,
              }}
            >
              DAO
            </span>
            <span>Can we really cover twelve months of payroll?</span>
          </div>
          <div
            style={{
              display: `grid`,
              gridTemplateColumns: `minmax(110px, 0.4fr) 1fr`,
              gap: `16px`,
              padding: `16px 0`,
              borderBottom: `1px solid #1F252D`,
            }}
          >
            <span
              style={{
                color: `#929BA8`,
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `13px`,
              }}
            >
              Lender
            </span>
            <span>What is this collateral realistically worth?</span>
          </div>
          <div
            style={{
              display: `grid`,
              gridTemplateColumns: `minmax(110px, 0.4fr) 1fr`,
              gap: `16px`,
              padding: `16px 0`,
              borderBottom: `1px solid #1F252D`,
            }}
          >
            <span
              style={{
                color: `#929BA8`,
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `13px`,
              }}
            >
              Wallet app
            </span>
            <span>Are we showing users a misleading balance?</span>
          </div>
        </div>
      </section>

      <section
        id="pricing"
        style={{ borderTop: `1px solid #1B2028`, background: `#0C0F13` }}
      >
        <div
          style={{
            maxWidth: `1240px`,
            margin: `0 auto`,
            padding: `clamp(56px, 8vw, 110px) clamp(16px, 4vw, 40px)`,
            display: `flex`,
            flexDirection: `column`,
            gap: `32px`,
          }}
        >
          <div
            style={{
              display: `flex`,
              flexWrap: `wrap`,
              justifyContent: `space-between`,
              alignItems: `flex-end`,
              gap: `20px`,
            }}
          >
            <h2
              style={{
                margin: `0`,
                fontSize: `clamp(32px, 4.2vw, 54px)`,
                lineHeight: `1.04`,
                letterSpacing: `-0.035em`,
                fontWeight: `600`,
              }}
            >
              Free to check.
            </h2>
            <p
              style={{
                margin: `0`,
                color: `#A9B1BC`,
                fontSize: `16px`,
                maxWidth: `380px`,
                lineHeight: `1.55`,
              }}
            >
              Proposed plans. Paid monitoring and signed receipts are not
              available in this preview.
            </p>
          </div>
          <div
            style={{
              overflowX: `auto`,
              border: `1px solid #1F252D`,
              borderRadius: `22px`,
            }}
          >
            <table
              className="uw-t"
              style={{
                width: `100%`,
                minWidth: `620px`,
                fontSize: `15px`,
                textAlign: `left`,
              }}
            >
              <thead>
                <tr>
                  <th
                    scope="col"
                    style={{
                      width: `34%`,
                      padding: `22px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontWeight: `500`,
                      color: `#929BA8`,
                      fontSize: `13px`,
                    }}
                  >
                    <br />
                  </th>
                  <th
                    scope="col"
                    style={{
                      width: `22%`,
                      padding: `22px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      verticalAlign: `bottom`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: `14px`,
                        color: `#929BA8`,
                        fontWeight: `500`,
                      }}
                    >
                      Free
                    </div>
                    <div
                      style={{
                        fontFamily: `var(--font-geist-mono), monospace`,
                        fontSize: `30px`,
                        fontWeight: `500`,
                        marginTop: `4px`,
                      }}
                    >
                      $0
                    </div>
                  </th>
                  <th
                    scope="col"
                    style={{
                      width: `22%`,
                      padding: `22px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      background: `#141A10`,
                      verticalAlign: `bottom`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: `14px`,
                        color: `#B5FF63`,
                        fontWeight: `500`,
                      }}
                    >
                      Pro
                    </div>
                    <div
                      style={{
                        fontFamily: `var(--font-geist-mono), monospace`,
                        fontSize: `30px`,
                        fontWeight: `500`,
                        marginTop: `4px`,
                      }}
                    >
                      $19
                      <span style={{ fontSize: `14px`, color: `#929BA8` }}>
                        /mo
                      </span>
                    </div>
                  </th>
                  <th
                    scope="col"
                    style={{
                      width: `22%`,
                      padding: `22px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      verticalAlign: `bottom`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: `14px`,
                        color: `#929BA8`,
                        fontWeight: `500`,
                      }}
                    >
                      Professional
                    </div>
                    <div
                      style={{
                        fontFamily: `var(--font-geist-mono), monospace`,
                        fontSize: `30px`,
                        fontWeight: `500`,
                        marginTop: `4px`,
                      }}
                    >
                      $79
                      <span style={{ fontSize: `14px`, color: `#929BA8` }}>
                        /mo
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th
                    scope="row"
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontWeight: `400`,
                      color: `#C4CAD3`,
                    }}
                  >
                    Wallets monitored
                  </th>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontFamily: `var(--font-geist-mono), monospace`,
                    }}
                  >
                    1
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      background: `#141A10`,
                      fontFamily: `var(--font-geist-mono), monospace`,
                    }}
                  >
                    10
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontFamily: `var(--font-geist-mono), monospace`,
                    }}
                  >
                    100
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontWeight: `400`,
                      color: `#C4CAD3`,
                    }}
                  >
                    Liquidity curves
                  </th>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                    }}
                  >
                    Basic
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      background: `#141A10`,
                    }}
                  >
                    Full
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                    }}
                  >
                    Full
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontWeight: `400`,
                      color: `#C4CAD3`,
                    }}
                  >
                    Stress simulations
                  </th>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                    }}
                  >
                    Basic
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      background: `#141A10`,
                    }}
                  >
                    Unlimited
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                    }}
                  >
                    Unlimited
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontWeight: `400`,
                      color: `#C4CAD3`,
                    }}
                  >
                    Liquidity history
                  </th>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontFamily: `var(--font-geist-mono), monospace`,
                    }}
                  >
                    7 days
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      background: `#141A10`,
                      fontFamily: `var(--font-geist-mono), monospace`,
                    }}
                  >
                    90 days
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontFamily: `var(--font-geist-mono), monospace`,
                    }}
                  >
                    1 year
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontWeight: `400`,
                      color: `#C4CAD3`,
                    }}
                  >
                    Telegram exit alerts
                  </th>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      color: `#5B636E`,
                    }}
                  >
                    -
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      background: `#141A10`,
                    }}
                  >
                    Yes
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                    }}
                  >
                    Yes
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontWeight: `400`,
                      color: `#C4CAD3`,
                    }}
                  >
                    Signed receipts
                  </th>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      color: `#5B636E`,
                    }}
                  >
                    -
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      background: `#141A10`,
                    }}
                  >
                    3 a month
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                    }}
                  >
                    25 a month
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      fontWeight: `400`,
                      color: `#C4CAD3`,
                    }}
                  >
                    Webhooks and team access
                  </th>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      color: `#5B636E`,
                    }}
                  >
                    -
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                      background: `#141A10`,
                      color: `#5B636E`,
                    }}
                  >
                    -
                  </td>
                  <td
                    style={{
                      padding: `16px 24px`,
                      borderBottom: `1px solid #1F252D`,
                    }}
                  >
                    Yes
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section
        style={{
          maxWidth: `1240px`,
          margin: `0 auto`,
          padding: `clamp(72px, 10vw, 140px) clamp(16px, 4vw, 40px)`,
          display: `flex`,
          flexDirection: `column`,
          alignItems: `center`,
          textAlign: `center`,
          gap: `28px`,
        }}
      >
        <svg
          width="56"
          height="56"
          viewBox="0 0 28 28"
          fill="none"
          stroke="#B5FF63"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 4v10a10 10 0 0 0 20 0V4"></path>
          <path d="M8.5 4v10a5.5 5.5 0 0 0 11 0V9"></path>
          <path d="M13 4v10a1 1 0 0 0 2 0v-1"></path>
        </svg>
        <h2
          style={{
            margin: `0`,
            fontSize: `clamp(40px, 7vw, 96px)`,
            lineHeight: `0.98`,
            letterSpacing: `-0.045em`,
            fontWeight: `600`,
          }}
        >
          Know what you can take out.
        </h2>
        <a
          className="uw-btn"
          href="/app"
          style={{
            height: `56px`,
            boxSizing: `border-box`,
            display: `inline-flex`,
            alignItems: `center`,
            gap: `10px`,
            padding: `0 28px`,
            borderRadius: `999px`,
            background: `#B5FF63`,
            color: `#090B0E`,
            fontWeight: `600`,
            textDecoration: `none`,
            fontSize: `17px`,
          }}
        >
          Check a wallet now
        </a>
      </section>

      <footer style={{ borderTop: `1px solid #1B2028` }}>
        <div
          style={{
            maxWidth: `1240px`,
            margin: `0 auto`,
            padding: `28px clamp(16px, 4vw, 40px) 40px`,
            display: `flex`,
            flexWrap: `wrap`,
            justifyContent: `space-between`,
            gap: `14px`,
            fontSize: `13px`,
            color: `#929BA8`,
          }}
        >
          <span>
            Market data provided by{" "}
            <a href="https://www.coingecko.com" style={{ color: `#F5F7FA` }}>
              CoinGecko
            </a>
            . Routes from Jupiter. Balances via Solana RPC.{" "}
            <a href="/method" style={{ color: `#F5F7FA` }}>
              Methodology
            </a>
          </span>
          <span>
            Figures on this page are an illustrative example, not a live wallet.
          </span>
        </div>
      </footer>
    </div>
  );
}
