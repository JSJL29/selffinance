# Expectations and sentiment signals for rating individual stocks (analysts, earnings surprises, short sellers, insiders): evidence and computable rules

*Compiled 2026-11-19. "[WEAKENED]" marks effects documented to have shrunk or vanished over time. "Live check" = Yahoo `quoteSummary` calls made for these notes on 2026-11-19 (AAPL, MC.PA, ASML.AS, SAP.DE, TTE.PA; cookie + crumb required). The points proposed in the "Inferences" sections are my own design, derived from the cited evidence. They are not taken from any single source.*

## 1. Earnings estimate revisions (Givoly & Lakonishok 1979; Chan, Jegadeesh & Lakonishok 1996; Zacks Rank): how to score them from Yahoo `earningsTrend`, and do they still work for heavily covered mega caps?

### Takeaway
Of all the expectations signals, revisions to the consensus EPS estimate have the best record. The market reacts slowly to them, they are central to "earnings momentum" and they are the core of the Zacks Rank. Yahoo's `earningsTrend` supports a Zacks-like score combining "Magnitude" and "Agreement" for both US and European stocks. Effect sizes are much smaller in value-weighted/large-cap tests and after publication, and the drift is weaker for widely covered firms. Revisions should therefore be the strongest sentiment input, but only as a ±2-point tilt with a horizon of 1 to 3 months. [WEAKENED for large caps.]

