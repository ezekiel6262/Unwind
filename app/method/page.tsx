export default function Method() {
  return (
    <div
      style={{
        background: `#090B0E`,
        color: `#F5F7FA`,
        fontFamily: `var(--font-geist-sans), Inter, system-ui, sans-serif`,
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
          href="/"
          style={{
            display: `flex`,
            alignItems: `center`,
            gap: `10px`,
            textDecoration: `none`,
            minHeight: `44px`,
          }}
        >
          <svg
            width="26"
            height="26"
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
              fontSize: `14px`,
              letterSpacing: `0.18em`,
            }}
          >
            UNWIND
          </span>
        </a>
        <a
          href="/app"
          style={{
            textDecoration: `none`,
            background: `#B5FF63`,
            color: `#090B0E`,
            fontWeight: `600`,
            padding: `0 18px`,
            minHeight: `44px`,
            display: `inline-flex`,
            alignItems: `center`,
            borderRadius: `999px`,
            fontSize: `14px`,
          }}
        >
          Open app
        </a>
      </header>
      <div
        style={{
          maxWidth: `1240px`,
          margin: `0 auto`,
          padding: `clamp(24px, 5vw, 64px) clamp(16px, 4vw, 40px) 80px`,
          display: `flex`,
          flexWrap: `wrap`,
          gap: `40px 64px`,
          alignItems: `flex-start`,
        }}
      >
        <nav
          aria-label="On this page"
          style={{
            flex: `1 1 220px`,
            display: `flex`,
            flexDirection: `column`,
            gap: `4px`,
            fontSize: `14px`,
            maxWidth: `280px`,
          }}
        >
          <div
            style={{
              fontFamily: `var(--font-geist-mono), monospace`,
              fontSize: `12px`,
              letterSpacing: `0.16em`,
              color: `#B5FF63`,
              marginBottom: `10px`,
            }}
          >
            METHODOLOGY
          </div>
          <a
            href="#market"
            style={{
              textDecoration: `none`,
              color: `#C4CAD3`,
              padding: `8px 0`,
            }}
          >
            1. Market value
          </a>
          <a
            href="#quotes"
            style={{
              textDecoration: `none`,
              color: `#C4CAD3`,
              padding: `8px 0`,
            }}
          >
            2. How quotes are obtained
          </a>
          <a
            href="#fees"
            style={{
              textDecoration: `none`,
              color: `#C4CAD3`,
              padding: `8px 0`,
            }}
          >
            3. Which fees are included
          </a>
          <a
            href="#unsupported"
            style={{
              textDecoration: `none`,
              color: `#C4CAD3`,
              padding: `8px 0`,
            }}
          >
            4. Unquoted and unsupported assets
          </a>
          <a
            href="#stress"
            style={{
              textDecoration: `none`,
              color: `#C4CAD3`,
              padding: `8px 0`,
            }}
          >
            5. How stress scenarios work
          </a>
          <a
            href="#score"
            style={{
              textDecoration: `none`,
              color: `#C4CAD3`,
              padding: `8px 0`,
            }}
          >
            6. What the score means
          </a>
          <a
            href="#limits"
            style={{
              textDecoration: `none`,
              color: `#C4CAD3`,
              padding: `8px 0`,
            }}
          >
            7. What we can't guarantee
          </a>
          <a
            href="#sources"
            style={{
              textDecoration: `none`,
              color: `#C4CAD3`,
              padding: `8px 0`,
            }}
          >
            8. Where every number comes from
          </a>
        </nav>
        <article
          style={{
            flex: `999 1 560px`,
            minWidth: `0`,
            display: `flex`,
            flexDirection: `column`,
            gap: `56px`,
            maxWidth: `820px`,
            fontSize: `16px`,
            lineHeight: `1.65`,
            color: `#C4CAD3`,
          }}
        >
          <div
            style={{ display: `flex`, flexDirection: `column`, gap: `16px` }}
          >
            <h1
              style={{
                margin: `0`,
                fontSize: `clamp(36px, 5vw, 60px)`,
                lineHeight: `1.02`,
                letterSpacing: `-0.04em`,
                fontWeight: `600`,
                color: `#F5F7FA`,
              }}
            >
              How every Unwind number is made
            </h1>
            <p style={{ margin: `0`, fontSize: `18px`, color: `#A9B1BC` }}>
              Unwind keeps two valuations apart: what your holdings are priced
              at, and what selling them would actually pay. This page explains
              both, and where they can be wrong.
            </p>
          </div>

          <section
            id="market"
            style={{ display: `flex`, flexDirection: `column`, gap: `12px` }}
          >
            <h2
              style={{
                margin: `0`,
                fontSize: `26px`,
                letterSpacing: `-0.02em`,
                fontWeight: `600`,
                color: `#F5F7FA`,
              }}
            >
              1. Market value
            </h2>
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `20px`,
                color: `#F5F7FA`,
                padding: `18px 20px`,
                borderRadius: `14px`,
                background: `#11151A`,
                border: `1px solid #1F252D`,
              }}
            >
              V = &#931; Q &#215; P
            </div>
            <p style={{ margin: `0` }}>
              Q is the raw token balance read from Solana, stored as an integer
              and divided by the token's decimals. P is the reference price from
              CoinGecko for that exact mint address. Tokens are matched by mint,
              never by ticker, and wrapped and native SOL are counted once.
            </p>
          </section>

          <section
            id="quotes"
            style={{ display: `flex`, flexDirection: `column`, gap: `12px` }}
          >
            <h2
              style={{
                margin: `0`,
                fontSize: `26px`,
                letterSpacing: `-0.02em`,
                fontWeight: `600`,
                color: `#F5F7FA`,
              }}
            >
              2. How quotes are obtained
            </h2>
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `20px`,
                color: `#B5FF63`,
                padding: `18px 20px`,
                borderRadius: `14px`,
                background: `#11151A`,
                border: `1px solid #1F252D`,
              }}
            >
              V&#8242; = &#931; R(Q)
            </div>
            <p style={{ margin: `0` }}>
              For each holding, Unwind asks Jupiter for an exact-input sell
              quote of your full quantity into canonical Solana USDC. R(Q) is
              the USDC that route says you'd receive. USDC you already hold
              counts at face value.
            </p>
            <p style={{ margin: `0` }}>
              Quotes are requested one holding at a time, so the total assumes
              each sale happens on its own. Where routes overlap, selling
              everything back to back could pay a little less. The app labels
              this "independent quotes" until sequential execution is simulated.
              Quotes expire after 30 seconds and every screen shows their age.
            </p>
          </section>

          <section
            id="fees"
            style={{ display: `flex`, flexDirection: `column`, gap: `12px` }}
          >
            <h2
              style={{
                margin: `0`,
                fontSize: `26px`,
                letterSpacing: `-0.02em`,
                fontWeight: `600`,
                color: `#F5F7FA`,
              }}
            >
              3. Which fees are included
            </h2>
            <div
              style={{
                display: `grid`,
                gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 240px), 1fr))`,
                gap: `12px`,
              }}
            >
              <div
                style={{
                  padding: `16px 18px`,
                  borderRadius: `14px`,
                  background: `#11151A`,
                  border: `1px solid #1F252D`,
                }}
              >
                <div
                  style={{
                    color: `#B5FF63`,
                    fontSize: `14px`,
                    fontWeight: `600`,
                  }}
                >
                  Included
                </div>
                <div style={{ fontSize: `15px`, marginTop: `6px` }}>
                  Pool swap fees, price impact, and token transfer fees on
                  Token-2022 mints, as returned in the quote.
                </div>
              </div>
              <div
                style={{
                  padding: `16px 18px`,
                  borderRadius: `14px`,
                  background: `#11151A`,
                  border: `1px solid #1F252D`,
                }}
              >
                <div
                  style={{
                    color: `#FFB547`,
                    fontSize: `14px`,
                    fontWeight: `600`,
                  }}
                >
                  Not included
                </div>
                <div style={{ fontSize: `15px`, marginTop: `6px` }}>
                  Solana network fees (fractions of a cent), taxes and any fee
                  your wallet adds. Unwind never adds a fee of its own.
                </div>
              </div>
            </div>
            <p style={{ margin: `0` }}>
              Fees already inside a quote are never subtracted a second time.
            </p>
          </section>

          <section
            id="unsupported"
            style={{ display: `flex`, flexDirection: `column`, gap: `12px` }}
          >
            <h2
              style={{
                margin: `0`,
                fontSize: `26px`,
                letterSpacing: `-0.02em`,
                fontWeight: `600`,
                color: `#F5F7FA`,
              }}
            >
              4. Unquoted and unsupported assets
            </h2>
            <p style={{ margin: `0` }}>
              A holding Unwind can't price is never counted as zero. It's listed
              apart, left out of the gap and the score, and given one of these
              statuses:
            </p>
            <div
              style={{
                display: `flex`,
                flexDirection: `column`,
                borderTop: `1px solid #1F252D`,
              }}
            >
              <div
                style={{
                  display: `grid`,
                  gridTemplateColumns: `minmax(150px, 0.8fr) 2fr`,
                  gap: `16px`,
                  padding: `14px 0`,
                  borderBottom: `1px solid #1F252D`,
                }}
              >
                <span style={{ color: `#F5F7FA` }}>No available route</span>
                <span>No pool or path can swap it into USDC right now.</span>
              </div>
              <div
                style={{
                  display: `grid`,
                  gridTemplateColumns: `minmax(150px, 0.8fr) 2fr`,
                  gap: `16px`,
                  padding: `14px 0`,
                  borderBottom: `1px solid #1F252D`,
                }}
              >
                <span style={{ color: `#F5F7FA` }}>Restricted or frozen</span>
                <span>
                  The token account is frozen, or the mint blocks transfers.
                </span>
              </div>
              <div
                style={{
                  display: `grid`,
                  gridTemplateColumns: `minmax(150px, 0.8fr) 2fr`,
                  gap: `16px`,
                  padding: `14px 0`,
                  borderBottom: `1px solid #1F252D`,
                }}
              >
                <span style={{ color: `#F5F7FA` }}>Insufficient data</span>
                <span>Too little pool or price history to trust a value.</span>
              </div>
              <div
                style={{
                  display: `grid`,
                  gridTemplateColumns: `minmax(150px, 0.8fr) 2fr`,
                  gap: `16px`,
                  padding: `14px 0`,
                  borderBottom: `1px solid #1F252D`,
                }}
              >
                <span style={{ color: `#F5F7FA` }}>Stale reference price</span>
                <span>
                  CoinGecko's last price is too old to compare against a live
                  quote.
                </span>
              </div>
              <div
                style={{
                  display: `grid`,
                  gridTemplateColumns: `minmax(150px, 0.8fr) 2fr`,
                  gap: `16px`,
                  padding: `14px 0`,
                  borderBottom: `1px solid #1F252D`,
                }}
              >
                <span style={{ color: `#F5F7FA` }}>Unsupported asset</span>
                <span>
                  NFTs, LP positions and some Token-2022 extensions, for now.
                </span>
              </div>
              <div
                style={{
                  display: `grid`,
                  gridTemplateColumns: `minmax(150px, 0.8fr) 2fr`,
                  gap: `16px`,
                  padding: `14px 0`,
                  borderBottom: `1px solid #1F252D`,
                }}
              >
                <span style={{ color: `#F5F7FA` }}>
                  Temporary provider failure
                </span>
                <span>A data provider timed out. Retry usually fixes it.</span>
              </div>
            </div>
          </section>

          <section
            id="stress"
            style={{ display: `flex`, flexDirection: `column`, gap: `12px` }}
          >
            <h2
              style={{
                margin: `0`,
                fontSize: `26px`,
                letterSpacing: `-0.02em`,
                fontWeight: `600`,
                color: `#F5F7FA`,
              }}
            >
              5. How stress scenarios work
            </h2>
            <p style={{ margin: `0` }}>
              Stress Lab, the exit planner and the unlock simulator use a
              transparent constant-product model. For a pool with reserves x and
              y and fee f, a sale of &#916;x pays:
            </p>
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `18px`,
                color: `#F5F7FA`,
                padding: `18px 20px`,
                borderRadius: `14px`,
                background: `#11151A`,
                border: `1px solid #1F252D`,
                overflowX: `auto`,
              }}
            >
              &#916;y = y &#183; &#916;x(1 &#8722; f) / (x + &#916;x(1 &#8722;
              f))
            </div>
            <p style={{ margin: `0` }}>
              Scenarios change the inputs: liquidity withdrawal shrinks both
              reserves, a competing seller trades first and moves the price, a
              venue outage removes pools, and a depeg scales USDC below $1.
              Concentrated-liquidity pools need their own protocol maths. Until
              that's built they're marked unsupported in simulations, never
              approximated. Stressed figures are always labelled as model
              estimates, kept apart from live quotes.
            </p>
          </section>

          <section
            id="score"
            style={{ display: `flex`, flexDirection: `column`, gap: `12px` }}
          >
            <h2
              style={{
                margin: `0`,
                fontSize: `26px`,
                letterSpacing: `-0.02em`,
                fontWeight: `600`,
                color: `#F5F7FA`,
              }}
            >
              6. What the score means
            </h2>
            <div
              style={{
                fontFamily: `var(--font-geist-mono), monospace`,
                fontSize: `20px`,
                color: `#F5F7FA`,
                padding: `18px 20px`,
                borderRadius: `14px`,
                background: `#11151A`,
                border: `1px solid #1F252D`,
              }}
            >
              Unwind Score = 100 &#215; V&#8242; / V
            </div>
            <p style={{ margin: `0` }}>
              Calculated only over holdings that could be valued, capped at 100
              and always shown with coverage and quote age. A score of 48 means
              the market would pay about 48 cents per dollar on screen, right
              now, for your exact position sizes. The bands (95 and up highly
              liquid, under 50 severe) are starting thresholds, to be calibrated
              against real observations.
            </p>
          </section>

          <section
            id="limits"
            style={{
              display: `flex`,
              flexDirection: `column`,
              gap: `12px`,
              padding: `24px`,
              borderRadius: `18px`,
              background: `#11151A`,
              border: `1px solid #2A313B`,
            }}
          >
            <h2
              style={{
                margin: `0`,
                fontSize: `26px`,
                letterSpacing: `-0.02em`,
                fontWeight: `600`,
                color: `#F5F7FA`,
              }}
            >
              7. What we can't guarantee
            </h2>
            <p style={{ margin: `0` }}>
              A quote is a snapshot, not a promise. Prices and pools can change
              between a quote and your signature. Modelled futures depend on
              assumptions you set. A printed receipt is unsigned. It does not
              prove ownership or lock any funds. Unwind is read-only by default,
              never asks for a seed phrase, and every transaction needs your
              wallet's approval. Nothing here is financial advice.
            </p>
          </section>

          <section
            id="sources"
            style={{ display: `flex`, flexDirection: `column`, gap: `14px` }}
          >
            <h2
              style={{
                margin: `0`,
                fontSize: `26px`,
                letterSpacing: `-0.02em`,
                fontWeight: `600`,
                color: `#F5F7FA`,
              }}
            >
              8. Where every number comes from
            </h2>
            <div
              style={{
                overflowX: `auto`,
                border: `1px solid #1F252D`,
                borderRadius: `16px`,
              }}
            >
              <table
                className="uw-t"
                style={{
                  width: `100%`,
                  minWidth: `560px`,
                  fontSize: `14px`,
                  textAlign: `left`,
                  color: `#C4CAD3`,
                }}
              >
                <thead>
                  <tr>
                    <th
                      scope="col"
                      style={{
                        width: `26%`,
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                        color: `#929BA8`,
                        fontWeight: `500`,
                      }}
                    >
                      Provider
                    </th>
                    <th
                      scope="col"
                      style={{
                        width: `44%`,
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                        color: `#929BA8`,
                        fontWeight: `500`,
                      }}
                    >
                      Used for
                    </th>
                    <th
                      scope="col"
                      style={{
                        width: `30%`,
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                        color: `#929BA8`,
                        fontWeight: `500`,
                      }}
                    >
                      Refresh
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th
                      scope="row"
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                        color: `#F5F7FA`,
                        fontWeight: `500`,
                      }}
                    >
                      CoinGecko
                    </th>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      Reference prices, token metadata, volume and reserves
                    </td>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      Each analysis
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                        color: `#F5F7FA`,
                        fontWeight: `500`,
                      }}
                    >
                      Jupiter
                    </th>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      Executable sell quotes and routes into USDC
                    </td>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      Live, expires in 30s
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                        color: `#F5F7FA`,
                        fontWeight: `500`,
                      }}
                    >
                      Solana RPC, Helius
                    </th>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      Balances, token accounts and frozen status
                    </td>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      Each analysis
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                        color: `#F5F7FA`,
                        fontWeight: `500`,
                      }}
                    >
                      Constant-product model
                    </th>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      Depth inferred from the full quote for stress simulations
                    </td>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      Each simulation
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                        color: `#F5F7FA`,
                        fontWeight: `500`,
                      }}
                    >
                      Unwind snapshots
                    </th>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      Liquidity history and local warnings
                    </td>
                    <td
                      style={{
                        padding: `14px 18px`,
                        borderBottom: `1px solid #1F252D`,
                      }}
                    >
                      On each check in this browser
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={{ margin: `0`, fontSize: `14px` }}>
              Market data provided by{" "}
              <a href="https://www.coingecko.com">CoinGecko</a>.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
