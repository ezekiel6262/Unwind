"use client";
import QuoteTicket from "./QuoteTicket";
import { valid } from "../lib/address";
export default function Home() {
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
          <a
            href="/markets"
            style={{ textDecoration: "none", color: "#B5FF63" }}
          >
            Unwind Index
          </a>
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
        <div style={{ display: `flex`, flexDirection: `column`, gap: `22px` }}>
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
            Solana Liquidity Intelligence
          </div>
          <h1
            style={{
              margin: `0`,
              fontSize: `clamp(40px, 5.1vw, 68px)`,
              textWrap: "balance",
              lineHeight: `0.98`,
              letterSpacing: `-0.04em`,
              fontWeight: `600`,
            }}
          >
            How much of your crypto can you{" "}
            <span style={{ color: `#B5FF63` }}>actually cash out?</span>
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
            Your portfolio value isn’t always your exit value. Unwind analyses
            your Solana wallet to show how much USDC you could receive if you
            sold today, which tokens are difficult to sell, and how selling
            different amounts affects what you get back.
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
                placeholder="Solana wallet or token address"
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
              Analyse my wallet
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
              Connect a wallet →
            </a>
            <a
              href="/markets"
              style={{ color: "#B5FF63", textUnderlineOffset: "4px" }}
            >
              Explore live liquidity ↗
            </a>
            <span style={{ flexBasis: "100%" }}>
              Read-only · No signature required · No funds moved
            </span>
          </div>
        </div>

        <QuoteTicket />
      </section>

      <section
        id="how"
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
              Analyse my wallet →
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
              Explore sale sizes →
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
              Run a stress test →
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
              Set a cash target →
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
              Balances via Solana RPC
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
          Analyse my wallet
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
        </div>
      </footer>
    </div>
  );
}
