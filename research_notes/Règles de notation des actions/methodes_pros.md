# How professional stock-rating systems combine many factors into one rating — methods, evidence, and design guidance for a one-stock-at-a-time rule-based rating (as of Nov 2026)

Scope note: several official pages (seekingalpha.com articles, zacks.com, morningstar.com, the 2023 Morningstar methodology PDF) refused automated fetching (HTTP 403 / bot wall). Where a figure comes only from a search-engine snippet of such a page, it is flagged "(snippet)". Self-reported vendor performance is flagged as such: none of the vendor track records below was independently audited, except where an academic study is cited.

## 1. Seeking Alpha Quant Ratings — factors, sector-relative grading, score → rating mapping, track record

### Takeaway
Seeking Alpha scores 100+ metrics per stock against sector peers, rolls them into five A+…F factor grades (Value, Growth, Profitability, Momentum, EPS Revisions), then combines them with undisclosed weights (plus size and risk) into a 1.0–5.0 score with five labels. It also applies hard caps: a weak grade on any factor limits the rating to Hold. Performance claims are self-reported backtests. The exact score cut-offs per label are not published on the pages I could read.

### Cited Findings
- Over 100 metrics per stock are compared with the same metrics for other stocks **in the same sector**, then rolled up into five factor grades: Value, Growth, Profitability, Momentum, EPS Revisions, each graded **A+ to F**. — [SA Help: Quant Ratings & Factor Grades FAQ](https://help.seekingalpha.com/premium/quant-ratings-and-factor-grades-faq); [SA Help: What are Quant Ratings](https://help.seekingalpha.com/premium/what-are-quant-ratings-and-how-do-i-use-them)
- Rationale for sector-relative grading: "the market adjusts a sector's aggregate valuation based on its profitability and growth rate". — [SA FAQ (snippet)](https://seekingalpha.com/article/4263303-quant-ratings-factor-grades-faq)
- Score scale is 1.0 to 5.0, "where 1.0 is Strong Sell and 5.0 is Strong Buy". Labels: Strong Buy, Buy, Hold, Sell, Strong Sell. — [SA Help](https://help.seekingalpha.com/premium/what-are-quant-ratings-and-how-do-i-use-them)
- The overall Quant Rating is **not a simple average** of the factor grades. Some factors weigh more ("Factors with the greatest predictability carry higher weights"), and the rating **also reflects size and risk**, which the five grades do not include. Weights are not disclosed. — [SA Help FAQ](https://help.seekingalpha.com/premium/quant-ratings-and-factor-grades-faq); [WallStreetSurvivor review, updated 6 Apr 2026](https://www.wallstreetsurvivor.com/seeking-alpha-quant-rating-review/)
- **Hard caps (gates):** a stock is capped at Neutral/Hold if it gets **D+ or worse on Growth, Momentum or EPS Revisions**, or **D- or worse on Value or Profitability**. — [SA Help FAQ](https://help.seekingalpha.com/premium/quant-ratings-and-factor-grades-faq)
- Value, Growth and Profitability "help identify mispriced securities"; Momentum and EPS Revisions "help identify timeliness". — [WallStreetSurvivor review](https://www.wallstreetsurvivor.com/seeking-alpha-quant-rating-review/)
- Coverage is about 5,600 stocks. Stocks **without sell-side analyst coverage are excluded** because estimates and revisions are key inputs. ADRs are covered; stocks on foreign exchanges are not. Ratings update once a day before the open. — [SA Help FAQ](https://help.seekingalpha.com/premium/quant-ratings-and-factor-grades-faq)
- Self-reported Sell-side track record, Jan 2010 to Aug 2024 (backtest plus simulated trading, equal-weighted, rebalanced daily, **no transaction costs**): the combined Strong Sell + Sell portfolio returned **2.43%/yr vs 13.33%/yr** for the S&P 500 TR (cumulative 41.98% vs 521.88%). Max drawdown was 59.11% vs 33.79% and volatility 25.37% vs 17.34%. "Almost 1000" stocks carry Sell or Strong Sell ratings on any given day. Data: S&P CapIQ/Compustat, backtested in ClariFi. — [SA: Quant Sell Ratings](https://about.seekingalpha.com/quant-sell-ratings)
- Self-reported Strong Buy claims: "when backtested to 2010 the Strong Buy stocks are absolutely beating the S&P500 by almost 7x" (chart dated Jan 2026). For 2024, "Quant Strong Buys gained 37.15%, compared to just 12.75% for the S&P 500". Both are promotional claims relayed by a review site. — [WallStreetSurvivor review](https://www.wallstreetsurvivor.com/seeking-alpha-quant-rating-review/)
- Semi-independent evidence: a University of Kentucky team (Russell Jame et al., with Yuling Guo) analysed seven years of SA quant ratings, recommendations and factor grades and found they predict future returns. This is known only through SA's own write-up; the paper's dates and methodology were not visible. — [SA article (snippet)](https://seekingalpha.com/article/4683185-university-of-kentucky-study-finds-seeking-alpha-quant-ratings-beat-the-market-sa-quant); [SA academic research page](https://about.seekingalpha.com/academic-research)

### Inferences
- About 1,000 Sell/Strong Sell out of about 5,600 covered stocks means roughly **18% of the universe sits in the two sell buckets** on a typical day. The bucket shares therefore look like a distribution that is not forced to be symmetric. This is an estimate, not a published figure.
- The pattern to copy is **"integrated weighted score + veto caps"**. A stock cannot be Buy or Strong Buy if any pillar is clearly bad, even if the average is high. This guards against a few strong pillars masking a red flag, and it is easy to explain to the user.
- Sector-relative grading needs a peer cross-section, which the app lacks. A substitute is an embedded table of sector medians per metric (see Q8/Q7 inferences).

### Gaps
- The exact score cut-offs per label are not on any official page I could read. Third parties often quote Strong Buy ≥ 4.5, Buy 3.5–4.49, Hold 2.5–3.49, Sell 1.5–2.49 and Strong Sell < 1.5; this is **unverified**, so treat it as a plausible convention only.
- Letter-grade cut-offs (which percentile earns A+, A, …), factor weights, the list of the ~100 metrics, and whether financials and REITs use different metrics are not documented publicly.
- The share of stocks rated Strong Buy is unknown.
- The underlying University of Kentucky paper was not retrieved, so its effect sizes and sample dates are unknown.

## 2. Zacks Rank (earnings-estimate revisions, fixed 1–5 distribution) and Zacks Style Scores (VGM)

### Takeaway
The Zacks Rank is a pure earnings-revision model built on four sub-factors. It is recomputed nightly and forced into a fixed distribution: #1 = top 5%, #5 = bottom 5%, with the classic 5/15/60/15/5 split. Its horizon is 1–3 months. Style Scores (Value, Growth, Momentum and their weighted blend, VGM) are separate A–F grades that Zacks suggests using as a secondary filter on top of Rank #1–#2. Zacks reports about +24%/yr for #1 since 1988, but this is a self-reported hypothetical record.

### Cited Findings
- Four inputs: **Agreement** (how uniformly analysts revise in the same direction), **Magnitude** (size of the recent change in consensus for the current and next fiscal years), **Upside** (gap between Zacks' "most accurate estimate" and consensus) and **Surprise** (last few quarters' EPS surprises). Raw scores are recomputed nightly and stocks are sorted into five groups from Strong Buy to Strong Sell. — [Zacks: "The Zacks Rank Explained" (snippet)](https://www.zacks.com/stock/news/2753253/the-zacks-rank-explained-how-to-find-strong-buy-industrial-products-stocks)
- "Only the top 5% of stocks receive the coveted Zacks #1 Rank." — [Zacks education PDF (snippet)](https://www.zacks.com/upload_education/zrank.pdf)
- A third-party breakdown gives #1 top 5%, #2 next 15%, #3 "next 70%", #4 next 15%, #5 bottom 5%. That sums to 110%, so it is internally inconsistent. — [FinanceStrategists](https://www.financestrategists.com/wealth-management/investment-management/zacks-investment-research/)
- The Zacks Rank is "a short-term rating system", "most effective over a one- to three-month holding horizon", driven by trends in earnings-estimate revisions. The separate Zacks Recommendation (Outperform/Neutral/Underperform) targets 6–12 months, and analysts can override it for roughly 1,200 covered stocks. — [Fidelity: Zacks Investment Research](https://fidelity.com/trading/research-firms/zacks-investment-research)
- Style Scores grade each stock A, B, C, D or F for Value, Growth and Momentum. The **VGM Score is a weighted average** of the individual Style Scores. Zacks advises focusing on stocks with Zacks Rank #1 or #2 that also have a Style Score of A or B. — [Zacks Style Scores education (snippet)](https://www.zacks.com/scorecard-education/); [Fidelity](https://fidelity.com/trading/research-firms/zacks-investment-research)
- Self-reported performance: "Since 1988, Zacks Rank #1 stocks have generated an annualized return of +24.00%" vs +11.49% for the S&P 500. Figures on other Zacks pages range from about 23.8% to 24.2% depending on cut-off date. A recent table through June 2026 shows **#3 at +10.25%/yr vs S&P +11.60%**. #5 (Strong Sell) is shown at about 3%/yr and is said to have performed "more than 3.5X worse than the S&P 500 since 1988". These are hypothetical portfolios compounded monthly or weekly. — [Zacks Buy List (snippet)](https://www.zacks.com/stocks/buy-list/); [Is Zacks Reliable? (snippet)](https://www.zacks.com/stock/news/1802768/is-zacks-reliable-your-questions-answered); [Zacks rank portfolios (snippet)](https://www.zacks.com/portfolios/rank/5rank.php); [Zacks Sell List (snippet)](https://www.zacks.com/stocks/sell-list)

### Inferences
- If #1 and #5 are each 5% (Zacks) and #2 and #4 each 15% (third party), the Hold bucket must be **60%**, which matches the commonly cited 5/15/60/15/5 split. The 70% figure is an arithmetic error.
- Zacks shows a **forced, bell-shaped distribution** in which most stocks are Hold. For a single-stock app this can only be approximated by asymmetric fixed cut-offs, tuned so that Acheter/Vendre are rare.
- #3 (Hold) roughly tracks the market (10.25% vs 11.60%). The middle bucket really does mean "no edge", which supports "Garder = do nothing".
- Revisions are a 1–3 month signal. In a long-horizon personal app, revisions and momentum are better used as a **timing modifier or cap** than as a co-equal pillar with valuation and quality (see Morningstar's momentum cap in Q4).

### Gaps
- No official current page confirming the full 5/15/60/15/5 split could be fetched (bot wall).
- The VGM weights and the cut-offs for the A–F Style Score letters (quintiles or not) are unverified.
- Exact sub-factor weights in the Rank are not published.
- I found no independent academic audit of Zacks Rank performance in this session.

## 3. Simply Wall St "Snowflake" — 5 dimensions × 6 binary checks, exact criteria

### Takeaway
The Snowflake is the most transparent model found and the easiest to copy without a cross-section. It has 30 pass/fail checks, 6 per dimension, each worth 1 point, so each dimension scores 0–6. Checks use **absolute thresholds** (e.g., ROE > 20%, growth > 20%, interest cover > 5×) or **comparisons with embedded market/industry averages**. There are explicit sector exceptions for financials and REITs and explicit substitutes for loss-makers. The public document is undated; its worked example is dated 14 Feb 2019.

### Cited Findings
Source for every bullet in this section: [Simply Wall St Company-Analysis-Model, MODEL.markdown (GitHub)](https://github.com/SimplyWallSt/Company-Analysis-Model/blob/master/MODEL.markdown)
- **Scoring:** 5 dimensions × 6 binary checks × 1 point = 0–6 per dimension, 30 in total. Management metrics are excluded from the Snowflake.
- **Value (6):**
  1. Price ≥ 20% below DCF fair value.
  2. Price ≥ 40% below DCF fair value.
  3. P/E > 0 and below the country market average.
  4. P/E > 0 and below the industry average.
  5. PEG between 0 and 1.
  6. P/B > 0 and below the industry average.
- **Future growth (6):**
  1. Expected earnings growth above the low-risk savings rate plus inflation (also scores if the company is expected to become profitable within 5 years).
  2. Earnings growth above the weighted market average.
  3. Revenue growth above the market average.
  4. Annual earnings growth > 20%.
  5. Annual revenue growth > 20%.
  6. Estimated ROE in 3 years > 20%.
- **Past performance (6):**
  1. Current-year EPS growth above industry growth.
  2. EPS higher than 5 years ago.
  3. Current-year EPS growth above the 5-year average annual EPS growth.
  4. Current ROE > 20%.
  5. ROCE higher than 3 years ago.
  6. ROA above the industry average.
- **Financial health, non-financials (6):**
  1. Short-term assets > short-term liabilities.
  2. Short-term assets > long-term liabilities.
  3. Debt/equity not increased over 5 years.
  4. Debt/equity ≤ 40% ("40% or less is considered acceptable").
  5. Operating cash flow > 20% of total debt.
  6. EBIT > 5× interest, or no interest paid.
- **Loss-making companies:** health checks 5 and 6 are replaced by cash-runway tests. Check 5: cash and short-term investments cover stable negative FCF for more than 1 year. Check 6: the same, assuming the cash burn grows or shrinks at its 3-year historical rate.
- **Financial health, financial institutions (banks, financial services, REITs, insurers):**
  1. Total assets < 20× equity.
  2. Bad-loan provisions > write-offs (coverage > 100%).
  3. Deposits vs total liabilities: the heading says "< 50%" but the text scores deposits > 50%.
  4. Net loans / total assets < 110%.
  5. Loans / deposits < 125%.
  6. Net charge-offs < 3% of total loans.
- **Dividends (6):**
  1. Yield above the market's 25th percentile.
  2. Yield above the market's 75th percentile.
  3. No annual DPS drop > 10% over 10 years (fails if fewer than 10 years of dividends).
  4. Current DPS above the level 10 years ago (fails if fewer than 10 years).
  5. Current payout ratio between 0% and 90% (REITs: 100%).
  6. Payout ratio in 3 years between 0% and 90% (REITs: 100%).
  - Low-yield stocks (bottom 10% of their market) skip the volatility and sustainability checks.
- **Valuation models:**
  - Default: 2-stage FCFE DCF (10 years of levered FCF, from analyst consensus then extrapolated, plus a Gordon terminal value tied to the 10-year government bond).
  - DDM for steady dividend payers.
  - **Excess Returns** model for financials (book value plus PV of excess returns).
  - **AFFO 2-stage DCF** for REITs (falls back to FFO, then to NAV, if data is missing).
  - Relative valuation: P/E for profitable companies, PEG for companies with forecast growth, **P/B for asset-heavy or loss-making companies**.
  - Discount rate: cost of equity = risk-free rate + levered beta × ERP. The risk-free rate is the 5-year average of the 10-year government bond. Bottom-up beta is **bounded between 0.8 and 2**.
- **Data handling:**
  - Missing estimates are extrapolated from historical average growth.
  - With **negative starting earnings no growth rate is calculated** (scores awarded "accordingly", which is unspecified).
  - **DCF is not applicable with negative FCF.**
  - Industry averages are computed weekly by region, market-cap weighted.
- **Document quality:** the doc contains no version or date. The only date is the worked DCF example (14/02/2019). Several headings contradict their body text: Value check 1, health check 3 (deposits), health check 4 (D/E "over 40%" vs "40% or less"), and future check 1 (a possible second point).

### Inferences
- The "count of passed checks" design is the most **explainable** option: each point maps to one sentence the user can read. It works one stock at a time, provided the app embeds a few reference values: market P/E, industry P/E and P/B, market growth, and yield percentiles.
- Its weaknesses for a buy/sell signal:
  - Binary cliffs (ROE 19.9% scores 0, 20.1% scores 1).
  - Dimensions are **not weighted by predictive evidence**. Dividends, for example, count as much as valuation.
  - There is **no momentum or revisions pillar**.
  - Some checks double count: two DCF checks (20% and 40%); P/E vs market and vs industry; EPS growth appears in both Past and Future.
  - For a rating, keep the transparency but use graded scores within each pillar and fewer, de-duplicated pillars.
- SWS's handling of financials (separate health checks, Excess Returns valuation) and loss-makers (cash-runway checks, P/B instead of P/E) is a ready-made template for the app's sector exceptions.

### Gaps
- The doc is undated, so I cannot confirm that the live product still uses these exact thresholds in 2026.
- How "scores accordingly" works for negative earnings is unspecified.
- How the 30 checks map to the visual snowflake, and whether any overall score is published, is not documented there.

## 4. Morningstar — economic moat, fair value, uncertainty, star-rating bands; Morningstar Quantitative Rating

### Takeaway
Morningstar's star rating is a **valuation-only mapping**: price ÷ analyst fair value (from a 3-stage DCF in which the moat sets how long excess returns last) is compared with **uncertainty-dependent bands**. The higher the uncertainty, the larger the discount needed for 5★ and the larger the premium needed for 1★. There is **no predefined distribution of stars**. The bands have been recalibrated over time. The quantitative version (machine-learning fair values, ~40,000 companies) adds a **momentum cap**: stocks below the 30th momentum percentile are limited to 3★.

### Cited Findings
- Four components drive the rating: economic moat, fair value estimate, uncertainty around that estimate, and current market price. "Five-star stocks sell for the biggest risk-adjusted discount to their fair values, whereas 1-star stocks trade at premiums". The rating is recalculated each evening after the close. — [Morningstar Equity Research Methodology, 6 May 2009](https://ollitest.gmu.edu/finforum/pdf/morningstarequityresearch_methodology.pdf)
- **Star bands as of 10 Oct 2008** (price/fair value; read from the chart in the 2009 methodology). — [Morningstar methodology 2009](https://ollitest.gmu.edu/finforum/pdf/morningstarequityresearch_methodology.pdf)

| Uncertainty | 5★ (≤) | 4★ | 3★ | 2★ | 1★ (≥) |
|---|---|---|---|---|---|
| Low | 0.80 | 0.80–0.90 | 0.90–1.10 | 1.10–1.25 | 1.25 |
| Medium | 0.70 | 0.70–0.85 | 0.85–1.15 | 1.15–1.40 | 1.40 |
| High | 0.50 | 0.50–0.75 | 0.75–1.35 | 1.35–2.00 | 2.00 |
| Very High | 0.40 | 0.40–0.65 | 0.65–1.50 | 1.50–2.50 | 2.50 |
| Extreme | rating fixed at 3★ whatever the price | | | | |

- 2009 doc: the bands are "logarithmically symmetric" (converging from the 5★ price to fair value earns about the same as running from fair value to the 1★ price; ratios rounded to 5 points). **Extreme** uncertainty is assigned in rare speculative cases, most often significant financial distress, and the star rating is then **fixed at 3★**. "There is **no predefined distribution of stars**": the share of 5★ stocks varies daily and works as a market-valuation gauge. — [Morningstar methodology 2009](https://ollitest.gmu.edu/finforum/pdf/morningstarequityresearch_methodology.pdf)
- **Later bands**, from the methodology appendix of a Morningstar analyst report (UCB SA, republished by VFB; undated; still uses the older "Stewardship Rating" label). The values below are my reconstruction from a text extraction of the chart. Low and Medium match other sources; High and Very High could not be cross-checked. — [Morningstar report appendix (VFB)](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf)

| Uncertainty | 5★ (≤) | 4★ | 3★ | 2★ | 1★ (≥) |
|---|---|---|---|---|---|
| Low | 0.80 | 0.80–0.95 | 0.95–1.05 | 1.05–1.25 | 1.25 |
| Medium | 0.70 | 0.70–0.90 | 0.90–1.10 | 1.10–1.35 | 1.35 |
| High | 0.60 | 0.60–0.85 | 0.85–1.15 | 1.15–1.55 | 1.55 |
| Very High | 0.50 | 0.50–0.80 | 0.80–1.25 | 1.25–1.75 | 1.75 |
| Extreme | labelled Extreme when uncertainty is too high to estimate (no band shown) | | | | |

- Independent snippet confirming the Medium values: a UCB report table lists 135% for 1★ and 70% for 5★. — [search snippet of the same VFB report](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf)
- Why the bands changed: Morningstar's "Fine-Tuning Our Stock Rating" describes a lower premium needed for high- and very-high-uncertainty stocks to reach 1★ and narrower 2★ and 4★ bands, because the strategy "was more profitable with the narrower thresholds". The article now redirects; content was seen only as a snippet and its date is unknown. — [Morningstar UK (snippet)](https://morningstar.co.uk/uk/news/68558/fine-tuning-our-stock-rating.aspx)
- The 5★ and 1★ prices are published as the "Consider Buy" and "Consider Sell" prices; the report header shows Last Price, Fair Value, Consider Buy, Consider Sell, Uncertainty, Economic Moat, Moat Trend and Stewardship fields. — [Morningstar report (VFB)](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf)
- **Uncertainty** (2009): "Uncertainty = Range of sales × operating leverage × financial leverage + contingent event discount", an estimate of the downside to fair value that sets the margin of safety. The later appendix says uncertainty reflects operating and financial leverage, sales sensitivity to the economy, product concentration, pricing power and company-specific factors, and that analysts model **three scenarios** per company. — [2009 methodology](https://ollitest.gmu.edu/finforum/pdf/morningstarequityresearch_methodology.pdf); [later appendix](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf)
- **Moat:** rated None, Narrow or Wide, plus a Moat Trend (positive, stable, negative).
  - Narrow: more likely than not to earn normalised excess returns on invested capital for at least 10 years.
  - Wide: very high confidence of excess returns for 10 years, and more likely than not for at least 20 years.
  - Sources shown in 2009: switching costs, cost advantage, intangible assets, network effect.
  - — [later appendix](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf); [2009 methodology](https://ollitest.gmu.edu/finforum/pdf/morningstarequityresearch_methodology.pdf)
- **Fair value:** a 3-stage DCF.
  - Stage 1: 5–10 years of explicit forecasts.
  - Stage 2: RONIC fades to WACC. Its length depends on the moat: 0 (no moat) to 25 years (wide) in 2009; "one year" to "10–15 years" in the later appendix.
  - Stage 3: perpetuity.
  - The discount rate deliberately **ignores share-price volatility** (2009) and is later built from market real return, inflation, country risk premium, credit spread and systematic risk.
  - **Specialised models for banks, insurers, REITs and biotechs.**
  - — [2009 methodology](https://ollitest.gmu.edu/finforum/pdf/morningstarequityresearch_methodology.pdf); [later appendix](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf)
- **Stewardship** (later renamed Capital Allocation) is rated Exemplary, Standard or Poor, on an absolute basis. Most companies get Standard, which is the default without evidence of exceptionally good or poor capital allocation. — [later appendix](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf)
- The 2009 doc says the uncertainty rating "provides guidance in portfolio construction based on risk tolerance". — [2009 methodology](https://ollitest.gmu.edu/finforum/pdf/morningstarequityresearch_methodology.pdf)
- **Morningstar Quantitative Rating (QER), FAQ © 2024** — [Morningstar QER FAQ](https://advisor.morningstar.com/Enterprise/VTC/QERFAQExternal.pdf):
  - Statistical model trained on Morningstar's analyst ratings (fair value, moat, uncertainty) plus financial data; ratings are relative to the rated universe and to sector and country; about 40,000 companies.
  - QER 2.0 uses about **61 data points** (growth, liquidity, financial health, profitability) with **gradient-boosted regression**, replacing a random-forest, 11-factor model.
  - Fair values are now computed **weekly instead of daily "to enhance the stability"**.
  - **Momentum restriction:** "For any company with a momentum percentile less than 30 percentile, we will restrict Star Ratings to a maximum of 3."
  - Data and sanity rules: Under Review (6) after corporate actions, or when the quant FV/price falls outside 0.25–4, or when price data is stale (older than 7 days); Not Rated (0) when price data is missing for over a month; No Rating when median daily traded value is below 5,000 or other filters fail.

### Inferences
- Morningstar's bands map one-to-one onto a 5-label scale: 5★ Acheter, 4★ Renforcer, 3★ Garder, 2★ Alléger, 1★ Vendre. The band edges, **scaled by an uncertainty class**, are a fixed-threshold scheme that needs no cross-section. The app only needs a fair-value proxy, for example a DCF-lite, a sector-median multiple × fundamentals, or the analyst consensus target, plus an uncertainty class, for example from volatility, leverage, loss-making status or analyst dispersion.
- The 2008 bands were wider in the middle (a wider 3★ zone) than the later ones. Narrower 3★ bands produce more frequent rating changes. A personal app should prefer **stable labels**: wider 3★ bands and/or hysteresis, echoing QER's switch to weekly fair values "to enhance stability".
- The QER momentum cap is a pro precedent for using momentum as a **veto/cap rather than a weighted pillar**. That is useful when value and momentum disagree (cheap but falling: "falling knife").
- Extreme uncertainty fixed at 3★ is a pro precedent for **"Garder / pas d'avis"** when the model cannot be trusted (distress, missing data), instead of forcing a Buy or Sell.

### Gaps
- The current (2023) methodology PDF ([link](https://s205.q4cdn.com/437373358/files/doc_downloads/2025/07/Morningstar-Equity-Research-Methodology-2023-06-14.pdf)) returned 403, so 2026 band values are **not verified**. The later table above is a reconstruction and the report date is unknown.
- No published track record for the star ratings or the QER, and no independent evaluation, was found in this session.
- I found no published current Extreme-uncertainty bands.

## 5. Stockopedia StockRanks — QualityRank, ValueRank, MomentumRank, styles, performance

### Takeaway
StockRank = **equal-weighted sum** of three 0–100 percentile ranks (Quality, Value, Momentum), re-ranked to 0–100. Each component is itself a weighted average of 1–100 factor ranks. Growth was **dropped** because it was correlated with Quality and Momentum and diluted Value. Stockopedia recommends stocks strong on at least two of the three ranks. Self-reported live performance: 90+ StockRanks returned about +12.4% CAGR since 2013 (UK).

### Cited Findings
- StockRank "is an equally weighted combination" of ValueRank, QualityRank and MomentumRank, "summed and then re-ranked as a percentile from 0 (worst) to 100 (best)". Every company in the market is ranked daily before the open. Value and Momentum move with price; Quality moves mainly with new financial statements. Focusing on stocks that score well on **at least two of the three** ranks is "a statistically positive approach". — [Stockopedia: About the StockRanks — what pays off (Nov 2019)](https://learn.stockopedia.com/en/articles/3513012-about-the-stockranks-what-pays-off-why-in-stock-markets)
- GrowthRank was part of an earlier QVGM composite. Growth "was not very predictive" in Stockopedia's backtests, the QVGM rank was correlated with the Quality and Momentum ranks without adding value, and Value's impact was diluted, so G was dropped for QVM. — [Stockopedia (Nov 2019)](https://learn.stockopedia.com/en/articles/3513012-about-the-stockranks-what-pays-off-why-in-stock-markets); [Stockopedia QVGM rank page (snippet)](https://www.stockopedia.com/ratios/qvgm-rank-5366/)
- **QualityRank** components:
  - Franchise: long-term average ROCE; long-term gross profits/assets; long-term average FCF/assets; long-term operating-margin stability; long-term sales-growth consistency.
  - Improvement: **Piotroski F-Score** ("weighted heavily").
  - Safety: **Altman Z-Score**, **Beneish M-Score**, net debt/assets.
  - Each factor is ranked 1–100, combined as a weighted average (weights undisclosed) and scaled to 0–100.
  - — [Stockopedia: About the Quality Rank (26 Nov 2019)](https://learn.stockopedia.com/en/articles/3513046-about-the-quality-rank)
- **MomentumRank** components:
  - Price: proximity to the 52-week high; 50-day vs 200-day moving average; 1-year and 6-month relative strength vs the market.
  - Earnings: EPS estimate upgrades (1 month, next FY; 3 months, current FY); EPS surprise %; scaled surprise (relative to the dispersion of the original consensus); 1-month change in broker recommendation.
  - Weighted average of 1–100 factor ranks; target holding period about 3–6 months.
  - **With no broker coverage, it is computed from price momentum alone.**
  - — [Stockopedia: About the Momentum Rank (20 Nov 2019)](https://learn.stockopedia.com/en/articles/3513051-about-the-momentum-rank)
- **ValueRank** components: price/book, price/earnings, price/free cash flow, dividend yield, price/sales and earnings yield. It uses **historic ratios, not analyst forecasts**. — [Stockopedia: About the Value Rank (snippet)](https://learn.stockopedia.com/en/articles/3513039-about-the-value-rank)
- Stockopedia warns that "'cheap' stocks are often distressed, junk or low quality" and recommends pairing Value with Quality or Momentum. — [Stockopedia Value Rank (snippet)](https://stockopedia.com/learn/stockranks-ratings/the-value-rank-463093)
- **Style classification** by high/low exposure:
  - Super Stocks: high Q, V and M.
  - High Flyers: high Q and M, poor V.
  - Contrarians: high Q and V, poor M.
  - Turnarounds: high V and M, poor Q.
  - Rule of thumb: avoid shares not exposed to at least 2 of the 3 factors.
  - Numeric cut-offs for "high/low" are not published on the pages found.
  - — [Stockopedia: A style classification for every stock (snippet)](https://www.stockopedia.com/learn/stockranks-ratings/a-style-classification-for-every-stock-463128/)
- Self-reported performance:
  - **90+ StockRanks: +12.4%/yr CAGR since 2013**. UK stocks above £10m market cap, rebalanced annually, equal-weighted, "notional portfolios … as published at the time, not a backtest".
  - A Nov 2022 article gave the top decile at about 14%/yr.
  - "Winning styles" have average win rates of about 64%, led by Super Stocks and High Flyers.
  - Stockopedia states returns are hypothetical.
  - — [Stockopedia StockRanks page (snippet)](https://stockopedia.com/features/stockranks); [Stockopedia: six years of the StockRank styles (snippet)](https://stockopedia.com/blog/six-years-of-investing-trends-through-the-lens-of-the-stockrank-styles-485636)

### Inferences
- Stockopedia's price-momentum inputs (52-week-high proximity, 50/200-day MA, 6- and 12-month return vs an index) are **directly computable for one stock** from its price history plus one index series. No cross-section is needed if fixed thresholds replace percentiles, for example "within 10% of the 52-week high", "50-day MA above 200-day MA", "12-month return above the index".
- The "at least 2 of 3" rule is a simple, published way to blend pillars that **tolerates value–momentum disagreement** without averaging it away.
- The four remaining negative styles (Value Traps, Momentum Traps, Falling Stars, Sucker Stocks) presumably correspond to stocks with only one or no strong factor. This is an inference; their definitions were not retrieved.
- Dropping Growth is documented practitioner evidence that **adding a correlated pillar can lower a composite's predictive power** (double counting or dilution).

### Gaps
- Factor weights inside each rank are undisclosed. Whether ranks are sector-neutral is not stated (they are described as "relative to the rest of the market").
- Numeric thresholds for the styles are not published.
- The ValueRank article itself was not fetched (components come from a snippet).
- There is no independent verification of the performance figures. Stockopedia figures are generally before dividends, and one subscriber analysis was reposted after fixing flaws, which shows how sensitive the results are to method.

## 6. Other systems worth noting (IBD, AAII, TipRanks, Danelfin, MarketScreener/Zonebourse, MarketBeat, Finary)

### Takeaway
Most other systems follow one of two patterns. The first is **percentile ranks vs the whole universe** (IBD 1–99, AAII A–F, Danelfin 1–10). The second is **multi-source "sentiment" blends** (TipRanks: 8 factors, reportedly 12.5% each). French Zonebourse/MarketScreener offers weighted composites with different horizons ("Trader" vs investor-style). None publishes full weights, and all performance claims are self-reported.

### Cited Findings
- **IBD Composite Rating (1–99):**
  - Combines the EPS Rating, Relative Price Strength (RS) Rating, SMR Rating (sales growth, margins, ROE; graded A–E), Accumulation/Distribution (A+…E, institutional buying over 13 weeks), Industry Group RS, and the stock's % off its 52-week high.
  - **EPS and RS are weighted more heavily**; exact weights are proprietary.
  - The RS Rating = 12-month price performance vs all stocks IBD tracks.
  - — [IBD via inkl: "Use the IBD Composite Rating"](https://www.inkl.com/news/stocks-to-buy-and-watch-use-the-ibd-composite-rating-to-find-stock-market-s-best-stocks); [IBD via inkl: "Meet the IBD Composite Rating"](https://inkl.com/news/want-comprehensive-stock-research-in-a-snap-meet-the-ibd-composite-rating); [William O'Neil: proprietary ratings](https://www.williamoneil.com/about-us/legal/oneil-proprietary-rating-and-rankings)
- **AAII A+ Stock Grades:**
  - Five grades, A–F: Value, Growth, Momentum, Earnings Estimate Revisions, Quality.
  - Grades come from **percentile ranks vs AAII's universe of 6,600+ stocks** (85th value percentile = cheaper than 85% of stocks).
  - Value uses P/S, P/E, P/B and EV/EBITDA, among others.
  - Momentum is a **weighted four-quarter relative strength** with the latest quarter weighted most.
  - Revisions are graded by quintile and include the earnings surprise. **Stocks without analyst coverage get no Revisions grade.**
  - — [AAII: components of A+ Grades](https://www.aaii.com/journal/article/437530-how-the-components-of-a-grades-help-you-analyze-stocks); [AAII: A+ Grades approach](https://www.aaii.com/journal/article/440013-a-grades-are-an-extension-of-our-disciplined-approach)
- **TipRanks Smart Score (1–10, 10 best):**
  - Eight factors: analyst consensus, blogger opinion, hedge-fund activity, insider transactions, individual-investor sentiment, news sentiment, technicals, fundamentals.
  - Questrade, republishing TipRanks' methodology, says each factor counts **12.5%**; VectorVest says the weighting is proprietary.
  - IG says 8–10 = "outperform" and 4–7 = "neutral" (the same page inverts the scale direction, so treat with care).
  - TipRanks claims that stocks with a maximum score significantly outperform the S&P 500; no audited figures.
  - — [TipRanks glossary](https://www.tipranks.com/glossary/s/smart-score); [Questrade](https://forward.questrade.com/learning/platform-tutorials/researching-investments/research---questrade-trading); [IG UAE](https://www.ig.com/ae/help-and-support/articles/621015-what-is-tipranks); [VectorVest](https://www.vectorvest.com/?p=21816); [TipRanks claim](https://www.tipranks.com/news/labs/good-news-for-tipranks-investors-the-smart-score-offers-market-protection)
- **Danelfin AI Score (1–10):**
  - Estimates the probability of beating the market over about **3 months**, from technical, fundamental and sentiment data (">10,000 daily features"). Its "explainable AI" shows the alpha signals behind each score.
  - Strong Buy cut-off conflicts between reviews: 9–10 vs 10 only.
  - Self-reported: 10/10 stocks beat the S&P 500 by +14.69% on average after 3 months (annualised alpha, last 5 years); 1/10 stocks lagged by −37.38%.
  - — [Danelfin: how it works](https://danelfin.com/how-it-works); [Danelfin blog (snippet)](https://blog.danelfin.com/?p=5608); [StockDork review](https://www.thestockdork.com/danelfin-review/); [Analytics Insight](https://www.analyticsinsight.net/artificial-intelligence/danelfin-ai-stock-analysis-tool-features-stock-ratings-and-how-it-works)
- **Zonebourse / MarketScreener "Surperformance®" ratings (French):**
  - The "Trader" rating is a weighted average of Valuation, short-term EPS revisions and Visibility (short-term logic).
  - An investor-style composite is a weighted average of Growth, Valuation, long-term EPS revision, Financial situation, Profitability, Publication (earnings releases) and Visibility.
  - Another composite blends Valuation, 4-month EPS revisions and Visibility.
  - Weights and scales are not published.
  - — [Zonebourse ratings page example](https://www.zonebourse.com/cours/action/QUOTEMEDIA-INC-77702/notations/); [Zonebourse ratings page example 2](https://www.zonebourse.com/cours/action/M2I-37519055/notations/)

### Inferences
- Across vendors, the **recurring pillars** are value, quality/profitability, growth, price momentum and earnings-estimate revisions. Some vendors add sentiment or "smart money" (TipRanks), institutional flows (IBD) or forecast "visibility", meaning analyst dispersion (Zonebourse).
- Vendors with **short-horizon** signals (Zacks, Danelfin, TipRanks, the Zonebourse "Trader" rating) differ from **long-horizon** ones (Morningstar, Simply Wall St). The app should say explicitly which horizon its label serves. For a long-term personal portfolio, that means valuation and quality first, with momentum and revisions as timing modifiers.
- Zonebourse's split between "Trader" and "Investisseur" composites is a French-market precedent for **two composites with different horizons** from the same pillars.

### Gaps
- **MarketBeat** was not researched in this session.
- **Finary** (French wealth app): I found **no evidence of a published stock-rating methodology**. It appears to be an aggregator/tracker rather than a rater (not verified).
- Exact IBD weights are proprietary. Whether the Composite's 52-week-high measure now spans 3 years could not be confirmed.
- AAII letter cut-offs and the full Quality metric list ("eight metrics") were not retrieved.
- TipRanks' Underperform band (presumably 1–3) is unconfirmed.

## 7. Research evidence: how best to combine factors (integrated vs mixed vs sequential), double counting, value–momentum correlation, and which factors survive replication

### Takeaway
- **Integrating** factor signals into one composite score per stock beats mixing single-factor sleeves at equal tracking error, because it avoids holding stocks that score well on one factor but badly on another. Evidence from Goldman suggests the advantage is largest at high factor exposure.
- Value and momentum are **negatively correlated** (about −0.5 on average, more negative in stocks), so combining them diversifies; a long-only integrated score exploits this best.
- Composites are **prone to overfitting** if signals or weights are chosen by backtest. Factor premia shrink out of sample (−26%) and after publication (−58%), and new factors need |t| > 3.
- A Bayesian global re-test finds that most factor *themes* replicate. The robust core is value, momentum, quality/profitability, low risk and investment.

### Cited Findings
- **Fitzgibbons, Friedman, Pomorski & Serban (AQR), "Long-Only Style Investing: Don't Just Mix, Integrate".**
  - Venue: AQR's PDF is named "JOI-LongOnlyStyleInvesting_Winter-2017.pdf", i.e. *Journal of Investing*, Winter 2017; one summary says JPM.
  - Design: a "portfolio mix" combines separate single-style portfolios; an "integrated portfolio" first aggregates style rankings into one score per stock, then builds the portfolio from that score. The authors conclude long-only investors "should consider integrating styles".
  - — [AQR paper page](https://www.aqr.com/Insights/Research/White-Papers/Long-Only-Style-Investing)
- Same paper, results as summarised by CXO:
  - Sample: Feb 1993 to Dec 2015, large-cap developed stocks (about MSCI World). Value = high B/M; momentum = 12-1 month return; equal weight, monthly rebalance.
  - Annual alpha vs MSCI World: **value alone 1.7%** and **momentum alone 3.4%** (tracking error just under 8%); **mixed 2.5%** vs **integrated 3.6%** (both with tracking error of about 4%).
  - Integrated turnover is about 5–10%/yr lower.
  - Stocks held only by the mix, only by the integrated portfolio, or by both earned alphas of 1.4%, 3.2% and 4.2%.
  - The advantage grows with the number of (uncorrelated) styles and with targeted active risk.
  - Mechanism: a mix may hold stocks "with low or even negative expected returns" because the styles disagree.
  - Caveat: same-asset-class stock selection only; no fees.
  - — [CXO Advisory summary](https://www.cxoadvisory.com/value-premium/integrating-momentum-and-value-stock-exposures)
- **Ghayur, Heaney & Platt (2018), FAJ 74(3):70–85, "Portfolio Blending vs. Signal Blending" (Goldman Sachs AM authors):**
  - Portfolio blending gives **higher information ratios at low-to-moderate tracking error**; **signal blending wins at high factor exposure**.
  - Alpha Architect puts the crossover at an average exposure of about 0.9.
  - In the CFA summary, Russell 1000 two-factor IRs at high exposure were 0.61 (signal blend) vs 0.54 (portfolio blend); at low exposure, 0.89 (portfolio blend) vs 0.59 (signal blend).
  - — [CFA Institute FAJ abstract](https://rpc.cfainstitute.org/research/financial-analysts-journal/2018/faj-v74-n3-5); [Alpha Architect](https://alphaarchitect.com/constructing-long-only-multifactor-strategies-portfolio-blending-vs-signal-blending/)
- **Asness, Moskowitz & Pedersen (2013), "Value and Momentum Everywhere", *Journal of Finance*:** value and momentum premia exist across markets and asset classes, and **value and momentum are negatively correlated** within and across asset classes. The average within-asset-class correlation is about **−0.49** (about −0.60 for stocks, per a secondary summary). Liquidity risk explains part of the co-movement. An equal-weighted value + momentum mix earns a premium with less risk than either alone. — [AMP paper (NYU PDF)](https://pages.stern.nyu.edu/~lpederse/papers/ValMomEverywhere.pdf); [Swedroe/ETF.com summary](https://www.etf.com/sections/index-investor-corner/swedroe-close-look-value-momentum)
- **Novy-Marx, "Backtesting Strategies Based on Multiple Signals" (NBER w21329, 2015; revised 2016):**
  - Composite strategies built from several signals "suffer severe overfitting biases", because each signal is signed to predict positively in sample.
  - Combining random signals with no true power still produces strong backtests.
  - "Combining the best k out of n candidate signals yields a bias almost as large as … selecting the single best of n^k".
  - Per a summary, using the best 3 of 20 signals is as biased as picking the best single one of 1,780.
  - Remedies: stricter significance (Bonferroni-type) and evaluating each component signal on its own.
  - — [NBER w21329](https://www.nber.org/papers/w21329); [Alpha Architect summary](https://alphaarchitect.com/backtesting-strategies-based-multiple-signals-beware-overfitting-biases/)
- **McLean & Pontiff (2016), *JF* 71(1):5–32:** across 97 predictors, long-short returns are **26% lower out of sample** (an upper bound on data mining) and **58% lower post-publication**, so about 32% is attributed to publication-informed trading. — [paper PDF](https://www.gwern.net/doc/economics/2016-mclean.pdf); [CXO summary](https://www.cxoadvisory.com/big-ideas/effects-of-market-adaptation)
- **Harvey, Liu & Zhu (2016), *RFS* 29(1):5–68:** reviewing 313 papers and 316 factors, they argue a new factor needs **t > 3.0** (p ≈ 0.0027) rather than 2.0, and the cut-off is likely even higher because the count is understated. — [NBER w20592](https://nber.org/papers/w20592); [SSRN](https://papers.ssrn.com/abstract=2513152); [CXO summary](https://www.cxoadvisory.com/big-ideas/taming-the-factor-zoo/)
- **Hou, Xue & Zhang (2020), "Replicating Anomalies", *RFS* 33(5):2019–2133:**
  - Of 452 anomalies, **65% fail |t| ≥ 1.96** once microcaps are controlled for (NYSE breakpoints, value-weighted returns). This includes **96% of the trading-frictions category**. **82% fail** at the multiple-testing hurdle t = 2.78.
  - Microcaps are about 3% of market cap but about 60% of stocks.
  - Critics argue this mostly restates that anomalies are concentrated in small caps.
  - — [IDEAS/RePEc](https://ideas.repec.org/a/oup/rfinst/v33y2020i5p2019-2133..html); [Validea interview](https://blog.validea.com/academic-research-spotlight-replicating-anomalies-by-lu-zhang-chen-xue-and-kewei-hou-ep-73/); [Systematically Biased](https://systematicallybiased.substack.com/p/pockets-of-replicability-post5)
- **Jensen, Kelly & Pedersen (2023), "Is There a Replication Crisis in Finance?", *JF*:**
  - Using a Bayesian model with a multiple-testing adjustment on 153 factors in 93 countries, they find most factors replicate, cluster into **13 themes**, and work out of sample. Replication is above 75% in 10 of 13 themes; the weak themes include seasonality, leverage and size.
  - The US baseline replication is 56.2% on raw returns and about 83% on CAPM alphas; another summary says 82.4%.
  - Versus Hou et al.'s about 35%, part of the gap comes from counting low-beta factors as failures on raw returns.
  - — [NBER w28432 PDF](https://nber.org/system/files/working_papers/w28432/w28432.pdf); [Alpha Architect summary](https://alphaarchitect.com/is-there-a-replication-crisis-in-finance/)
- Practitioner corroboration: Stockopedia dropped Growth from its composite because it was correlated with Quality and Momentum and diluted Value. — [Stockopedia](https://learn.stockopedia.com/en/articles/3513012-about-the-stockranks-what-pays-off-why-in-stock-markets)

### Inferences
**How to build the app's composite:**
- **Integrated, not sequential.**
  - Compute one score per pillar, then one weighted overall score, rather than a chain of pass/fail screens. Sequential screens discard information and penalise twice.
  - Add only a few **caps/vetoes** for red flags, as SA (D+/D- caps) and Morningstar QER (momentum below the 30th percentile capped at 3★) do. This gives integration's offsetting benefit while keeping hard risk controls.
- **Few, de-duplicated pillars, equal-weighted by default.**
  - Suggested: Valorisation, Qualité/Santé, Croissance, Tendance (price momentum, plus revisions if data exists).
  - Inside a pillar, average correlated metrics (P/E, P/B, P/FCF, EV/EBITDA) into one sub-score so that a cheap stock does not get four "votes".
  - Do not tune weights on backtests (Novy-Marx, McLean–Pontiff, Harvey–Liu–Zhu). Prefer factors from the robust core (Jensen–Kelly–Pedersen themes; Hou et al. failures concentrated in microcaps and trading frictions).
- **Expect value and momentum to disagree.** With a correlation of about −0.5, many stocks will land mid-scale ("Garder"). That is the intended diversification, not a bug. Show the disagreement explicitly, for example with Stockopedia-style labels such as "cheap but falling" or "expensive but strong".
- **Replacing percentiles.**
  - Map each metric to 0–100 with **piecewise-linear anchors** (a "bad" value scores 0 and a "good" value scores 100, clamped). Anchors come from absolute rules (SWS: ROE 20%, D/E 40%, interest cover 5×, OCF/debt 20%, payout 90%, growth 20%) or from an **embedded table of sector medians**, refreshed periodically, standing in for SA's sector-relative grading.
  - Morningstar-style fair-value bands provide the valuation pillar's thresholds directly.
- **Bucket cut-offs on a 0–100 composite (illustrative; to be calibrated).** Use asymmetric bands so that "Acheter/Vendre" are rare, mimicking Zacks 5/15/60/15/5. For example ≥ 80 Acheter/Renforcer, 65–80 Renforcer, 35–65 Garder, 20–35 Alléger, < 20 Vendre, then apply the caps. Calibrate once offline on a few dozen known stocks to check the share in each bucket.
- **Stability.** Use hysteresis (for example, require crossing a band edge by 3–5 points, or two consecutive weekly evaluations) to avoid label flapping. Morningstar moved QER to weekly fair values "to enhance stability".

### Gaps
- The full Fitzgibbons et al. PDF and the full Ghayur et al. article were not read: details come from summaries (CXO, CFA abstract, Alpha Architect).
- Bender & Wang (2016), Clarke–de Silva–Thorley, and Research Affiliates' work on composites/"factor timing" were **not researched** in this session.
- I found no study testing composite rating systems on **one stock at a time with fixed thresholds** (the app's setting). Evidence is for cross-sectional portfolios, so applying it to single-stock labels is an inference.

## 8. Missing data, negative earnings, sector exceptions (banks, insurers, REITs) — what the pros do

### Takeaway
The pros use five devices:
- (a) Exclude or decline to rate when key data is missing (SA without analyst coverage; Morningstar QER "Not Rated"/"Under Review"; MSCI minimum-availability rules).
- (b) Average only the available inputs and drop a pillar that cannot be computed (Stockopedia momentum from price only; AAII gives no revisions grade).
- (c) Fail or bypass checks for negative earnings (SWS: P/E must be > 0; no growth rate from a negative base; no DCF with negative FCF; P/B for loss-makers; cash-runway tests).
- (d) Switch to **sector-specific models and checks** for financials, REITs and insurers (SWS, Morningstar).
- (e) Default to a neutral rating when uncertainty is extreme (Morningstar: Extreme fixed at 3★).

### Cited Findings
- **MSCI Quality Indexes:**
  - Each variable is winsorised and ranked within the parent index, **excluding missing values**. The z-score mean and standard deviation are computed excluding missing values.
  - D/E enters as a negated z-score.
  - The composite = **average of the three z-scores** (ROE, D/E, earnings variability), subject to availability rules. A consultation described the rule as "ROE mandatory + either D/E or earnings variability" and proposed making ROE and D/E both mandatory.
  - In the 2025 version, a missing Quality score is set to **−3**.
  - — [MSCI Quality Indexes Methodology, May 2025](https://www.msci.com/indexes/documents/methodology/2_MSCI_Quality_Indexes_Methodology_20250520.pdf); [MSCI 2014 version](https://www.msci.com/eqb/methodology/meth_docs/MSCI_Quality_Indexes_Meth_Aug14.pdf); [MSCI 2022 version](https://www.msci.com/eqb/methodology/meth_docs/MSCI_Quality_Indexes_Methodology_May2022.pdf)
- **Seeking Alpha** excludes stocks without sell-side analyst coverage. — [SA Help FAQ](https://help.seekingalpha.com/premium/quant-ratings-and-factor-grades-faq)
- **AAII**: stocks without analyst coverage get no Earnings Estimate Revisions grade. — [AAII](https://www.aaii.com/journal/article/437530-how-the-components-of-a-grades-help-you-analyze-stocks)
- **Stockopedia**: with no broker coverage, the MomentumRank uses price momentum factors alone. — [Stockopedia Momentum Rank](https://learn.stockopedia.com/en/articles/3513051-about-the-momentum-rank)
- **Morningstar QER**: Not Rated (0) if prices are missing for over a month; Under Review (6) after corporate actions or if quant FV/price falls outside 0.25–4; No Rating below the liquidity threshold or for restricted sectors and countries. — [Morningstar QER FAQ](https://advisor.morningstar.com/Enterprise/VTC/QERFAQExternal.pdf)
- **Morningstar analyst ratings**: specialised valuation models for **banks, insurance firms, REITs and biotechs**. Extreme uncertainty, usually from financial distress, means stars are **fixed at 3★**. — [Morningstar methodology 2009](https://ollitest.gmu.edu/finforum/pdf/morningstarequityresearch_methodology.pdf)
- **Simply Wall St** — [SWS model](https://github.com/SimplyWallSt/Company-Analysis-Model/blob/master/MODEL.markdown):
  - Negative earnings: valuation checks require **P/E > 0** (and P/B > 0); there is **no growth rate from a negative starting value**; **DCF is not applicable with negative FCF**; relative valuation switches to **P/B for loss-making or asset-heavy** firms; growth check 1 can be passed if the company is expected to become profitable within 5 years.
  - Loss-makers: interest-cover and OCF/debt checks are replaced by **cash runway > 1 year** checks.
  - Financials: a separate health checklist (assets/equity < 20×, loans/deposits < 125%, net loans/assets < 110%, charge-offs < 3%, provisions > write-offs, deposit funding) and the **Excess Returns** valuation model.
  - REITs: **AFFO** DCF (falling back to FFO, then NAV) and a payout ceiling of **100%** instead of 90%.
  - Dividend payers: DDM. Missing estimates are extrapolated from historical growth. Fewer than 10 years of dividends fails the stability and growth checks.
- **Stockopedia ValueRank** includes **earnings yield** next to P/E, and uses historic rather than forecast ratios. — [Stockopedia Value Rank (snippet)](https://learn.stockopedia.com/en/articles/3513039-about-the-value-rank)

### Inferences
**Data-gap rules for the app:**
1. **Minimum data to rate.** Require at least price history plus one valuation input and one quality/health input; otherwise show "Données insuffisantes" (Morningstar "Not Rated"; MSCI mandatory ROE). Do not output Acheter/Vendre on thin data. If coverage is partial, cap the label at Garder/Renforcer/Alléger (the Morningstar "Extreme → 3★" logic).
2. **Missing pillar.** Drop it and **re-normalise the remaining weights** (Stockopedia, AAII). Show the coverage on screen, for example "3/4 piliers évalués". Do not impute a neutral 50, which silently pulls toward "Garder"; do not impute the worst value either, unless absence itself is informative (MSCI's −3 is an index-inclusion choice, not a rating rule).
3. **Negative earnings.** Score valuation on **yields** (E/P, FCF/P) so negatives fall continuously to the bottom, or treat P/E ≤ 0 as a failed check (SWS). For loss-makers, switch valuation weight to P/B or P/S and swap coverage checks for **cash-runway** checks (SWS).
4. **Banks and insurers.** Exclude EV/EBITDA, EV-based multiples, D/E and current-ratio checks. Use P/B and P/TBV against ROE, plus SWS's bank health checks where data exists. Otherwise, rate on valuation and momentum only and flag "secteur financier : santé non évaluée".
5. **REITs (SIIC in France).** Use FFO/AFFO-based valuation and a payout ceiling of about 100%, and do not penalise high leverage on the generic D/E thresholds without a sector benchmark.
6. **Per-sector benchmark table.** Embed medians (P/E, P/B, EV/EBITDA, margins, ROE) per sector and refresh them periodically. This replaces SA's sector-relative percentiles and SWS's industry averages.

### Gaps
- MSCI's Appendix II (the exact averaging rule when one descriptor is missing) and its treatment of financials' D/E were not retrieved.
- Morningstar's specialised bank, insurer and REIT model details are not public in the sources read.
- SA's handling of financials and REITs within sector grading is unknown.
- I did not verify which fundamentals the app's data provider (Yahoo Finance via `quotes`) actually exposes for each instrument, which determines which pillars can be computed.

## 9. Owned vs not owned — Acheter vs Renforcer/Alléger; position size and concentration; cost basis (disposition effect); taxes

### Takeaway
The pros' ratings are **about the stock, not the holder**: none of the systems reviewed uses the investor's purchase price or tax position. The evidence says cost basis should **not** influence the signal. Investors already over-sell winners and hold losers (Odean 1998: PGR 14.8% vs PLR 9.8%), and the winners sold went on to beat the losers kept, by about 3.4 points over the next year per consistent secondary reports. Ownership should only change the **action mapping** (Acheter → Renforcer; Vendre applies only to holdings) and add a **concentration overlay**. Taxes should be shown next to the action, not folded into the score.

### Cited Findings
- **Odean (1998), "Are Investors Reluctant to Realize Their Losses?", *JF* 53(5):1775–98:**
  - Data: 10,000 discount-brokerage accounts, Jan 1987 to Dec 1993.
  - Investors "demonstrate a strong preference for realizing winners rather than losers", except in December, when tax-motivated selling prevails.
  - The behaviour is not explained by rebalancing or by avoiding the higher trading costs of low-priced stocks, "is not justified by subsequent portfolio performance", and for taxable investments is "non-optimal and leads to lower after-tax returns".
  - The purchase price serves as the reference point (prospect theory).
  - — [Odean paper page (abstract)](https://faculty.haas.berkeley.edu/odean/papers/disposition/disposition.html); [CFA Digest abstract, Spring 1999](https://rpc.cfainstitute.org/-/media/documents/article/cfa-digest/1999/dig-v29-n2-469-pdf.pdf)
- Aggregate **PGR = 14.8%** vs **PLR = 9.8%**, where PGR = realized gains / (realized + paper gains). — [EarnForex summary](https://www.earnforex.com/blog/disposition-to-keep-losses-and-cut-winners/)
- The winners investors sold "continued in subsequent months to outperform the losers they kept". Secondary sources consistently put the gap at about 3.4 percentage points over the following year. — [Barber & Odean, FAJ 1999 via IDEAS (snippet)](https://ideas.repec.org/a/taf/ufajxx/v55y1999i6p41-55.html); [CXO Advisory (snippet)](https://www.cxoadvisory.com/animal-spirits/selling-too-soon-and-holding-on-hope)
- Tax-rational behaviour runs the other way. Paying attention to taxes would mean realising losses and deferring gains. With transaction costs and no short- vs long-term rate difference, investors should **gradually increase tax-loss selling from January to December** (Constantinides 1984, as summarised). — [CFA Digest abstract](https://rpc.cfainstitute.org/-/media/documents/article/cfa-digest/1999/dig-v29-n2-469-pdf.pdf)
- Concentration benchmark from EU fund regulation (UCITS "5/10/40"): at most 5% of assets in securities of one issuer, which Member States may raise to **10%**, provided the **total of positions above 5% stays ≤ 40%** of assets. Index-tracking UCITS are exempt from the 40% limit. — [Directive 2009/65/EC art. 52 (legislation.gov.uk)](https://legislation.gov.uk/eudr/2009/65/article/52/adopted); [ESMA UCITS Q&A](https://www.esma.europa.eu/sites/default/files/library/esma34_43_392_qa_on_application_of_the_ucits_directive.pdf)
- Morningstar: the uncertainty rating "provides guidance in portfolio construction based on risk tolerance". Higher uncertainty requires a wider margin of safety. — [Morningstar methodology 2009](https://ollitest.gmu.edu/finforum/pdf/morningstarequityresearch_methodology.pdf)

### Inferences
**Action-mapping design for SelfFinance (illustrative):**
- **Step 1, stock score (holder-independent).** Composite plus caps produce a 5-level verdict: Très favorable / Favorable / Neutre / Défavorable / Très défavorable. The same stock always gets the same verdict, whoever owns it. This mirrors every pro system above.
- **Step 2, action (holder-dependent):**

| Stock verdict | Not owned | Owned, weight < soft cap | Owned, soft cap ≤ weight < hard cap | Owned, weight ≥ hard cap |
|---|---|---|---|---|
| Très favorable | **Acheter** | **Renforcer** | Garder | **Alléger** (concentration) |
| Favorable | Acheter (or "Surveiller") | Renforcer | Garder | Alléger |
| Neutre | — (no action) | **Garder** | Garder | Alléger |
| Défavorable | — (Éviter) | **Alléger** | Alléger | Alléger |
| Très défavorable | — (Éviter) | **Vendre** | Vendre | Vendre |

- **Soft and hard caps.** Concentration thresholds are inspired by UCITS 5/10/40, for example a soft cap of 5% and a hard cap of 10% of invested equity. Optionally, warn when the sum of lines above 5% exceeds 40%. Scale the caps down for high-uncertainty stocks (Morningstar's uncertainty → sizing). These are user-adjustable settings, not evidence-derived constants.
- **Cost basis (PRU) and unrealised gain/loss are display-only.** They must never be an input to the score or the label. This counters the disposition effect: no "prendre ses bénéfices" because of a gain, and no "attendre de revenir au PRU" because of a loss. The UI text should avoid framing the action around the purchase price.
- **Taxes are shown, not scored.** Next to Alléger/Vendre, display the estimated tax impact of the sale from the app's existing annual fiscal estimate (CTO flat tax), and possibly a tax-loss-harvesting hint for losers in a taxable account (December logic, Constantinides). The signal itself stays tax-neutral. Wrapper-specific rules (PEA vs CTO) were out of scope here.
- **Hysteresis is asymmetric by state.** Require a stronger signal to *open* a new line (Acheter) than to *keep* one (Garder) to limit turnover, as Zacks' 60% Hold and Morningstar's 3★ band do.
- **Horizon labelling.** Show whether a downgrade comes from long-horizon pillars (valuation/quality) or short-horizon ones (momentum/revisions). For example: "Alléger : tendance négative (signal court terme)" vs "Vendre : survalorisation forte + santé dégradée".

### Gaps
- The exact 3.4-point figure was not verified in the original Odean (1998) table (only through consistent secondary summaries).
- I found no pro or academic source giving **position-size thresholds for individual investors**; the 5/10/40 rule is a fund regulation, used here only as an analogy.
- No vendor documents an "owned-position" variant of its rating. The Renforcer/Alléger logic is my design inference.
- French tax specifics (PEA exemption after 5 years, current PFU rate in 2026) were **not researched** here and should come from another research thread.