### Cited Findings
**Founding evidence**
- Givoly & Lakonishok (1979, *J. Accounting & Economics* 1(3):165–185) relate the direction of analysts' EPS forecast revisions to abnormal returns in the surrounding months. They conclude that revision information "is valuable to investors" and that the market's reaction is "relatively slow", which leaves potential abnormal returns for investors acting on public revisions. The exact magnitudes were not verified in this session. — [EconPapers](https://econpapers.repec.org/RePEc:eee:jaecon:v:1:y:1979:i:3:p:165-185); [LSV PDF](https://www.lsvasset.com/pdf/research-papers/The-Information-Content-of-Financials-Analysts-Forecasts-of-Earnings-1979.pdf)
- Chan, Jegadeesh & Lakonishok (1996, *Journal of Finance* 51(5):1681–1713) use three earnings-momentum measures: standardized unexpected earnings, cumulative abnormal return around the announcement, and revisions in analysts' forecasts. Past returns and past earnings surprises each predict drifts after controlling for the other, and there is little evidence of later reversals. Analysts' forecasts themselves "respond sluggishly to past news, especially in the case of stocks with the worst past performance". — [IDEAS](https://ideas.repec.org/a/bla/jfinan/v51y1996i5p1681-1713.html); [CFA Digest summary](https://rpc.cfainstitute.org/-/media/documents/article/cfa-digest/1997/dig-v27-n3-113-pdf.pdf)
- Hou, Xue & Zhang replicate the revisions anomaly ("Re") from I/B/E/S "following Chan, Jegadeesh, and Lakonishok (1996)". Their Re portfolios start in July 1976, and test deciles use NYSE breakpoints and value-weighted returns. — [HXZ internet appendix](https://admin.nber.org/data-appendix/w24709/w24709appendix.pdf)

**Decay and replication [WEAKENED]**
- Hou, Xue & Zhang (working-paper version): with NYSE breakpoints and value-weighted returns, 286 of 447 anomalies (64%) are insignificant at the 5% level, and 380 (85%) are insignificant with a t > 3 cutoff. Among the anomalies that do replicate, including price momentum and earnings momentum, average high-minus-low returns are "much smaller than originally reported". — [NBER w23394](https://www.nber.org/papers/w23394.pdf); [CXO summary](https://www.cxoadvisory.com/big-ideas/most-stock-anomalies-fake-news/)
- McLean & Pontiff (2016, *Journal of Finance* 71(1):5–32) study 97 predictors. Long-short returns are 26% lower out-of-sample and 58% lower after publication. Declines are larger for predictors with higher in-sample returns, and returns are higher in stocks with high idiosyncratic risk and low liquidity. — [Paper PDF](https://www.gwern.net/doc/economics/2016-mclean.pdf); [vLex record](https://law-journals-books.vlex.com/vid/does-academic-research-destroy-855658380)
- Jensen, Kelly & Pedersen (2023) cover 153 factors in 93 countries, grouped into 13 themes. 84.9% of the factors replicate, and replication exceeds 75% in 10 of the 13 themes (the exceptions are seasonality, leverage and size). — [NBER w28432](https://nber.org/system/files/working_papers/w28432/w28432.pdf); [Alpha Architect](https://alphaarchitect.com/is-there-a-replication-crisis-in-finance/)

**Coverage and size**
- Gleason & Lee (2003, *The Accounting Review* 78(1):193–225): prices adjust to revisions "faster and more complete[ly] for firms with greater analyst coverage" (the working paper states this controls for firm size). The market under-distinguishes revisions that carry new information from revisions that merely move toward the consensus, and prices adjust faster for "celebrity" analysts. — [Iowa repository (article)](https://iro.uiowa.edu/esploro/outputs/journalArticle/Analyst-Forecast-Revisions-and-Market-Price/9984380448602771); [working paper](https://iro.uiowa.edu/esploro/outputs/workingPaper/Analyst-Forecast-Revisions-and-Market-Price/9984380706502771)
- A later study finds the post-revision drift is mitigated when coverage is large and the forecast comes from a celebrity analyst, but the celebrity effect disappears in a later sample period. — [UNINE 2014](https://unine.ch/iaf/wp-content/uploads/sites/38/UNINE_IAF_DAR2014_hilary_add.pdf)
- MSCI: firms with upward-revised earnings *and* upgraded ratings tended to outperform the market, but "historically these firms have been rare gems". — [MSCI Quick Take](https://www.msci.com/zh/research-and-insights/quick-take/equity-analysts-get-sentiment)

**Zacks Rank (practitioner implementation)**
- Zacks Rank factors:
  - Agreement: the extent to which analysts revise in the same direction.
  - Magnitude: the size of the recent change in the consensus for the current *and next* fiscal year.
  - Upside: Zacks' "most accurate estimate" compared with the consensus.
  - Surprise: EPS surprises in recent quarters.

  Raw scores are recomputed nightly and stocks are sorted into five groups, from #1 Strong Buy to #5 Strong Sell. — [Zacks via Nasdaq](https://www.nasdaq.com/articles/zacks-rank-explained-how-find-strong-buy-computer-and-technology-stocks-7); [Zacks](https://www.zacks.com/stock/news/2170174/the-zacks-rank-explained-how-to-find-strong-buy-computer-and-technology-stocks)
- Rank #1 is the "top 5%". Zacks says the rating is most effective over a 1 to 3 month holding horizon. — [Zacks Pro page](https://go.zackspro.com/l/492661/2023-03-14/4rdk34); [Fidelity research-firm page](https://fidelity.com/trading/research-firms/zacks-investment-research)
- Zacks' self-reported performance: the #1 Rank List "has more than doubled the S&P 500 since 1988", and a syndicated article claims #1 stocks beat the market in 26 of the last 32 years with an average annual return of +25.41%. These are unaudited marketing figures and are not stated net of costs. — [Zacks via Nasdaq](https://www.nasdaq.com/articles/zacks-rank-explained-how-find-strong-buy-computer-and-technology-stocks-7)

**Europe**
- European stocks with net upward revised forecasts earn higher future returns than similar stocks (McKnight & Todd; attribution based on the abstract only). — [IDEAS](https://ideas.repec.org/a/wly/finmar/v15y2006i5p201-224.html)
- Capstaff, Paudyal & Rees study individual analysts' revisions in the UK, France and Germany and find significant returns around substantial revisions. — [Strathclyde record](https://pureportal.strath.ac.uk/en/publications/revisions-of-earnings-forecasts-and-security-returns-evidence-fro/)
- Huijgen & Plantinga build a country-level indicator for European markets and find that stock returns "rather precede than follow" revisions in earnings forecasts. — [EconPapers](https://econpapers.repec.org/RePEc:gro:rugsom:99e38)

**Baseline (estimates drift down)**
- FactSet: over the past 20 years (80 quarters), the S&P 500 bottom-up EPS estimate for a quarter fell by 4.2% on average during that quarter. This is a recurring FactSet statistic; the date of the cited post was not verified. — [FactSet Insight](https://insight.factset.com/analysts-made-larger-cuts-than-average-to-eps-estimates-for-sp-500-companies-for-q4)

**Yahoo data (live check, 2026-11-19)**
- The module `earningsTrend.trend[]` has periods `0q`, `+1q`, `0y` and `+1y`. Each period contains:
  - `epsTrend {current, 7daysAgo, 30daysAgo, 60daysAgo, 90daysAgo, epsTrendCurrency}`;
  - `epsRevisions {upLast7days, upLast30days, downLast7Days, downLast30days, downLast90days}` (note the capital D in `downLast7Days`; `downLast90days` was empty);
  - `earningsEstimate {avg, low, high, yearAgoEps, numberOfAnalysts, growth}`.

  — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=earningsTrend); the structure matches the [yahooquery docs](https://dpguthrie.github.io/yahooquery/guide/ticker/modules/). The endpoint needs a session token (crumb). — [Apify note](https://apify.com/nexgendata/earnings-estimate-revisions)
- AAPL consensus EPS (live check):

  | Period | current | 30 days ago | 90 days ago | change vs 30d / 90d | 30-day revisions up/down | analysts |
  |---|---|---|---|---|---|---|
  | `0y` | 9.429 | 9.591 | 9.553 | −1.7% / −1.3% | 7 / 23 | 40 |
  | `+1y` | 10.599 | 10.842 | 10.751 | −2.2% / −1.4% | 3 / 10 | 35 |

  — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=earningsTrend)
- Internal inconsistency in the AAPL data: for `0y`, `downLast7Days` = 21 even though the consensus *rose* over 7 days (9.4177 → 9.4294). For `+1q`, `downLast7Days` = `downLast30days` = 13. The 7-day counts look unreliable. — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=earningsTrend)
- European coverage:
  - MC.PA (LVMH, a semi-annual reporter): the quarterly rows are empty and only the annual rows are populated (18 analysts). `0y` changed −1.3% over 90 days and `+1y` −6.0%. 30-day revisions were 2 up / 11 down (`0y`) and 2 / 12 (`+1y`). `7daysAgo` equals `current`, so there was no recent update.
  - ASML.AS, SAP.DE and TTE.PA have both quarterly and annual rows (for example ASML: 7 analysts for `0q`, 24 for `0y`).

  — [Yahoo quoteSummary (MC.PA)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/MC.PA?modules=earningsTrend)

### Inferences
#### Formula (computable on the phone from `earningsTrend`)
```
For p in {0y, +1y}   (annual horizons: available for US and EU stocks; 0q/+1q only for quarterly reporters)
  skip p if earningsEstimate.numberOfAnalysts < 3 or 90daysAgo missing
  d30[p] = (current - 30daysAgo) / |30daysAgo|
  d90[p] = (current - 90daysAgo) / |90daysAgo|
  if |90daysAgo| < 0.01 * price            # P/E > ~100 or losses: % change explodes
      use (current - X) / price instead, and multiply the % thresholds below by 0.05
  n[p]       = upLast30days + downLast30days   # do NOT use the 7-day counts (inconsistent)
  breadth[p] = (upLast30days - downLast30days) / n[p]   if n[p] >= 3, else missing
M   = mean(d90[p])      # Zacks "Magnitude"; ~ CJL's change in consensus (CJL scale by price)
M30 = mean(d30[p])      # recent acceleration
B   = mean(breadth[p])  # Zacks "Agreement"
```
- The academic Chan, Jegadeesh & Lakonishok measure scales the change in consensus by *price*. Yahoo only provides lags up to 90 days, so the closest equivalent is `(current_0y − 90daysAgo_0y) / price`. That measure equals `d90 × EPS/price`, which ranks high-P/E names as less revised. For a fixed-rule app, the % version is more readable, and the price version is the guard for near-zero EPS.

#### Thresholds and points (R ∈ [−2, +2])
- **+2:** M ≥ +3%, B ≥ +0.3 and M30 ≥ 0.
- **+1:** M ≥ +1% and B ≥ 0.
- **−1:** M ≤ −1% and B ≤ 0.
- **−2:** M ≤ −4%, B ≤ −0.3 and M30 ≤ 0.
- **0:** in all other cases.
- If B is missing (fewer than 3 revisions), use M alone with thresholds of ±2% for ±1 point and ±5% for ±2 points.
- Estimates drift down on average (FactSet: −4.2% per quarter for quarterly S&P 500 estimates). A slightly negative M is therefore "normal". Consider shifting the negative thresholds down by about 0.5 point (−1% → −1.5%) once calibrated.
- Worked examples (live check data):
  - AAPL: M = −1.35%, B = −0.54, M30 = −1.96% → **R = −1**.
  - LVMH: M = −3.64%, B = −0.70 → **R = −1**, just short of the −2 cutoff at −4%.

#### Horizon
- 1 to 3 months (Zacks' own claim). The Chan, Jegadeesh & Lakonishok momentum drifts are measured over 6 to 12 months.
- Recompute daily, but let a change in the rating require the condition to hold at two consecutive monthly checks. This avoids churn around earnings dates.

#### Large caps vs small caps, US vs Europe
- Heavy coverage (AAPL has 35 to 40 analysts) means faster price adjustment (Gleason & Lee). Value-weighted, NYSE-breakpoint tests shrink effects (Hou, Xue & Zhang), and published signals decay by about 58% on average (McLean & Pontiff). For mega caps, treat falling estimates mainly as a reason *not to add* (Renforcer → Garder) rather than as a source of alpha.
- European evidence points the same way (McKnight & Todd; Capstaff et al.), but it is older (up to around 2006) and partly contradicted at the market level (Huijgen & Plantinga). Use the same formula with annual horizons only, so that US and EU scores are comparable.

#### Pitfalls
1. The 7-day revision counts are inconsistent with the `epsTrend` changes (see AAPL above). Use the 30-day counts.
2. Fiscal-year roll: `0y` switches to the next fiscal year after the year-end report (AAPL `0y` endDate is already 2027-09-30). AAPL's `30daysAgo` value (9.59) is consistent with FY2027, which suggests the lags refer to the same fiscal period. Still, store `endDate` with each snapshot and only compare like with like.
3. Many European issuers report semi-annually, so `0q`/`+1q` are empty: use the annual horizons.
4. Low coverage leads to stale values (LVMH `7daysAgo == current`). Require at least 3 analysts.
5. Near-zero or negative EPS: use price scaling (see the formula).
6. Currency: the EPS currency field (EUR or USD) may differ from the listing currency for ADRs or dual listings. Ratios are safe, but never mix EPS in one currency with a price in another.
7. Most revisions happen in the days after an earnings release, so M is dominated by the post-results reset. That is information, but it is noisy for about a week (see question 7).
8. Yahoo is unofficial: it requires a crumb, and fields can be empty or disappear (`downLast90days`). Code every rule to return 0 when an input is missing.

### Gaps
- The exact Chan, Jegadeesh & Lakonishok REV6 formula (as I recall it: the sum of monthly changes in the FY1 consensus over 6 months, each scaled by the prior month's price) and the paper's decile return spreads were not verified against the full text (the Alpha Architect summary returned 403).
- No public post-2010 study isolating the revisions effect in mega caps (S&P 100, Euro Stoxx 50) was found, and no post-2006 European study either.
- No independent audit of Zacks performance was found. The rest of the distribution (commonly cited as 15/60/15/5%) is unconfirmed (only "#1 = top 5%" was found), and the Magnitude look-back window is unknown.
- Jensen, Kelly & Pedersen theme-level results for earnings-surprise or revision factors were not retrieved.
- Yahoo: the provenance of the `earningsTrend` data, the true window of the "7-day" counts, and the behaviour of the lag values across fiscal-year rolls still need checking against stored snapshots. No sourced baseline drift exists for *annual* estimates (FactSet's 4.2% is for quarterly ones).

## 2. Post-earnings-announcement drift (Ball & Brown 1968; Bernard & Thomas 1989; Martineau 2022): how to compute the surprise, and is it still worth points?

### Takeaway
In the US, the drift after an earnings surprise has essentially disappeared since around 2006 for anything above microcap: prices now absorb the surprise on announcement day (Martineau 2022). The 2025 papers that say "PEAD is alive" depend on including microcaps. For a typical holding, the last surprise should therefore carry **0 points**. Show it for information, use repeated misses only as a warning, and let the revisions score (question 1) carry the information. [WEAKENED / essentially gone for non-microcaps.]

### Cited Findings
- PEAD (prices incorporating earnings news slowly over days or months) dates back to Ball & Brown (1968), Foster et al. (1984) and Bernard & Thomas (1989). Its persistence is usually attributed to frictions: transaction costs, arbitrage risk, illiquidity (Chordia et al. 2009) and limited attention. — [Martineau, CFR draft, p. 2](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf)
- Bernard & Thomas (1989, *Journal of Accounting Research* 27:1–36): the top-minus-bottom SUE decile earned about 4.2% over the 60 trading days after the announcement, positive in 41 of 48 quarters (1974–1985). These figures come from secondary summaries and were not verified in the original. — [EconPapers record](https://econpapers.repec.org/RePEc:bla:joares:v:27:y:1989:i::p:1-36); [Fink 2020 PEAD review (secondary)](https://static.uni-graz.at/fileadmin/sowi/Working_Paper/2020-04_Fink.pdf)
- Martineau (2022, *Critical Finance Review* 11(3–4):613–646), from the abstract: "For large stocks, PEAD have been non-existent since 2006 but has only disappeared recently for microcap stocks." — [Now Publishers](https://nowpublishers.com/article/Details/CFR-0122); [CFR PDF](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf)
- Martineau's analyst surprise:
  - Formula: `(EPS − E[EPS]) / P(t−5)`.
  - E[EPS] is the *median* of all analyst forecasts issued in the 90 days before the announcement, keeping only each analyst's latest forecast.
  - The surprise is scaled by the price five trading days before the announcement and winsorized at the 1st and 99th percentiles.

  — [CFR PDF, pp. 10–11](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf)
- Martineau's random-walk surprise is `(EPS_q − EPS_{q−4}) / P` (price at quarter end). Some papers instead scale by the standard deviation of `EPS_q − EPS_{q−4}` over the previous 4 or 8 quarters. — [CFR PDF, p. 13 and fn. 7](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf)
- Martineau's samples:
  - Compustat, 1973–2019, with 593,654 announcements;
  - I/B/E/S, 1984–2019, with 312,462 announcements;
  - 49% of the Compustat announcements have no analyst coverage, and since 2000 about 80% of those uncovered firms are microcaps.

  — [CFR PDF, pp. 10, 13](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf)
- Martineau's main results:
  - On announcement day, prices of all-but-microcap stocks are **6×** more responsive to surprises in 2016–2019 than in 1984–1990, and microcap prices **3×** more responsive.
  - Since **2006**, analyst surprises no longer positively predict 60-day post-announcement returns for all-but-microcap stocks, and since **2016** for microcaps.
  - Random-walk surprises predicted returns for all-but-microcap stocks only before 1990. For microcaps they still do, but the drift lasts no more than five days.

  — [CFR PDF, pp. 3, 5](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf)
- Microcaps (below the NYSE 20th percentile) are 3.2% of aggregate market capitalization but 60.7% of the number of stocks (citing Hou et al. 2020). Remaining PEAD evidence is driven by microcaps with a poor information environment. — [CFR PDF, p. 5](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf)
- Martineau's mechanism: liquidity providers, mostly high-frequency traders, now update *quotes* on news. Over 2011–2015, price discovery after surprises happened mostly through quote changes, even after hours (Grégoire & Martineau 2021). The UCLA brief adds that Martineau links this to decimalization (2001) and 2005 regulation that accelerated high-frequency trading. — [CFR PDF, p. 9](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf); [UCLA Anderson Review, 21 Jan 2026](https://anderson-review.ucla.edu/is-post-earnings-announcement-drift-a-thing-again)
- Typical analyst surprise size for all-but-microcap stocks, 2016–2019 (% of price): mean 0.05, 25th percentile −0.02, median 0.05, 75th percentile 0.17, standard deviation 1.36. For microcaps: median 0.05, 25th percentile −0.44, 75th percentile 0.51, standard deviation 5.18. — [CFR PDF, Table 2, p. 14](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf)
- The 2025 counter-evidence and its critique (from the UCLA brief):
  - Hirshleifer, Peng & Wang (*Review of Financial Studies* 38(3):883–937, 2025) find drift with t ≈ 14, without filtering out microcaps.
  - Dickerson, Julliard & Mueller (*Journal of Financial Economics*, in press) find "earnings drift remains a major market factor", using a factor built from announcement-window returns and again without a microcap filter.
  - Subrahmanyam (2025, SSRN 5930255) rebuilds the drift factor for February 2001 to December 2024: t = 2.18 with all stocks, but t = 1.43 excluding microcaps.

  — [UCLA Anderson Review](https://anderson-review.ucla.edu/is-post-earnings-announcement-drift-a-thing-again)
- Base rates for S&P 500 Q3 2026 results (FactSet, 13 Nov 2026, with 91% reported):
  - 82% beat their EPS estimates (5-year average 78%, 10-year average 75%).
  - The aggregate surprise is +3.1% (5-year average +7.5%, 10-year +8.0%, 15-year +6.7%, 1-year +13.8%).

  — [FactSet Earnings Insight 13 Nov 2026](https://advantage.factset.com/hubfs/Website/Resources%20Section/Research%20Desk/Earnings%20Insight/EarningsInsight_111326.pdf); [FactSet update 6 Nov 2026](https://insight.factset.com/sp-500-earnings-season-update-november-6-2026)
- Yahoo `earningsHistory.history[]` (live check) contains `epsActual`, `epsEstimate`, `epsDifference`, `surprisePercent` (a fraction: 0.0634 = +6.34%), `quarter` (epoch of the fiscal quarter end) and `period` (−4q to −1q).
  - AAPL beat in all four quarters, by +6.34%, +3.46%, +6.74% and +5.80%.
  - ASML.AS, SAP.DE and TTE.PA have four quarters of history.
  - MC.PA has none (semi-annual reporter).

  — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=earningsHistory)

### Inferences
#### Formula options (from best to worst)
1. **Analyst surprise scaled by price** (Martineau): `SUE_A = (epsActual − epsEstimate) / P(t−5)`. On the phone, store the close about five trading days before the earnings date (taken from `calendarEvents`). Failing that, use the last close before the report.
   - Sanity check on AAPL: 0.12 / 350 ≈ 0.034% of price, which matches the 2016–2019 median of 0.05%.
2. **Yahoo `surprisePercent`** = `(actual − estimate) / |estimate|`. Readable, but it explodes when the estimate is near zero and is biased upward (78% beat rate, +7.5% average surprise). If used, take the *excess* surprise: `surprisePercent − 7.5%`.
3. **Time-series SUE** (Bernard & Thomas style): `(EPS_q − EPS_{q−4}) / sd(EPS_q − EPS_{q−4} over the last 4–8 quarters)`. Yahoo supplies only four actuals, so it requires storing history. It is noisier and, for non-microcaps, only predicted returns before 1990: **skip it**.

#### Thresholds
In price terms (all-but-microcap):
- "large" surprise: |SUE_A| ≥ 0.25%, roughly 1.5× the 75th percentile;
- "exceptional" surprise: |SUE_A| ≥ 0.5%;
- a "miss": SUE_A < 0, or `surprisePercent` < 0, which happens about 20% of the time given the 78% beat rate.

#### Points (E)
- **Large/mid caps (virtually all of the user's holdings): 0 points.** Display it, for example "Dernier trimestre : +5,8 % vs consensus (moyenne S&P 500 : +7,5 %)".
- Optional warning, worth no points: 2 or more misses in the last 4 quarters triggers a "résultats décevants répétés" badge.
- **Microcaps/small caps only** (market cap below roughly the NYSE 20th percentile; a euro equivalent was not found): +1 if SUE_A ≥ 0.25% and R ≥ 0, and −1 if SUE_A ≤ −0.25% and R ≤ 0. Valid only within 60 trading days of the announcement. Even this is [WEAKENED] (microcap drift disappeared after 2016 according to Martineau).

#### Horizon
Historically about 60 trading days (Bernard & Thomas). Today it is day 0 to 1 for non-microcaps, so the information is already in the price when the app sees it.

#### Pitfalls
- A beat is the norm: never award points for "beat 4 of 4".
- Yahoo's `epsEstimate` may differ from the consensus the market actually used (whisper numbers, adjusted vs GAAP EPS).
- `surprisePercent` uses |estimate| as the denominator, so a tiny estimate inflates it.
- European semi-annual reporters have no `earningsHistory`.
- An earnings surprise also feeds into revisions, so scoring both would double-count the same news.

### Gaps
- No study of PEAD in Europe (or under IFRS after 2005) was retrieved.
- The Bernard & Thomas figures come from secondary summaries.
- No source was found for the 2026 market-cap level of the NYSE 20th percentile (the microcap cutoff), for whether misses are more informative than beats, or for the size of the post-2016 drift in small caps.

## 3. Analyst consensus: level vs changes (Womack 1996; Barber et al. 2001; Jegadeesh et al. 2004) and target prices (Brav & Lehavy 2003; Bradshaw, Brown & Huang 2013). How much weight should target upside and `recommendationMean` get, and how should their optimism be corrected?

### Takeaway
The *level* of the consensus recommendation has little or even negative value and is structurally optimistic (57.5% of S&P 500 ratings are Buy). *Changes* carry short-lived information: upgrades, downgrades and the 3-month change in the consensus. Downgrades are stronger and last longer than upgrades. Implied upside to the target price is biased upward by roughly 15 to 28 points and inaccurate: only 38% of targets are met after 12 months. Give `recommendationMean` 0 points, the change in consensus ±1, and target upside at most ±1, and only after subtracting a baseline for analysts' optimism.

### Cited Findings
**Recommendations**
- Womack (1996, *Journal of Finance* 51(1):137–167):
  - after new buy recommendations, the drift is +2.4% and short-lived;
  - after new sell recommendations, it is −9.1% and lasts about six months;
  - later papers summarize the drift as lasting up to one month for upgrades and up to six months for downgrades;
  - the overall conclusion: the *level* has little investment value, but changes are valuable for a limited time.

  — [IDEAS](https://ideas.repec.org/a/bla/jfinan/v51y1996i1p137-67.html); [SciLit abstract](https://scilit.com/publications/bc10e0cbf478f8bf31102a75550d1ac2)
- Barber, Lehavy, McNichols & Trueman (2001, *Journal of Finance* 56(2):531–563), 1986–1996 data:
  - buying the stocks with the most favourable consensus and shorting the least favourable, with daily rebalancing, yields annual abnormal *gross* returns of more than 4% (CXO reports +4.13% and −4.91% for the two legs);
  - the returns fall with less frequent rebalancing or with delays;
  - net of transaction costs, the abnormal return is not reliably above zero ("Transactions costs wipe out any gains").

  — [IDEAS](https://ideas.repec.org/a/bla/jfinan/v56y2001i2p531-563.html); [CXO](https://www.cxoadvisory.com/investing-expertise/can-the-experts-help-you-beat-the-market/); [Newswise interview](https://newswise.com/articles/can-investors-profit-from-the-prophets)
- Jegadeesh, Kim, Krische & Lee (2004, *Journal of Finance* 59(3):1083–1124):
  - analysts favour "glamour" stocks (positive momentum, high growth, high volume, relatively high valuations);
  - among stocks with unfavourable quantitative characteristics, higher consensus recommendations are associated with *worse* subsequent returns;
  - the level adds value only alongside favourable quantitative characteristics;
  - the quarterly *change* in the consensus has predictive content.

  — [EconBiz](https://www.econbiz.de/Record/analyzing-the-analysts-when-do-recommendations-add-value/10005302976); [full text (typeset)](https://typeset.io/pdf/analyzing-the-analysts-when-do-recommendations-add-value-13mhvbyj2y.pdf)
- FactSet distribution of S&P 500 ratings:
  - December 2025: 12,696 ratings, of which 57.5% Buy, 37.7% Hold and 4.8% Sell; the 5-year average Buy share is 55.5%;
  - March 2025: 58.2% Buy, 36.5% Hold, 5.3% Sell.

  — [FactSet Insight](https://insight.factset.com/where-are-analysts-most-optimistic-on-ratings-for-sp-500-companies-heading-into-2026)

**Target prices**
- Brav & Lehavy (2003, *Journal of Finance* 58(5):1933–1967), 1997–1999 data: on average the one-year-ahead target price is **28% above** the current price. The market reacts significantly to target-price revisions, both unconditionally and alongside rating and EPS revisions. Target and market prices are cointegrated (they move together over time). — [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:58:y:2003:i:5:p:1933-1967); [Duke Scholars](https://scholars.duke.edu/publication/762064)
- Bradshaw, Brown & Huang (2013, *Review of Accounting Studies* 18(4):930–955): **38%** of targets are met at the end of the 12-month horizon and **64%** at some point during it. Evidence of persistent differences in analysts' target-price skill is "statistically significant but economically weak". — [IDEAS](https://ideas.repec.org/a/spr/reaccs/v18y2013i4d10.1007_s11142-012-9216-5.html)
- A citing paper summarizes the same study as finding that target-implied returns exceed actual returns by **15%** on average, with absolute forecast errors of **45%**. This is a secondary summary and the exact citing URL is uncertain. — [Durham repository (search result)](https://durham-repository.worktribe.com/OutputFile/1239036)
- Bilinski, Lyssimachou & Walker (2013, *The Accounting Review* 88(3):825–851) cover 16 countries (the US, 12 European countries, Japan, Australia and Hong Kong) over 2002–2009. Average target accuracy varies significantly across countries, which they attribute to disclosure quality, legal origin, culture and IFRS. Mandatory IFRS adoption improved accuracy. — [Lancaster repository](https://eprints.lancs.ac.uk/id/eprint/71029)
- Da & Schaumburg (*Journal of Financial Markets*, 2008/2011): a sector-neutral strategy, rebalanced monthly, that is long the S&P 500 stocks with the largest gaps between target and actual prices and short those with the smallest earns about **2% per month** risk-adjusted. This comes from CXO's summary of the 2006 working paper, gross of costs. The relative (within-sector) ranking is informative even though the absolute level is biased. — [Kellogg listing](https://www.kellogg.northwestern.edu/academics-research/research/detail/2008/relative-valuation-and-analyst-target-price-forecasts/); [CXO](https://www.cxoadvisory.com/?p=702)
- FactSet bottom-up (index-level) implied upside for the S&P 500:
  - +7.5% (2 July 2025) — [FactSet](https://insight.factset.com/industry-analysts-project-7.5-increase-in-sp-500-price-over-the-next-12-months)
  - +11.4% (25 September 2025) and +15.5% (11 December 2025); at the end of 2024, analysts had *under*estimated the index by 2.5% — [FactSet](https://insight.factset.com/do-industry-analysts-believe-the-sp-500-will-close-above-8000-in-2026)
  - +20.4% (target 9,275.04 vs 7,704.13) in a September 2026 report — [FactSet Earnings Insight 25 Sep 2026](https://advantage.factset.com/hubfs/Website/Resources%20Section/Research%20Desk/Earnings%20Insight/EarningsInsight_092526.pdf)

**Yahoo data (live check, 2026-11-19)**
- `financialData` contains `currentPrice`, `targetHighPrice`, `targetLowPrice`, `targetMeanPrice`, `targetMedianPrice`, `recommendationMean`, `recommendationKey` and `numberOfAnalystOpinions`. — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=financialData)
- AAPL: price 350.15, mean target 345.63 (−1.3%), median 355 (+1.4%), high 425, low 250; `recommendationMean` 2.178 (labelled "buy"), 39 opinions. — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=financialData)
- Implied upside on the mean target:

  | Stock | Implied upside | `recommendationMean` |
  |---|---|---|
  | MC.PA | +25.4% | 2.0 |
  | ASML.AS | +62.7% | 1.37 |
  | SAP.DE | +30.2% | 1.55 |
  | TTE.PA | +16.2% | 1.82 |

  — [Yahoo quoteSummary (MC.PA)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/MC.PA?modules=financialData)
- `recommendationTrend.trend[]` gives counts of `strongBuy`, `buy`, `hold`, `sell` and `strongSell` for periods 0m, −1m, −2m and −3m.
  - AAPL 0m counts: 6 / 20 / 13 / 3 / 3 (45 analysts), giving a mean of **2.49** on the 1–5 scale, while `financialData.recommendationMean` = **2.18** (39 opinions).
  - MC.PA: the counts give **2.33**, while `recommendationMean` = **2.00**.
  - The two consensus fields inside Yahoo therefore disagree.

  — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=recommendationTrend,financialData)
- `upgradeDowngradeHistory.history[]` has the fields `epochGradeDate`, `firm`, `toGrade`, `fromGrade`, `action` (up / down / main / reit / init), `priceTargetAction` (Raises / Lowers / Maintains / Announces), `currentPriceTarget` and `priorPriceTarget`.
  - AAPL has 971 entries going back to 2012-09-12. Over the last 90 days there were 29: 1 up, 1 down, 18 main, 9 reit; targets: Raises 9, Lowers 7, Maintains 10.
  - Entries for European stocks: **0** for ASML.AS, SAP.DE and MC.PA, and 14 for TTE.PA (which also has a US listing).

  — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=upgradeDowngradeHistory)

### Inferences
#### `recommendationMean` and the level of the consensus → 0 points
Display it only, for example "Consensus : Achat (2,2/5, 39 analystes)". The evidence says the level is uninformative, or glamour-biased (Jegadeesh et al.; Womack). A consensus of about 2.0 to 2.5 is simply the norm (57.5% Buy). Never award points for a "Strong Buy" consensus (≤ 1.5): such stocks are typically glamour stocks.

#### Change in consensus (C ∈ [−2, +1]): use `recommendationTrend` (US and EU)
```
mean(m) = (1*strongBuy + 2*buy + 3*hold + 4*sell + 5*strongSell) / N(m)   # require N >= 5
dRec    = mean(0m) - mean(-3m)                                           # negative = improving
US add-on, last 90 days of upgradeDowngradeHistory:
  net = count(action = up) - count(action = down)   # ignore init / reit / main
```
- **+1:** dRec ≤ −0.20, or (US) net ≥ +2 with no downgrade.
- **−1:** dRec ≥ +0.20, or (US) net ≤ −2.
- **−2:** dRec ≥ +0.35 *and* (US) net ≤ −2. The asymmetry follows Womack: −9.1% over 6 months after sells vs +2.4% over 1 month after buys.
- **0:** otherwise.

A shift of 0.20 means, for example, that about 9 of 45 analysts moved one notch. Worked examples:
- AAPL: dRec = 2.49 − 2.45 = +0.03 and net = 0 → **0**.
- LVMH: dRec = 2.33 − 2.15 = +0.18 → **0** (borderline).

#### Target price (T ∈ [−1, +1]): only relative to a baseline for optimism
```
up       = targetMedianPrice / currentPrice - 1         # median is more robust than mean; require numberOfAnalystOpinions >= 5
baseline = median 'up' over a reference universe, refreshed monthly by the server
           (fallback: fixed 15%, i.e. BBH's average overestimate,
            within FactSet's 2025-26 index bottom-up range of 7.5-20%)
excess   = up - baseline
US add-on: tpBreadth = (Raises - Lowers) / (Raises + Lowers) over 30 days, if >= 4 target actions
```
- **+1:** excess ≥ +15%, R ≥ 0 and (US) tpBreadth ≥ 0.
- **−1:** excess ≤ −15% (the price is at or above the consensus target while the typical stock shows about 15% upside), or (US) tpBreadth ≤ −0.5 with R ≤ 0.
- **0:** otherwise.
- Worked example, AAPL: up = +1.4%, excess = −13.6% → 0, a near miss. Using the *mean* target (−1.3%), excess = −16.3% → −1. This illustrates how sensitive the score is, which is one more reason for the small weight.

#### Optimism correction
- Historical average implied upside: about 28% (Brav & Lehavy, 1997–1999). The overestimate relative to realized returns is about 15% (Bradshaw, Brown & Huang). The current index-level figure is 7.5% to 20% (FactSet).
- Subtract a baseline, and preferably compare against sector peers (Da & Schaumburg): the user holds too few stocks for cross-sectional ranking, so the Supabase function should compute the baseline over a reference list of large caps (for example the components of the S&P 500 and Euro Stoxx 50).
- Report target dispersion `(targetHigh − targetLow) / targetMedian` as an uncertainty badge only. Above about 0.6, show "consensus fragile".

#### Pitfalls
- Targets lag prices (they are cointegrated): a huge upside often just follows a price crash (ASML +63% would need checking).
- Yahoo's two consensus fields disagree. Use one consistently: `recommendationTrend` is the better choice because it supports the change computation.
- US-only coverage of `upgradeDowngradeHistory`.
- "Hold" functions as a soft sell (95% of ratings are not Sell).
- Targets can be stale or in a different currency for dual listings.
- Barber et al.: profits need fast reaction and disappear net of costs, which supports small weights.

### Gaps
- Not gathered: post-2002 evidence (after the Global Settlement and NASD Rule 2711), Engelberg, McLean & Pontiff (2020) on analysts vs anomalies, Dechow & You (2020) on target-implied returns, and Europe-specific evidence on recommendation changes.
- No source gives a "shrink" coefficient to turn target upside into an expected return.
- The difference between Yahoo's `recommendationMean` and `recommendationTrend` (perhaps different providers or windows) is unexplained.
- Da & Schaumburg's exact construction and sample were not verified (only a summary of the 2006 working paper).

## 4. Short interest (Asquith, Pathak & Ritter 2005; Boehmer, Huszar & Jordan 2010; Hong et al. 2016 days-to-cover): which thresholds matter for large caps?

### Takeaway
High short interest predicts underperformance, strongly in equal-weighted portfolios but only weakly and insignificantly in value-weighted ones. Days-to-cover is a better predictor than the short ratio. Mega caps rarely have short interest above 2 to 3% of float, so for them the signal mostly sits at zero. It should be a penalty for high values only (US only: Yahoo has no short-interest data for European stocks), with a heavier penalty when institutional ownership is also low.

### Cited Findings
- Asquith, Pathak & Ritter (2005, *Journal of Financial Economics* 78:243–276), 1988–2002: stocks in the top percentile of short interest *and* the lowest third of institutional ownership (a proxy for short-sale constraints) underperform by **2.15% per month equal-weighted** but only **0.39% per month value-weighted (not significant)**. — [Ritter's PDF](https://site.warrington.ufl.edu/ritter/files/2015/04/Short-interest-institutional-ownership-and-stock-returns-2005-08.pdf); [NBER WP record](https://ideas.repec.org/p/nbr/nberwo/10434.html)
- Boehmer, Huszar & Jordan (2010, *Journal of Financial Economics* 96(1):80–97), 1988–2005, NYSE, AMEX and NASDAQ:
  - lightly shorted portfolios (1st, 5th and 10th percentiles) earn about **+1.3 to 1.4% per month** four-factor alpha;
  - the most heavily shorted portfolio (99th percentile) earns about **−1.2% per month**;
  - heavily *traded* stocks with low short interest show significant positive abnormal returns;
  - the effect persists for at least six months and is robust to subperiods.

  — [IDEAS](https://ideas.repec.org/a/eee/jfinec/v96y2010i1p80-97.html); [Alpha Architect](https://alphaarchitect.com/the-good-news-in-short-interest/)
- Hong, Li, Ni, Scheinkman & Yan (NBER w21166, 2015/2016), 1988–2012: days-to-cover, defined as `short ratio / average daily share turnover`, predicts returns better than the short ratio, with a long-short return of about **1.2% per month**. It beat the short ratio in 20 of 25 years (CXO; gross of trading and shorting costs). — [NBER](https://www.nber.org/papers/w21166); [SMU version](https://core.ac.uk/download/132698382.pdf); [CXO](https://www.cxoadvisory.com/short-selling/days-to-cover-short-interest-as-a-stock-return-predictor)
- Large-cap levels:
  - Goldman put short interest for the median S&P 500 stock at about **3% of market cap** in May 2026, the highest since 2011. The exact article carrying this figure was not identified with certainty among the two below.
  - The median was **1.8%** in 2020.
  - Hedge-fund short interest in small caps is about double that in large caps.

  — [Investing.com (Goldman)](https://ng.investing.com/news/stock-market-news/sp-500-short-positions-create-dangerous-cocktail-for-squeeze-risk-goldman-says-93CH-2168639); [Hedgeweek](https://hedgeweek.com/news/short-sellers-build-record-bearish-positions-in-us-equities); [Business Insider 2020](https://www.businessinsider.nl/stock-market-outlook-investors-most-bullish-years-short-interest-2020-8); [HedgeFundAlpha](https://hedgefundalpha.com/news/hedge-fund-small-cap-short-interest-is-double-that-of-large-caps-goldman-sachs/)
- EU regime (Short Selling Regulation):
  - net short positions must be notified to the national regulator from **0.1%** of issued capital (lowered from 0.2% by Delegated Regulation 2022/27, in force 31 January 2022) and at every further 0.1% step;
  - only positions of **0.5% or more** are published;
  - the UK has a separate regime run by the FCA.

  — [AMF](https://www.amf-france.org/en/news-publications/depth/short-selling); [ESMA SSR Article 6](https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/ssr/article-6-public-disclosure-significant-net); [Akin Gump](https://www.akingump.com/en/insights/alerts/eu-new-net-short-position-disclosure-threshold-at-01esma-confirms-disclosure-of-existing-positions-required); [FCA](https://www.fca.org.uk/markets/short-selling/notification-and-disclosure-net-short-positions)
- Jank, Roling & Smajlbegovic (2021, *Journal of Financial Economics* 139(1):209–233), using German data under the EU regime:
  - short positions bunch just below the disclosure threshold, and some investors never disclose;
  - when the constraint is potentially binding, stocks later show **−1.0 to −1.4% per month** abnormal returns (accepted-version figure);
  - transparency rules can distort prices.

  — [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:139:y:2021:i:1:p:209-233); [NBER conference draft](https://conference.nber.org/conf_papers/f89902.pdf)
- Yahoo `defaultKeyStatistics` (live check):
  - AAPL: `shortPercentOfFloat` 0.01 (rounded; `sharesShort` 144.8M ÷ `floatShares` 14.51B ≈ 1.0%), `shortRatio` 3.59 days, `sharesShortPriorMonth` 120.8M (+20% month over month), `dateShortInterest` = 2026-10-30, so about 3 weeks old on 2026-11-19, and `sharesShortPreviousMonthDate` = 2026-09-30.
  - All short-interest fields are **empty** for MC.PA, ASML.AS, SAP.DE and TTE.PA.

  — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=defaultKeyStatistics)

### Inferences
#### Formula (US only)
```
f   = shortPercentOfFloat     # fraction
dtc = shortRatio              # days = shares short / average daily volume (equivalent to Hong et al.'s days-to-cover)
chg = sharesShort / sharesShortPriorMonth - 1
age = today - dateShortInterest
io  = heldPercentInstitutions
```

#### Points (SI ∈ [−2, 0])
- **−2:** f ≥ 10% or dtc ≥ 8.
- **−1:** f ≥ 5% or dtc ≥ 5. The 5% cutoff is roughly 1.7 to 2.5 times the S&P 500 median of 2 to 3%; percentile calibration was not available.
- **Extra −1, capped at −2:** f ≥ 5% and io < 30%. This is the short-sale-constrained case in Asquith, Pathak & Ritter, where the effect is strongest.
- **0:** otherwise.
- No bonus for *low* short interest: Boehmer et al.'s +1.3%/month comes from equal-weighted portfolios, and almost every mega cap sits at about 1% of float, so a bonus would be a constant offset. At most, allow +0.5 for small caps with f < 1% and high turnover.
- chg > +50% with f ≥ 3% → a "hausse des ventes à découvert" flag, with no points (no evidence on changes was gathered).

#### Horizon
1 to 6 months (Boehmer et al. find persistence of at least 6 months).

#### Europe
Yahoo returns nothing, so score 0, which is neutral and not a penalty. A possible later extension: the Edge Function could read the public net-short registers (ESMA, AMF, BaFin, etc.) and sum the disclosed positions of 0.5% or more. A total of 2% or more of capital would give −1. This is my inference: Jank et al. show disclosed positions are only the visible part.

#### Pitfalls
- The data are published twice a month and with a lag (about 3 weeks observed).
- Yahoo rounds `shortPercentOfFloat` to 2 decimals: recompute it as `sharesShort / floatShares`.
- Float definitions vary.
- Shorts tied to convertible arbitrage, merger arbitrage or hedging are not bearish bets.
- Squeezes make very high short interest dangerous in *both* directions.
- The value-weighted effect is weak (0.39%/month, not significant), so keep the weight small for mega caps.

### Gaps
Not found:
- post-2012 evidence of the short-interest effect among large caps;
- the S&P 500 percentile thresholds for 5% and 10% of float;
- FINRA's exact publication schedule (from FINRA directly);
- how Yahoo computes float;
- evidence on aggregating the public EU registers;
- Desai et al. (2002) and Rapach, Ringgenberg & Zhou (2016) (not searched).

## 5. Insider trading (Lakonishok & Lee 2001; Cohen, Malloy & Pomorski 2012 "routine vs opportunistic"): what is computable from Yahoo, and is it useful for mega caps?

### Takeaway
Insider *purchases* carry the information, concentrated in small firms. Sales carry little, and "opportunistic" (non-routine) trades earn about 82 bp/month while routine trades earn about zero. For mega caps, open-market purchases are rare (AAPL had none in 2 years) and sales are mostly planned or compensation-related. So the signal is a rare +1 bonus, with 0 points for sales. Yahoo provides this data only for US-listed stocks, and its `netSharePurchaseActivity` "buys" are *not* open-market purchases.

### Cited Findings
- Lakonishok & Lee (2001, *Review of Financial Studies* 14(1):79–111):
  - the information comes from insider purchases, while sales "appear to have no predictive ability";
  - the predictive power is driven by smaller firms;
  - after controlling for market-to-book and size, insider trades in most firms do not predict long-run returns;
  - insiders as a group are contrarian.

  — [IDEAS](https://ideas.repec.org/a/oup/rfinst/v14y2001i1p79-111.html)
- Secondary summaries of Lakonishok & Lee report that heavy-buying firms beat heavy-selling firms by 7.8% over 12 months, or 4.8% after controlling for size and book-to-market. At the market level, the top quintile of the purchase ratio was followed by 21.2% in 12 months versus 8.1% for the bottom quintile. These figures were not verified in the paper. — [Insider Monkey](https://insidermonkey.com/blog/insider-trading-returns-calculated-by-josef-lakonishok-and-inmoo-lee-546); [IBKR Campus](https://www.interactivebrokers.com/campus/traders-insight/securities/stocks/what-corporate-insider-buying-can-tell-investors-evidence-from-academic-research/)
- Cohen, Malloy & Pomorski (2012, *Journal of Finance* 67(3):1009–1043):
  - "opportunistic" insiders have no discernible pattern in the timing of their past trades;
  - a portfolio built only on opportunistic trades earns value-weighted abnormal returns of about **82 bp per month**, while routine trades earn about zero;
  - opportunistic trades predict future firm news and events;
  - in regressions, the predictive power of opportunistic trades exceeds that of routine trades by about 158 bp per month.

  — [NBER Digest](https://www.nber.org/digest/apr11/decoding-inside-information); [Harvard Law Forum](https://corpgov.law.harvard.edu/2012/02/03/decoding-inside-information); [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:67:y:2012:i:3:p:1009-1043)
- SEC Rule 10b5-1 amendments (adopted December 2022):
  - officers and directors face a cooling-off period of 90 days, or until 2 business days after the next quarterly results, capped at 120 days;
  - other insiders face 30 days;
  - Forms 4 and 5 now carry a mandatory checkbox showing whether a trade was made under a 10b5-1 plan, for filings from **1 April 2023**;
  - overlapping plans are restricted, and gifts must be reported on Form 4.

  — [MoFo](https://www.mofo.com/resources/insights/221222-us-sec-adopts-amendments-to-rule-10b5-1); [HSF Kramer](https://www.hsfkramer.com/it/insights/2022-12/sec-adopts-new-conditions-and-disclosures-regarding-10b5-1-plans); [Greenberg Traurig](https://www.gtlaw.com/ar/insights/2023/1/sec-adopts-final-amendments-to-rule-10b5-1-and-new-disclosure-requirements)
- EU MAR Article 19 (managers' transactions):
  - managers must notify transactions within **3 business days**, and the issuer publishes them within 2 business days;
  - the annual threshold rose from **€5,000 to €20,000** under the Listing Act, and national regulators may set it between €10,000 and €50,000;
  - transactions are summed without netting;
  - effective date: 4 December 2024 according to the Finnish regulator, but **June 2026** according to Insiderscreener (the sources conflict).

  — [Finanssivalvonta](https://finanssivalvonta.fi/en/regulation/regulatory-framework/market-abuse-regulation/managers-transactions/); [PwC](https://blogs.pwc.de/de/german-tax-and-legal-news/article/255382/new-reporting-threshold-for-directors-dealings-in-article-19-of-the-market-abuse-regulation/); [William Fry](https://www.williamfry.com/knowledge/managers-and-issuers-obligations-to-disclose-transactions-under-market-abuse-regulation/); [Insiderscreener](https://www.insiderscreener.com/faq/insider-trading/how-insider-trading-disclosure-works-in-europe)
- European evidence:
  - Germany (Betzer & Theissen 2009, *European Financial Management* 15(2):402–429): 20-day cumulative abnormal returns of **+3.60%** after purchases and **−3.54%** after sales; trades made before earnings announcements have a larger price impact. — [EconPapers](https://econpapers.repec.org/RePEc:bla:eufman:v:15:y:2009:i:2:p:402-429)
  - Germany, 2,474 trades in 2002–2004: +1.46% / −1.87% at 10 days and +1.99% / −3.12% at 20 days after the *reporting* of purchases / sales; the authors conclude that outsiders "will hardly be able to profit from mimicking". The attribution of this study to the URL is approximate. — [TUM CEFS working paper](https://www.fa.mgt.tum.de/fileadmin/w00chf/cefs/Working_Paper/200804_cefs_wp.pdf)
  - A Dutch study finds purchase portfolios earn about **+50 bp per month**, sales earn nothing abnormal, and European results are "less pronounced". The attribution is approximate. — [VBA Journal](https://cfavba.nl/uploads/2003/Winter%202003/02/02.pdf)
- Yahoo data (live check):
  - `netSharePurchaseActivity` (AAPL) covers the period "6m" and contains `buyInfoCount` 12, `buyInfoShares` 888,588, `sellInfoCount` 20, `sellInfoShares` 429,368, `netInfoCount` 32 (= buys + sells), `netInfoShares` 459,220 (= buys − sells), `netPercentInsiderShares` 0.002, `totalInsiderShares` 245.3M, `netInstSharesBuying` and `netInstBuyingPercent` (−0.143).
  - `insiderTransactions` fields: `shares`, `value`, `filerName`, `filerRelation`, `transactionText`, `moneyText`, `startDate`, `ownership`, `filerUrl`. There is **no 10b5-1 flag**.
  - The AAPL list has 87 rows from 2024-12-16 to 2026-11-16: "Sale" 39, "Stock Gift" 7, empty text 41, and **0 purchases**.
  - For MC.PA, ASML.AS and SAP.DE there are no transactions and all `netSharePurchaseActivity` counts are 0. TTE.PA has 3 rows.

  — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=netSharePurchaseActivity,insiderTransactions)

### Inferences
#### What is computable (US only)
```
window = last 6 months of insiderTransactions
openBuys = rows where transactionText starts with "Purchase"      # string to verify: no purchase seen in the AAPL sample
sales    = rows where transactionText starts with "Sale"
ignore     "Stock Gift", empty text (grants / vesting / withholding / option exercises)
NPR (Lakonishok & Lee) = (#openBuys - #sales) / (#openBuys + #sales)   # for display only; sales are uninformative
CMP-lite opportunistic filter:
  a buy is "routine" if the same filerName also bought in the same calendar month in each earlier year
  available (Yahoo gives ~2 years; the published rule uses 3 years). Otherwise it is "opportunistic".
```
- Do **not** use `netSharePurchaseActivity.buyInfoCount` as a purchase count. AAPL shows 12 "buys" while its transaction list has no purchase at all, so the "buys" must include grants, vesting or exercises. I infer this from the mismatch.

#### Points (I ∈ [0, +2])
- **+1 (large and mega caps):** at least one opportunistic open-market purchase in the last 6 months by an officer or director (`filerRelation`) with `value` ≥ $100k, or purchases by at least 2 distinct insiders.
- **+2 (small caps only):** the same condition, given that the effect is concentrated in small firms (Lakonishok & Lee).
- **Sales: 0.** They are uninformative on average and, in mega caps, mostly planned or compensation-driven. Do not create a negative rule without a source: none was found for cluster-sale thresholds.

#### Horizon
6 to 12 months (Lakonishok & Lee use 12-month returns). Cohen, Malloy & Pomorski find monthly abnormal returns.

#### Mega caps
The rule will almost never fire (AAPL: 0 purchases in 2 years). That is fine: when it does fire, a rare purchase is the informative event.

#### Europe
Yahoo has nothing, so score 0. A future source would be the regulators' MAR Article 19 declarations (AMF, BaFin), which have the €20k threshold and a 3-business-day lag. European evidence shows sizeable short-window abnormal returns after both purchases and sales (Germany), but also that outsiders profit little after reporting delays.

#### Pitfalls
- No 10b5-1 flag in Yahoo: only SEC EDGAR Form 4 XML (since April 2023) has it.
- Yahoo gives about 2 years of history, while the Cohen, Malloy & Pomorski routine test needs 3. The app should accumulate transactions in Supabase.
- Gifts and option exercises can look like trades.
- Prices are quoted as ranges ("352.26 – 353.43").
- Data on foreign issuers is sparse.

### Gaps
- Cohen, Malloy & Pomorski's exact routine rule (as I recall: trading in the same calendar month in each of the 3 preceding years) was not verified from the paper text in this session; the summaries only say "no discernible pattern".
- The Yahoo wording for open-market purchases was not observed.
- No source was found for:
  - cluster-buying thresholds;
  - post-2010 evidence on insider purchases in large caps;
  - France-specific (AMF) studies;
  - whether foreign private issuers' insiders appear in Yahoo.
- The effective date of the Listing Act threshold is contested (December 2024 vs June 2026).

## 6. Institutional ownership changes and crowding: is there a useful, computable signal?

### Takeaway
No robust, computable signal is available from Yahoo. Changes in breadth of ownership (number of funds holding a stock) predicted returns in 1979–1998, but a longer sample did not confirm this on average, and Yahoo provides only the *level* of institutional ownership plus an unclear "net institutional buying" figure. Give **0 points**. Use the institutional-ownership level only to strengthen the short-interest penalty (question 4).

### Cited Findings
- Chen, Hong & Stein (2002, *Journal of Financial Economics* 66(2–3):171–205), mutual-fund holdings 1979–1998: stocks in the lowest decile of change in breadth over the prior quarter underperform the top decile by **6.38%** over 12 months, or **4.95%** after adjusting for size, book-to-market and momentum. The mechanism: low breadth means short-sale constraints bind and prices are high relative to fundamentals. — [NBER w8151](https://www.nber.org/papers/w8151); [CFA Digest](https://rpc.cfainstitute.org/-/media/documents/article/cfa-digest/2003/dig-v33-n2-1276-pdf.pdf)
- Later challenges (from secondary summaries): Nagel (2005), with a sample extended by 5 years, found no average relationship between changes in mutual-fund breadth and returns. Hardouvelis, Karalas & Vayanos (2021) find the relationship holds for large stocks but reverses for small ones. The attributions to these URLs are approximate. — [CEPR DP16029](https://repec.cepr.org/repec/cpr/ceprdp/DP16029.pdf); [Choi, Jin & Yan (NYU Stern)](https://www.stern.nyu.edu/sites/default/files/assets/documents/uat_024406.pdf)
- Asquith, Pathak & Ritter use institutional ownership as a proxy for the supply of lendable shares: high short interest combined with low ownership defines constrained stocks. — [Ritter's PDF](https://site.warrington.ufl.edu/ritter/files/2015/04/Short-interest-institutional-ownership-and-stock-returns-2005-08.pdf)
- Yahoo data (live check):
  - `heldPercentInstitutions`: AAPL 0.665, MC.PA 0.182, ASML.AS 0.479, SAP.DE 0.368, TTE.PA 0.574;
  - `heldPercentInsiders`: AAPL 0.017, MC.PA 0.503;
  - `netSharePurchaseActivity.netInstBuyingPercent`: AAPL −0.143, MC.PA −0.082 (definition undocumented).

  — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=defaultKeyStatistics,netSharePurchaseActivity)

### Inferences
- **IO = 0 points.** Display `heldPercentInstitutions` and `heldPercentInsiders`. The latter is useful context for European family-controlled firms (LVMH insiders hold 50%), as a measure of float and alignment rather than a timing signal.
- The only place IO enters is the short-interest penalty in question 4 (f ≥ 5% and io < 30%).
- Crowding is not computable from Yahoo; it would need 13F aggregates by holder type, or hedge-fund concentration measures.
- Do not use `netInstBuyingPercent`: its meaning is unknown, and AAPL's −14% in one period looks implausible.
- If the app stores quarterly snapshots of `heldPercentInstitutions`, a quarter-on-quarter change could be *displayed*. The evidence (breadth, not percentage held) does not support points.

### Gaps
- Not covered:
  - the full Nagel (2005) and Hardouvelis et al. results;
  - any post-2010 study of changes in institutional ownership as a predictor;
  - an accessible crowding measure;
  - the meaning and source of Yahoo's `netInstSharesBuying` and `netInstBuyingPercent`;
  - the 13F filing lag (45 days after quarter end, unsourced here).

## 7. Earnings date proximity (calendarEvents): should the rating warn when results are imminent?

### Takeaway
Yes, as a **warning flag, not points**. Idiosyncratic volatility peaks around announcements, and large stocks now price earnings news almost entirely on the day itself, so a rating change based on estimates days before results is fragile and is overturned by the release. In the days just after it, estimates and revision counts are being reset. Average returns are positive around scheduled announcements (the "earnings announcement premium"), but the effect is small, contested and not worth points.

### Cited Findings
- Barber, De George, Lehavy & Trueman (2013, *Journal of Financial Economics* 108(1):118–138): the earnings announcement premium exists around the globe. It is strongest in countries where idiosyncratic volatility rises most around announcements. Of 20 countries with enough data, 9 show a significantly positive premium. The working paper (46 countries) instead pointed to increased attention rather than risk, so the drivers are contested. — [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:108:y:2013:i:1:p:118-138); [LBS](https://www.london.edu/faculty-and-research/academic-research/t/the-earnings-announcement-premium-around-the-globe)
- Frazzini & Lamont (NBER w13090, 2007), CRSP data for 1972–2004: "on average, stock prices rise around scheduled earnings announcement dates", most for stocks with high past announcement-period volume. A secondary source reports 7 to 18% annualized for a monthly strategy, not verified. A later paper is titled "The Disappearing Earnings Announcement Premium" (not read). — [NBER](https://www.nber.org/papers/w13090); [NBER Digest](https://www.nber.org/digest/mar08/stocks-rise-around-earnings-announcements); [IIMB 2020](https://www.iimb.ac.in/ARC2020/Papers/The_Disappearing_Earnings_Announcement_Premium.pdf)
- For all-but-microcap stocks, price discovery now happens on the announcement day: announcement-date prices "are now martingale". — [Martineau, CFR draft, p. 6](https://cfr.ivo-welch.info/published/papers/martineau2021rest.pdf)
- German insider trades placed before earnings announcements have a larger price impact. — [Betzer & Theissen 2009](https://econpapers.repec.org/RePEc:bla:eufman:v:15:y:2009:i:2:p:402-429)
- Yahoo `calendarEvents.earnings` (live check):
  - fields: `earningsDate[]`, `earningsCallDate[]`, `isEarningsDateEstimate`, `earningsAverage`, `earningsLow`, `earningsHigh` and `revenueAverage`/`revenueLow`/`revenueHigh`;
  - AAPL: the next `earningsDate` is about 2027-01-28, with `isEarningsDateEstimate = true`;
  - ASML.AS (2026-10-14), SAP.DE (2026-10-21) and TTE.PA (2026-10-29) all show the **last, past** report date;
  - MC.PA's list is empty.

  — [Yahoo quoteSummary (AAPL)](https://query2.finance.yahoo.com/v10/finance/quoteSummary/AAPL?modules=calendarEvents)

### Inferences
#### Warning rule
```
next = first earningsDate[] strictly after today      # EU values are often the PAST date -> ignore those
if next exists and 0 <= next - today <= 10 calendar days:
    badge "Résultats le JJ/MM" (+ "date estimée" if isEarningsDateEstimate)
    freeze any rating change driven only by sentiment signals (no new Acheter/Renforcer/Vendre on R, C, T alone)
if the last report was 0-5 trading days ago:
    badge "Estimations en cours de mise à jour"; act on R only after the 30-day counts settle
```
- No points for the announcement premium: the effect is small, its causes are disputed and it may be fading.

#### Cross-signal synthesis: proposed sentiment sub-score (applies to questions 1 to 7)

| Signal | Yahoo fields | US | EU on Yahoo | Points | Horizon | Evidence (my grading) |
|---|---|---|---|---|---|---|
| R: EPS revisions | `earningsTrend` 0y/+1y (`epsTrend`, 30-day revisions) | yes | yes (annual) | −2..+2 | 1–3 months | robust historically, [WEAKENED] for large caps |
| C: change in recommendations | `recommendationTrend` (+ `upgradeDowngradeHistory` US) | yes | yes (trend only) | −2..+1 | 1–6 months | moderate; downgrades stronger |
| T: target vs baseline | `financialData` target median, price (+ target actions US) | yes | yes | −1..+1 | ≤12 months | weak (biased, inaccurate) |
| E: earnings surprise | `earningsHistory` | yes | quarterly reporters only | 0 (small caps ±1) | 0–60 days | [WEAKENED], gone for non-microcaps since ~2006 |
| SI: short interest | `defaultKeyStatistics` | yes | no (score 0) | −2..0 | 1–6 months | strong equal-weighted, weak value-weighted |
| I: insiders | `insiderTransactions` (open-market purchases) | yes | no (score 0) | 0..+1 (+2 small caps) | 6–12 months | purchases yes (small firms), sales no |
| IO: institutions | `heldPercentInstitutions` | display | display | 0 | n/a | weak or contested |
| Earnings date | `calendarEvents` | flag | often missing or past | flag | n/a | n/a |

- **S = R + C + T + E + SI + I.** The range is about −8 to +6 in the US and −5 to +4 in Europe, where only R, C, T and sometimes E are available.
- **Mapping to the 5-level rating (sentiment as a tilt, never the sole driver):**
  - S ≥ +3 (US) or ≥ +2 (EU) → one notch up, at most to **Renforcer**. Never Acheter on sentiment alone.
  - S ≤ −3 (US) or ≤ −2 (EU) → one notch down, at most to **Alléger**. **Vendre** requires a valuation or fundamental trigger from the other pillars.
  - Otherwise, no change.
  - Freeze the tilt when the earnings-date flag is active.

  Reasons for this design:
  - the signals' horizons (1 to 6 months) are short compared with long-term holdings;
  - effects are weaker in mega caps;
  - the thresholds are uncalibrated.
- **Worked examples (live check, 2026-11-19):**
  - AAPL: R −1, C 0, T 0 (median target) or −1 (mean target), E 0, SI 0 (1% of float, 3.6 days to cover), I 0 → S = −1 or −2 → **no tilt**.
  - LVMH: R −1, C 0 (dRec +0.18), T 0 (+25% minus a 15% baseline = +10%), E/SI/I unavailable → S = −1 → **no tilt**.
- **Calibration:** the thresholds above are absolute stand-ins for the decile sorts in the papers. The Supabase function should store daily Yahoo snapshots, both for the user's holdings and for a reference list of large caps. That allows (a) recalibrating the thresholds to percentiles (for example top/bottom 20%) and (b) checking forward 1/3/6-month returns before trusting the points.

### Gaps
- Not found:
  - the typical absolute 1-day earnings move for large caps (needed to size the warning);
  - whether the earnings announcement premium survives after 2010 (the "disappearing" paper was not read);
  - a reliable source for next earnings dates of European stocks (Yahoo often returns the past date or nothing);
  - any backtest of the proposed composite.
- The point values and thresholds in this file are design proposals derived from the cited effect sizes. They have not been estimated or tested.
