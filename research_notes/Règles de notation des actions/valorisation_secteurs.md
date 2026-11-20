# Valuation signals and sector-relative thresholds for rating individual stocks (Acheter / Renforcer / Garder / Alléger / Vendre)

Research date: 2026-11-19. "Damodaran Jan 2026" means the NYU Stern industry datasets of the January 2026 update (US PE file stamped 2026-01-05; the data index says "Data of last full update: January 9, 2026"; company figures are trailing 12 months through Q3 2025). All Damodaran figures below were read by the researcher directly from the .xls files, not from secondary summaries. "Computed" means the researcher derived the number from the cited data.

---

## Q1. Which valuation ratio best predicts returns (B/M, E/P, EV/EBIT, EV/EBITDA, FCF yield, sales yield, composite)? How has value behaved since 2007, especially for large-cap growth/tech?

### Takeaway
In US horse races, enterprise-value operating yields (EBITDA/EV, EBIT/EV) and FCF/EV beat P/E and book-to-market. A composite of several ratios is more consistent than any single one, but only slightly better than the best single ratio. The book-to-market (HML) premium has been **negative for US large caps since 2007**: big value minus big growth returned −2.9 %/yr from Jan 2007 to Sep 2026 (computed from Ken French data). So valuation should be one moderate pillar of the rating, measured with earnings and cash-flow yields, never with book value.

### Cited Findings
**Exact formulas (as used by the sources)**
- Damodaran: Enterprise Value = Market capitalisation + Total debt − Cash. EV/EBITDA, EV/EBIT and EV/EBIT(1−t) are aggregate EV divided by aggregate EBITDA, EBIT or after-tax EBIT across the firms in the group. — [Damodaran vebitda.xls, "Variables & FAQ" sheet](https://pages.stern.nyu.edu/~adamodar/pc/datasets/vebitda.xls)
- Damodaran: PEG = PE ÷ expected 5-year EPS growth (in %). Forward PE = price ÷ expected EPS for the next four quarters. — [Damodaran pedata.xls, FAQ sheet](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls)
- Gray & Vogel tested E/M (earnings/market cap), EBITDA/TEV, FCF/TEV, GP/TEV (gross profit/total enterprise value) and B/M (book/market). — [CXO Advisory summary of Gray & Vogel](https://www.cxoadvisory.com/fundamental-valuation/40-year-valuation-ratio-horse-race/)
- Greenblatt earnings yield = EBIT / Enterprise Value; return on capital = EBIT / (Net Working Capital + Net Fixed Assets). — [Nasdaq, "Greenblatt's Magic Formula"](https://www.nasdaq.com/articles/greenblatts-magic-formula-quite-simple-far-easy-2014-07-15); [Validea, Greenblatt](https://www.validea.com/joel-greenblatt)
- Net payout yield = (dividends + repurchases − equity issuance) / market value. — [Boudoukh, Michaely, Richardson & Roberts, NBER w10651](https://www.nber.org/papers/w10651)

**Horse races between ratios**
- Gray & Vogel, "Analyzing Valuation Measures: A Performance Horse Race over the Past 40 Years" (Journal of Portfolio Management, Fall 2012). Setup: NYSE stocks, July 1971 to Dec 2010; financials, utilities and the smallest 10 % excluded; at least 8 years of history; equal-weighted; rebuilt each 30 June with at least a 3-month reporting lag. Results for the cheapest 20 %, average annual gross return:
  - EBITDA/TEV: **17.7 %**, three-factor alpha **2.9 %** (the strongest).
  - FCF/TEV: 16.6 % (significant alpha).
  - GP/TEV: 16.5 % (significant alpha).
  - E/M: 15.2 % (no alpha).
  - B/M: 15.0 % (no alpha).
  - Cheap-minus-expensive spreads ranged from 9.7 % (EBITDA/TEV) down to 5.8 % (E/M).
  - Earnings averaged over 2 to 8 years added little over one-year earnings.
  - All returns are gross of costs, and CXO warns of data-snooping bias.
  — [CXO Advisory](https://www.cxoadvisory.com/fundamental-valuation/40-year-valuation-ratio-horse-race/); paper hosted by [Alpha Architect (PDF)](https://alphaarchitect.com/wp-content/uploads/2022/11/AAJPMFall12AnalyzingValuationMeasures.pdf)
- Loughran & Wellman, "New Evidence on the Relation between the Enterprise Multiple and Average Stock Returns" (JFQA 46(6), Dec 2011, pp. 1629–1650). They built an enterprise-multiple (EV/EBITDA) factor following Fama-French; it earns a premium of **5.28 %/yr**. The EM effect stays significant after controlling for book-to-market. It is **strongest with value-weighted returns**, which means it holds among large firms; with equal weighting it has limited explanatory power. Walkshäusl & Lobe found the effect even stronger outside the US. — [IDEAS/RePEc](https://ideas.repec.org/a/cup/jfinqa/v46y2012i06p1629-1650_00.html); [EconPapers](https://econpapers.repec.org/RePEc:cup:jfinqa:v:46:y:2012:i:06:p:1629-1650_00)
- Gray & Carlisle, *Quantitative Value* (2012):
  - A portfolio sorted only on EBIT/TEV returned **15.95 %/yr** and beat the two-factor Magic Formula by more than 2 %/yr.
  - Among the price ratios tested, EV/EBIT had the highest Sharpe ratio and the lowest drawdown.
  - Their final model still pairs EBIT/TEV with a quality score, and they flag the strong mean reversion of return on capital.

  — [CFA Institute book review](https://blogs.cfainstitute.org/investor/2013/04/09/book-review-quantitative-value); [Novel Investor notes](https://novelinvestor.com/notes/quantitative-value-by-wesley-gray-tobias-carlisle/)
- O'Shaughnessy, *What Works on Wall Street* (4th ed.):
  - No single-factor strategy is best.
  - A composite of P/S, P/E, EBITDA/EV, FCF/EV and shareholder yield (a stock needs values for at least 3 of the 5) is more consistent. AAII reports that it beats its individual components in 85 % of cases. A blog summary gives 82 % of rolling 10-year periods from 1964 to 2009; the two figures may come from different tests.
  - A reviewer notes the composite's compound return is only about 1 %/yr above the best single ratio, which was EV/EBITDA.

  — [AAII](https://www.aaii.com/journal/article/finding-value-and-financial-strength-based-on-what-works-on-wall-street); [Value & Opportunity review](https://valueandopportunity.com/2012/05/30/book-review-oshaughnessy-what-works-on-wall-street-4th-edition)
- Asness, Moskowitz & Pedersen, "Value and Momentum Everywhere" (JF 68(3), 2013, pp. 929–985). Value and momentum premia exist in 8 markets: stocks in the US, UK, continental Europe and Japan, plus country index futures, government bonds, currencies and commodities. Value strategies are positively correlated with each other across markets. Value and momentum are negatively correlated, about −0.49 on average within an asset class according to Swedroe's summary. — [paper PDF](https://pages.stern.nyu.edu/~lpederse/papers/ValMomEverywhere.pdf); [Swedroe/ETF.com](https://www.etf.com/sections/index-investor-corner/swedroe-close-look-value-momentum)

**Value since 2007** (computed by the researcher from the Ken French Data Library monthly files `F-F_Research_Data_Factors` and `6_Portfolios_2x3`, downloaded 2026-11-19, data to Sep 2026 — [Ken French Data Library](https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html))

| Series (US, B/M sorts) | Period | Annualized (geometric) | Cumulative | Max drawdown |
|---|---|---|---|---|
| HML | Jul 1963 – Dec 2006 | **+5.38 %** | +877 % | −39.8 % |
| HML | Jan 2007 – Sep 2026 | **−2.02 %** | −33.1 % | −57.8 % |
| HML | Jan 2007 – Oct 2020 (trough) | −5.76 % | −56.0 % | −57.8 % |
| HML | Nov 2020 – Sep 2026 | +7.33 % | +51.9 % | −20.3 % |
| HML | calendar 2022 | +31.7 % | | |
| HML | Jan 2023 – Sep 2026 | −1.63 % | −6.0 % | −20.3 % |
| Big value − Big growth | Jul 1963 – Dec 2006 | **+3.63 %** | +372 % | −37.2 % |
| Big value − Big growth | Jan 2007 – Sep 2026 | **−2.93 %** | −44.4 % | −64.9 % |
| Big growth (long only) | Jan 2007 – Sep 2026 | 13.21 % | +1,059 % | −44.5 % |
| Big value (long only) | Jan 2007 – Sep 2026 | 9.81 % | +535 % | −61.8 % |

- Fama & French, "The Value Premium" (Review of Asset Pricing Studies 11(1), 2021, pp. 105–121). The large-value premium fell from 0.36 %/month (Jul 1963 – Jun 1991) to 0.05 %/month (Jul 1991 – Jun 2019). The small-value premium fell from 0.58 to 0.33. A secondary summary says the authors judge the recent shortfall to be within what chance can produce. — [IDEAS](https://ideas.repec.org/a/oup/rasset/v11y2021i1p105-121..html); [Alpha Architect summary](https://alphaarchitect.com/is-the-value-premium-smaller-than-we-thought/)
- Lev & Srivastava, "Explaining the Recent Failure of Value Investing" (Critical Finance Review, 2022), give two causes:
  - Accounting: R&D, IT and brand spending are expensed, so book value is understated. This hits glamour (growth) stocks harder and "systematically misidentifies" value. Capitalizing R&D and SG&A improves value strategies.
  - Economics: mean reversion of both value and glamour stocks slowed sharply over the prior 12 years.

  — [EconPapers](https://econpapers.repec.org/RePEc:now:jnlcfr:104.00000115); [paper PDF](https://cfr.ivo-welch.info/published/papers/lev2021explaining.pdf)

### Inferences
- For a portfolio of US large-cap tech, the best-supported primary ratio is an **EV-based operating yield**: EBIT/EV, or its inverse EV/EBIT. It is the Magic Formula earnings yield and the best ratio in Gray & Carlisle's test. EBITDA/EV is a close alternative (best in Gray & Vogel; also Loughran & Wellman's multiple). Use **FCF/EV** and **P/E** as second inputs. A 2–3 ratio composite is more robust than any single ratio.
- Prefer EBIT to EBITDA for tech. Hyperscalers and semiconductor makers carry heavy D&A from capex, so EBITDA overstates what owners earn.
- Always use GAAP figures, where stock-based compensation (SBC) is expensed. Damodaran Jan 2026 puts SBC at 7.8 % of revenue in US Software (System & Application), 14.9 % in US Software (Internet) and 5.0 % in US Semiconductors ([margin.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/margin.xls)). "Adjusted" EBITDA that excludes SBC would flatter these sectors heavily.
- Do **not** use B/M or P/B as a rating input for tech. Book value is distorted by expensed intangibles (Lev & Srivastava), and the large-cap B/M premium has been negative for almost 20 years.
- Weight valuation moderately (for example ≤ 40 % of the overall score) and pair it with momentum or quality signals. Value and momentum are negatively correlated, so combining them diversifies, and pure valuation rules would have kept telling the user to sell the large-cap growth winners of 2007–2026.

### Gaps
- The Gray & Vogel PDF and Alpha Architect pages returned HTTP 403. CAGR, Sharpe and max-drawdown values per ratio are therefore missing. An EBIT/TEV figure (14.55 % CAGR, 1964–2011) appears only in a search snippet of an Alpha Architect page and is unverified.
- No fetched primary evidence on sales yield (S/EV, P/S) as a predictor. Barbee, Mukherji & Raines (1996) was not retrieved.
- AQR's and Research Affiliates' analyses of the 2007–2020 value drawdown (value spreads, intangibles) were not retrieved. A European value premium since 2007 was not computed (Ken French has European factor files, not downloaded).

---

## Q2. How should valuation be made sector-relative (absolute P/E thresholds mislead across sectors and for high-growth companies)?

### Takeaway
Measuring valuation **within the industry** is supported by evidence, and it is needed in practice. It is supported because:
- Characteristics such as B/M are priced more precisely within industries.
- Forward-earnings multiples price stocks within about 15 %.
- Analyst target prices carry information only as within-industry rankings.

It is needed because in January 2026 the aggregate US P/E ran from 14.2 (money-center banks) to 48.8 (semiconductors). The practical method: take the ratio of the company's multiple to the Damodaran aggregate for **its industry and its region** (US or Europe), score it with symmetric bands, and fall back to the regional total market when the industry benchmark is thin or anomalous.

### Cited Findings
- Asness, Porter & Stevens, "Predicting Stock Returns Using Industry-Relative Firm Characteristics" (AQR working paper, 2000). They split each characteristic (including B/M) into a within-industry part and an across-industry part. Each variable is reliably priced within-industry, and within-industry measures give more precise estimates than the usual form. — [AQR](https://www.aqr.com/Insights/Research/Working-Paper/Predicting-Stock-Returns-Using-IndustryRelative-Firm-Characteristics)
- Liu, Nissim & Thomas, "Equity Valuation Using Multiples" (Journal of Accounting Research 40(1), 2002):
  - Multiples based on forward earnings explain stock prices well, with pricing errors within 15 % of price for much of the sample.
  - Ranking: forward earnings first, then historical earnings; cash-flow measures and book value tie for third.
  - A 2007 follow-up by the same authors found that operating cash flow or dividends beat earnings in some industries.

  — [Columbia PDF](https://business.columbia.edu/sites/default/files-efs/pubfiles/318/Equity_Valuation_Using_Multiples.pdf); [IDEAS](https://ideas.repec.org/a/bla/joares/v40y2002i1p135-172.html)
- Da & Schaumburg, "Relative Valuation and Analyst Target Price Forecasts" (Journal of Financial Markets 14(1), 2011, pp. 161–192). Within-industry relative valuations implied by target prices are informative, while absolute ones are much less so. A strategy built on them (1997–2004 target-price data) earns significant abnormal returns. A later summary reports about 2 %/month risk-adjusted for sector-neutral long-short portfolios of S&P 500 stocks. — [EconPapers](https://econpapers.repec.org/RePEc:eee:finmar:v:14:y:2011:i:1:p:161-192); [CXO Advisory](https://www.cxoadvisory.com/investing-expertise/finding-a-use-for-analyst-price-targets)
- Damodaran's own warning on benchmark construction:
  - Simple averages of PE across money-making firms are biased by excluding money-losers and by equal weighting.
  - The aggregate "Mkt Cap / Net Income" is closer to a cap-weighted average.
  - The "only money-making firms" aggregate removes the upward bias from loss-makers.

  — [pedata.xls FAQ](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls)
- Dispersion of the Jan 2026 US aggregate P/E (market cap ÷ trailing net income, money-making firms):

  | Industry | Aggregate P/E |
  |---|---|
  | Semiconductor | 48.8 |
  | Software (System & Application) | 37.5 |
  | Computers/Peripherals | 34.3 |
  | Retail (General) | 33.5 |
  | Software (Entertainment) | 29.6 |
  | Total market | 26.6 |
  | Drugs (Pharmaceutical) | 25.0 |
  | Utility (General) | 20.5 |
  | Food Processing | 16.5 |
  | Bank (Money Center) | 14.2 |

  — [pedata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls)
- US vs Europe gap, Jan 2026, total market excluding financials:

  | Measure | US | Europe |
  |---|---|---|
  | Aggregate P/E (money-making) | 28.9 | 19.2 |
  | EV/EBITDA (positive-EBITDA firms) | 17.0 | 10.8 |
  | EV/Sales | 3.46 | 1.86 |

  — [pedata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls), [peEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/peEurope.xls), [vebitda.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/vebitda.xls), [vebitdaEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/vebitdaEurope.xls), [psdata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/psdata.xls), [psEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/psEurope.xls)

### Inferences
- **Relative multiple.** M = company multiple ÷ benchmark multiple of the same definition. Equivalently, compare yields; yields behave well with negative earnings, since a negative yield is simply the cheapest-looking value and can be capped. Use symmetric bands (see Q10).
- **Worked example.** One trailing P/E of 30 scores very differently by sector: 0.80× Software S&A (37.5), 0.61× Semiconductor (48.8), 1.13× total market (26.6), 1.82× Food Processing (16.5), 2.12× Bank (Money Center) (14.2). An absolute "P/E < 15 = cheap" rule would mark every software and semiconductor holding as expensive.
- **Match definitions.** Compare a company's trailing EV/EBIT with Damodaran's "positive-EBITDA firms" EV/EBIT, and a company's trailing P/E with the "only money-making firms" aggregate P/E. Do not compare a single large cap with the simple-average "Current/Trailing/Forward PE" columns; they are inflated by small firms with depressed earnings (for example, the US Software S&A trailing PE simple average is 79.2 against an aggregate of 37.5).
- **Mega-cap dominance.** The aggregates are cap-weighted, so one or two giants drive several benchmarks: NVIDIA and Broadcom in Semiconductor, Alphabet and Meta in Software (Entertainment), Amazon, Walmart and Costco in Retail (General). For those holdings, "relative to sector" is partly "relative to itself". Add a second comparison against the regional Total Market (without financials) and, if available, against the stock's own 5-year median multiple.
- **Benchmark validity rule.** Fall back to the parent group or the regional total market (ex-financials) when either applies:
  - The group is small (N < 10). Examples: Europe Information Services N = 6; US Oil/Gas (Integrated) N = 4.
  - The figure is anomalous. Example: US Software (Internet) EV/EBIT = 173 and aggregate net margin −0.9 %.
- **Region.** Use the Europe table for European listings (ASML, SAP, LVMH, …) and the US table for US listings.

### Gaps
- Damodaran publishes only averages and aggregates, with no medians, percentiles or standard deviations of multiples within an industry. Within-sector z-scores or percentile ranks cannot be computed from the static table.
- No fetched source quantifies how much industry-neutral value beat raw value after 2007.

---

## Q3. Forward vs trailing P/E; the PEG ratio (Lynch): evidence and thresholds; negative earnings

### Takeaway
Forward-earnings multiples price stocks best, but analyst forecasts are optimistic: long-term EPS growth forecasts ran about twice realized growth. The PEG has weak evidence. Lynch's rule (PEG 1 = fair, 0.5 = very attractive, 2 = very unattractive) is a rule of thumb. The **US market as a whole had a PEG of 1.90 in Jan 2026**, so absolute Lynch thresholds would condemn most stocks; use PEG **relative to the sector** and only as a small modifier. With EPS ≤ 0 or growth ≤ 0, P/E and PEG are undefined: switch to EV/Sales plus margin, or gross profit/EV, and flag low confidence.

### Cited Findings
- Liu, Nissim & Thomas (2002): forward-earnings multiples rank first, ahead of historical-earnings multiples. — [Columbia PDF](https://business.columbia.edu/sites/default/files-efs/pubfiles/318/Equity_Valuation_Using_Multiples.pdf)
- McKinsey, "Equity analysts: Still too bullish" (April 2010):
  - Analysts' long-term earnings forecasts were on average almost 100 % too high: they forecast 10–12 %/yr growth against 6 % actual, over about 25 years.
  - Forecasts proved accurate only in strong-growth years such as 2003–2006.

  — [McKinsey](https://www.mckinsey.com/capabilities/strategy-and-corporate-finance/our-insights/equity-analysts-still-too-bullish)
- Damodaran's definitions: forward PE = price ÷ expected EPS for the next four quarters, simple average over money-making firms; PEG = PE ÷ expected 5-year EPS growth. — [pedata.xls FAQ](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls)
- **Arithmetic check (computed).** In the Jan 2026 files, Damodaran's PEG column equals the *aggregate* P/E of money-making firms ÷ expected growth in %, not the "Current PE" the FAQ text mentions:

  | Group | Aggregate P/E ÷ growth (%) | PEG |
  |---|---|---|
  | US total market | 26.56 ÷ 13.95 | 1.90 |
  | US Software S&A | 37.52 ÷ 22.76 | 1.65 |
  | US Semiconductor | 48.81 ÷ 22.88 | 2.13 |
  | Europe Software S&A | 31.96 ÷ 20.01 | 1.60 |

  — [pedata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls); [peEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/peEurope.xls)
- Lynch (*One Up on Wall Street*, 1989, via a secondary summary): a fairly priced company's P/E equals its growth rate; a P/E half the growth rate is very positive; twice the growth rate is very negative. — [Validea blog](https://blog.validea.com/learn-from-peter-lynch-but-dont-think-you-can-replicate-him/)
- PEG return evidence is thin and non-US:
  - A JSE study (2002–2012): rebalancing every 24 months beat rebalancing every 3 months, and the second-lowest PEG quintile slightly beat the lowest. — [University of Pretoria repository](https://repository.up.ac.za/handle/2263/29795)
  - A second JSE study: an optimized PEG rule earned 5.4 %/yr abnormal return for a PEG = 1 "fair value" portfolio versus 13.7 % for a time-series benchmark PEG portfolio, and analyst optimism mattered. — [SAJBM](https://sajbm.org/index.php/sajbm/article/download/179/186)
- Share of money-losing firms (trailing), US Jan 2026:

  | Group | Money-losing firms |
  |---|---|
  | Total market | 57 % |
  | Software S&A | 70 % |
  | Software (Internet) | 72 % |
  | Semiconductor | 62 % |
  | Biotechnology | 90 % |

  Damodaran notes that these firms "are lost when you average out PE ratios", which biases the averages. — [pedata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls)
- In Gray & Vogel, gross profit/TEV earned 16.5 % for the cheapest quintile, close to FCF/TEV (16.6 %). — [CXO Advisory](https://www.cxoadvisory.com/fundamental-valuation/40-year-valuation-ratio-horse-race/)

### Inferences
- **Benchmark P/E.** Damodaran's benchmark aggregates are *trailing*, so compare the company's **trailing** P/E with them. Show forward P/E as information and in the PEG, but do not compare a forward company P/E with a trailing sector P/E.
- **Company PEG**, built like Damodaran's: trailing P/E ÷ (expected 5-year EPS growth × 100). Score it as PEG_company ÷ PEG_sector with symmetric bands (Q10).
  - Cap the growth input at about 30 % to limit the effect of optimistic forecasts (McKinsey).
  - Give 0 points when EPS ≤ 0 or growth ≤ 0.
- **Negative EBIT or EPS:**
  - Score EV/Sales relative to the sector, with points capped at 0 (no "cheap" points without profits).
  - Show the gap between the company's operating margin and the sector's.
  - Mark the valuation as "non mesurable"; the result should default toward Garder unless other pillars are strong.
  - Optional fallback with some support (Gray & Vogel): gross profit/EV.

### Gaps
- No peer-reviewed US study isolating Lynch's 0.5 / 1 / 2 PEG thresholds was found. Lynch's exact wording and his dividend-adjusted variant were not verified in the book.
- No fetched source measures the bias of *next-12-month* consensus EPS. McKinsey covers long-term growth forecasts.

---

## Q4. Greenblatt's Magic Formula: definition and out-of-sample evidence

### Takeaway
The definition: rank all stocks by earnings yield = EBIT/EV and by return on capital = EBIT/(net working capital + net fixed assets), add the two ranks, and buy the best combined ranks. Greenblatt's 1988–2004 backtest claimed 30.8 %/yr. Independent tests confirm a positive but smaller and decaying edge. Earnings yield alone did as well or better in Gray & Carlisle's test.

### Cited Findings
- Definition: earnings yield = EBIT / EV; return on capital = EBIT / (net fixed assets + working capital); the two ranks are summed. Backtest 1988–2004: **30.8 %/yr against 12.4 % for the S&P 500**. One source cites 33 %, and the strategy had two non-overlapping three-year spells of underperformance inside 1988–2004. — [Nasdaq](https://www.nasdaq.com/articles/greenblatts-magic-formula-quite-simple-far-easy-2014-07-15); [Validea](https://www.validea.com/joel-greenblatt)
- Schwartz & Hanauer, "Formula Investing" (SSRN 5043197, summarized by Quantpedia in January 2025). US data 1963–2022; tests the Magic Formula, Acquirer's Multiple, Piotroski F-Score and the Conservative Formula. Results:
  - Top-minus-bottom decile raw returns of 5.6–6.4 %/yr and CAPM alphas of 7.0–12.2 %.
  - The Magic Formula keeps the highest alpha after common factors, and has the highest raw return among capped value-weighted 40-stock portfolios after 2000.
  - Performance decays after 2000, and all formulas had large relative drawdowns in 2018–2020.
  - Returns are lower than the originals, mainly because microcaps are excluded.

  — [Quantpedia](https://quantpedia.com/out-of-sample-test-of-formula-investing-strategies/); [SSRN](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5043197)
- Gray & Carlisle: the EBIT/TEV-only portfolio returned 15.95 %/yr, more than 2 %/yr above the Magic Formula. They cite the high mean reversion of return on capital. — [CFA Institute review](https://blogs.cfainstitute.org/investor/2013/04/09/book-review-quantitative-value); [Novel Investor](https://novelinvestor.com/notes/quantitative-value-by-wesley-gray-tobias-carlisle/)

### Inferences
- For the app, keep the earnings yield (EBIT/EV, scored relative to the sector, Q10). Do not use Greenblatt's ROC as written for software and internet companies. They are asset-light and often have negative working capital, which makes EBIT/(NWC + net fixed assets) tiny-denominator or undefined. If a quality input is needed, ROIC or gross margin relative to the sector is more stable; Damodaran gives ROIC by industry (Q6).
- The Magic Formula ranks across a broad universe. A personal app holding about 10 stocks cannot rank cross-sectionally, which is one more reason to use fixed sector-relative thresholds.

### Gaps
- Greenblatt's own published methodology (magicformulainvesting.com) was not fetched. Exact exclusions (financials, utilities, foreign firms) and market-cap floors are unverified.
- The page did not report the Schwartz & Hanauer Sharpe ratios and drawdowns by formula.

---

## Q5. Graham's criteria and the Graham number: still useful for modern tech?

### Takeaway
The Graham number, √(22.5 × EPS × BVPS), is equivalent to requiring P/E × P/B ≤ 22.5 (P/E ≤ 15 and P/B ≤ 1.5). In January 2026 the aggregate US market sat at about 122 on that test, software at about 343 and semiconductors at about 650 (computed). The test therefore classifies the whole modern tech sector, and the market itself, as overvalued, and it cannot discriminate within a tech portfolio. Book value is also distorted by expensed intangibles. Do not use it as a rating input; at most show it as information for banks and insurers.

### Cited Findings
- Graham number = √(22.5 × EPS × BVPS). 22.5 = 15 (maximum P/E) × 1.5 (maximum P/B). It is read as the ceiling price a defensive investor should pay. — [YCharts glossary](https://ycharts.com/glossary/terms/graham_number); [Liberated Stock Trader](https://www.liberatedstocktrader.com/graham-number/)
- Expensed intangibles (R&D, IT, brands) understate book value, more so for growth stocks. — [Lev & Srivastava, CFR 2022](https://econpapers.repec.org/RePEc:now:jnlcfr:104.00000115)
- P/E × P/B on Jan 2026 aggregates (computed: aggregate P/E of money-making firms × P/BV — [pedata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls), [pbvdata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pbvdata.xls), [peEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/peEurope.xls), [pbvEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pbvEurope.xls)):

  | Group (Jan 2026) | P/E × P/B | Multiple of Graham's 22.5 |
  |---|---|---|
  | US total market | 26.56 × 4.61 = 122 | 5.4× |
  | US Software S&A | 37.5 × 9.14 = 343 | 15× |
  | US Semiconductor | 48.8 × 13.3 = 650 | 29× |
  | US Computers/Peripherals (Apple's group) | 34.3 × 34.1 = 1,170 | 52× |
  | US Bank (Money Center) | 14.2 × 1.62 = 23.0 | ≈ 1× |
  | Europe total ex-financials | 19.2 × 2.35 = 45 | 2× |
  | Europe Bank (Money Center) | 10.9 × 1.25 = 13.6 | passes |

### Inferences
- The Graham number is essentially a screen that passes only financials and some energy and utility names. It carries no ranking information inside a US tech portfolio, so exclude it from the score.
- If the app shows it, label it as historical or illustrative, and only for financials, where book value is meaningful. Damodaran itself reports EV multiples as "NA" for banks.

### Gaps
- Graham's full defensive-investor checklist (size, current ratio ≥ 2, 10 years of positive earnings, 20 years of dividends, earnings growth of at least a third over 10 years, P/E ≤ 15 on 3-year average earnings, P/B ≤ 1.5) was not verified against a fetched copy of *The Intelligent Investor*.
- No study testing the Graham number's predictive power on recent large-cap data was found.

---

## Q6. Damodaran's industry datasets: which ones, URLs, and January 2026 values for the US and Europe

### Takeaway
Damodaran's NYU Stern data page is a free, yearly (each January) and documented source of industry benchmarks for the US, Europe and other regions. It covers 94 industries plus two total-market rows, each with the number of firms. For a static table the relevant files are:
- PE (pedata), EV multiples (vebitda), revenue multiples (psdata), price/book (pbvdata);
- margins (margin), ROE (roe), fundamental growth (fundgr), cost of capital (wacc);
- the company-to-industry list (indname).

Note: **"Retail (Online)" no longer exists in the Jan 2026 classification.** Amazon, MercadoLibre, eBay, Etsy and Coupang sit in "Retail (General)", with Walmart and Costco. Alphabet and Meta are in **"Software (Entertainment)"**, not "Software (Internet)" or "Advertising".

### Cited Findings
**Update cycle and data conventions**
- Damodaran updates the data "once a year, at the start of the year (some time in the first two weeks of each year)". Company figures "reflect trailing 12-month data through the third quarter of the prior year". Absolute values are in USD millions. The index page shows "Data of last full update: January 9, 2026". — [Damodaran, Current data](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datacurrent.html)
- The US pedata file is stamped 2026-01-05 (Excel serial 46027). It lists 94 industries plus "Total Market" and "Total Market (without financials)". — [pedata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls)

**Dataset URLs**

| Dataset | US | Europe |
|---|---|---|
| PE, forward PE, PEG, expected growth | [HTML](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/pedata.html), [xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls) | [peEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/peEurope.xls) |
| EV/EBITDA, EV/EBIT, EV/EBIT(1−t), EV/EBITDAR&D | [HTML](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/vebitda.html), [xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/vebitda.xls) | [vebitdaEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/vebitdaEurope.xls) |
| Price/Sales, EV/Sales | [HTML](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/psdata.html), [xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/psdata.xls) | [psEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/psEurope.xls) |
| Margins (gross, net, operating, EBITDA, R&D/Sales, SBC/Sales) | [HTML](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/margin.html), [xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/margin.xls) | [marginEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/marginEurope.xls) |
| ROE (unadjusted and R&D-adjusted) | [HTML](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/roe.html), [xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/roe.xls) | [roeEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/roeEurope.xls) |
| P/BV, ROE, EV/Invested capital, ROIC | [xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pbvdata.xls) | [pbvEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pbvEurope.xls) |
| Fundamental growth (ROE × retention) | [HTML](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/fundgr.html), [xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/fundgr.xls) | [fundgrEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/fundgrEurope.xls) |
| Historical growth | [HTML](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histgr.html) | [histgrEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/histgrEurope.xls) |
| Cost of equity and capital | [HTML](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/wacc.html), [xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/wacc.xls) | [waccEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/waccEurope.xls) |
| Company → industry list (≈48,000 firms, global) | [indname.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/indname.xls) | same file |

Global, Japan, China, India, emerging-market and "Rest" versions of the same files also exist (for example peGlobal.xls). — [datacurrent.html](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datacurrent.html)

**Inputs in wacc.xls (Jan 2026)**
- Long-term Treasury rate: 3.95 %. Equity risk premium: 4.46 %. Marginal tax rate: 25 %.
- Costs of capital are in USD. waccEurope.xls also gives a euro column computed with 2.5 % inflation assumed for both currencies.

— [wacc.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/wacc.xls); [waccEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/waccEurope.xls)

**Table US-1: US multiples, Jan 2026** (pedata, vebitda, psdata, pbvdata .xls)
- Column key:
  - Agg PE = market cap ÷ trailing net income of money-making firms.
  - EV/EBITDA and EV/EBIT use positive-EBITDA firms only.
  - Trailing PE and Forward PE are simple averages over money-making firms.
  - g5 = expected 5-year EPS growth (average of available analyst estimates).
  - n/m = not meaningful.

| Industry | N | % losing | Trailing PE (avg) | Forward PE (avg) | **Agg PE** | **EV/EBITDA** | **EV/EBIT** | EV/Sales | P/BV | g5 | PEG |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Semiconductor | 66 | 62 % | 100.2 | 37.3 | 48.8 | 34.8 | 44.3 | 15.70 | 13.3 | 22.9 % | 2.13 |
| Semiconductor Equip | 31 | 45 % | 46.8 | 41.6 | 34.2 | 24.7 | 28.8 | 7.61 | 9.7 | 18.7 % | 1.82 |
| Software (System & Application) | 309 | 70 % | 79.2 | 34.1 | 37.5 | 24.5 | 32.4 | 11.41 | 9.1 | 22.8 % | 1.65 |
| Software (Internet) ⚠ | 29 | 72 % | 67.2 | 64.8 | 34.8 | 30.3 | 173.0 | 9.56 | 10.9 | 20.9 % | 1.67 |
| Software (Entertainment) [GOOGL, META] | 77 | 71 % | 39.3 | 18.5 | 29.6 | 22.0 | 27.0 | 9.13 | 9.1 | 20.6 % | 1.44 |
| Computers/Peripherals [AAPL] | 36 | 61 % | 81.1 | 36.2 | 34.3 | 25.4 | 29.4 | 6.63 | 34.1 | 25.4 % | 1.35 |
| Computer Services | 64 | 55 % | 51.6 | 56.5 | 26.1 | 14.1 | 19.3 | 1.48 | 4.7 | 12.3 % | 2.11 |
| Information Services | 15 | 40 % | 24.9 | 13.2 | 23.6 | 11.5 | 17.8 | 2.21 | 3.8 | 10.1 % | 2.33 |
| Advertising | 52 | 79 % | 44.4 | 52.9 | 25.5 | 12.0 | 20.9 | 2.13 | 4.6 | 2.3 % | 11.16 |
| Entertainment [NFLX] | 92 | 83 % | 108.6 | 42.7 | 32.5 | 19.4 | 38.9 | 4.33 | 4.8 | 5.8 % | 5.64 |
| Retail (General) [AMZN, WMT, COST] | 23 | 26 % | 51.0 | 24.0 | 33.5 | 17.4 | 32.4 | 2.11 | 7.2 | 11.7 % | 2.86 |
| Retail (Grocery and Food) | 15 | 40 % | 20.5 | 14.3 | 25.2 | 8.9 | 26.5 | 0.49 | 3.9 | 11.1 % | 2.27 |
| Financial Svcs. (Non-bank & Insurance) [V, MA] | 176 | 41 % | 26.1 | 16.4 | 22.1 | n/m | n/m | n/m | 3.7 | 22.0 % | 1.00 |
| Bank (Money Center) | 15 | 7 % | 15.0 | 13.0 | 14.2 | n/m | n/m | n/m | 1.6 | 13.7 % | 1.03 |
| Banks (Regional) | 568 | 14 % | 33.6 | 11.0 | 12.6 | n/m | n/m | n/m | 1.1 | 14.0 % | 0.90 |
| Telecom. Services ⚠ | 39 | 79 % | 16.8 | 26.5 | 8.0 | 6.5 | 12.2 | 2.62 | 1.6 | 59.4 % | 0.14 |
| Telecom (Wireless) | 12 | 75 % | 107.1 | 35.6 | 19.5 | 9.0 | 18.8 | 3.72 | 3.5 | 15.1 % | 1.29 |
| Telecom. Equipment [CSCO] | 57 | 68 % | 84.7 | 39.5 | 35.1 | 24.1 | 30.9 | 6.52 | 8.4 | 40.3 % | 0.87 |
| Drugs (Pharmaceutical) | 228 | 85 % | 55.7 | 24.2 | 25.0 | 15.3 | 20.3 | 6.24 | 6.6 | 17.8 % | 1.40 |
| Oil/Gas (Integrated) (N small) | 4 | 0 % | 16.2 | 21.9 | 19.0 | 8.2 | 15.2 | 1.75 | 1.7 | 4.1 % | 4.60 |
| Oil/Gas (Production & Exploration) | 142 | 59 % | 31.0 | 16.1 | 12.7 | 5.1 | 10.3 | 2.68 | 1.4 | 4.9 % | 2.59 |
| Utility (General) | 14 | 0 % | 19.9 | 18.1 | 20.5 | 13.7 | 22.6 | 5.25 | 1.8 | 6.9 % | 2.96 |
| Power [NEE] | 46 | 11 % | 24.7 | 17.6 | 21.0 | 12.4 | 21.9 | 4.70 | 2.3 | 9.6 % | 2.19 |
| Food Processing | 78 | 60 % | 48.0 | 17.2 | 16.5 | 10.0 | 13.6 | 1.47 | 1.8 | 2.7 % | 6.21 |
| Household Products | 110 | 72 % | 33.1 | 16.9 | 19.7 | 13.2 | 16.3 | 3.06 | 5.8 | 8.0 % | 2.45 |
| Beverage (Soft) | 27 | 70 % | 47.8 | 23.7 | 26.3 | 16.9 | 20.1 | 4.16 | 6.9 | 15.4 % | 1.70 |
| Tobacco | 10 | 50 % | 23.2 | 17.6 | 19.8 | 13.5 | 14.6 | 6.40 | NA | 6.1 % | 3.24 |
| **Total Market** | 5,994 | 57 % | 57.9 | 27.7 | **26.6** | **19.7** | **29.1** | 3.97 | 4.6 | 14.0 % | 1.90 |
| **Total Market (without financials)** | 4,822 | 64 % | 61.6 | 30.9 | **28.9** | **17.0** | **25.7** | 3.46 | 5.1 | 13.7 % | 2.11 |

Other US industries in the file, Jan 2026 (Agg PE / EV/EBITDA / EV/EBIT / EV/Sales):

| Industry | Agg PE | EV/EBITDA | EV/EBIT | EV/Sales |
|---|---|---|---|---|
| Hotel/Gaming [BKNG, ABNB] | 24.7 | 14.9 | 25.7 | 4.33 |
| Restaurant/Dining [DASH] | 32.8 | 17.5 | 30.2 | 4.17 |
| Transportation [UBER] | 13.4 | 12.6 | 21.5 | 1.64 |
| Apparel | 27.1 | 10.3 | 16.1 | 1.59 |
| Auto & Truck [TSLA] | 119.6 | 47.8 | 160.3 | 3.88 |

— [pedata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pedata.xls), [vebitda.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/vebitda.xls), [psdata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/psdata.xls), [pbvdata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pbvdata.xls)

**Table US-2: US fundamentals, Jan 2026** (margin, roe, pbvdata, wacc .xls)
- Column key:
  - Op margin = pre-tax unadjusted operating margin.
  - CoC = cost of capital; CoE = cost of equity, both in USD.

| Industry | Gross m. | Op m. | Net m. | R&D/Sales | SBC/Sales | ROE | ROIC | CoE | CoC |
|---|---|---|---|---|---|---|---|---|---|
| Semiconductor | 59.0 % | 35.3 % | 30.5 % | 15.4 % | 5.0 % | 31.4 % | 27.2 % | 10.72 % | 10.55 % |
| Semiconductor Equip | 46.3 % | 26.2 % | 21.3 % | 10.7 % | 2.2 % | 35.8 % | 28.4 % | 10.18 % | 9.89 % |
| Software (System & Application) | 71.7 % | 33.0 % | 25.5 % | 16.0 % | 7.8 % | 29.6 % | 29.3 % | 9.64 % | 9.34 % |
| Software (Internet) ⚠ | 62.6 % | 3.7 % | −0.9 % | 19.8 % | 14.9 % | −1.5 % | 3.4 % | 11.48 % | 10.66 % |
| Software (Entertainment) | 66.5 % | 33.9 % | 29.9 % | 18.6 % | 7.5 % | 36.5 % | 27.0 % | 8.54 % | 8.45 % |
| Computers/Peripherals | 38.4 % | 22.5 % | 17.8 % | 7.1 % | 2.5 % | −0.2 % ⚠ (R&D-adj. 48.4 %) | 44.8 % | 9.97 % | 9.71 % |
| Computer Services | 24.3 % | 7.4 % | 4.5 % | 2.5 % | 0.9 % | 18.3 % | 26.4 % | 8.80 % | 7.83 % |
| Information Services | 34.1 % | 11.9 % | 6.5 % | 2.1 % | 1.6 % | 15.0 % | 22.2 % | 8.06 % | 7.00 % |
| Advertising | 36.2 % | 10.1 % | −0.3 % | 3.1 % | 3.2 % | −1.3 % | 27.7 % | — | — |
| Entertainment | 41.4 % | 10.6 % | 4.4 % | 3.7 % | 2.7 % | 6.1 % | 12.4 % | 7.63 % | 7.13 % |
| Retail (General) | 33.2 % | 6.8 % | 5.6 % | 5.2 % | 1.3 % | 26.1 % | 13.6 % | 7.54 % | 7.27 % |
| Bank (Money Center) | n/m | n/m | 28.9 % | — | — | 12.9 % | n/m | 7.34 % | 4.99 % |
| Financial Svcs. (Non-bank & Ins.) | n/m | 18.5 % | 22.2 % | — | — | 28.8 % | n/m | 8.28 % | 5.00 % |
| Telecom. Services | 58.8 % | 20.5 % | 14.2 % | 0.5 % | 0.6 % | 19.8 % | 12.0 % | 6.75 % | 5.39 % |
| Drugs (Pharmaceutical) | 71.7 % | 29.5 % | 18.5 % | 20.9 % | 1.7 % | 24.0 % | 17.0 % | 8.33 % | 7.85 % |
| Oil/Gas (Integrated) | 36.1 % | 11.3 % | 8.3 % | 0.2 % | 0.3 % | 10.0 % | 8.4 % | 5.29 % | 5.07 % |
| Utility (General) | 44.2 % | 23.5 % | 14.2 % | 0 % | 0.3 % | 10.4 % | 6.0 % | 5.02 % | 4.36 % |
| Household Products | 51.0 % | 18.6 % | 11.7 % | 2.0 % | 0.9 % | 27.0 % | 34.4 % | 7.59 % | 7.03 % |
| **Total Market** | 37.8 % | 12.8 % | 9.7 % | 3.7 % | 1.6 % | 17.2 % | 9.0 % | 8.02 % | 6.96 % |
| **Total Market (without fin.)** | 34.4 % | 13.1 % | 8.6 % | 4.1 % | 1.5 % | 17.6 % | 15.0 % | 8.37 % | 7.72 % |

— [margin.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/margin.xls), [roe.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/roe.xls), [pbvdata.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pbvdata.xls), [wacc.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/wacc.xls)

**Table EU-1: Europe multiples, Jan 2026** (same column definitions as US-1)

| Industry | N | % losing | Trailing PE (avg) | Forward PE (avg) | **Agg PE** | **EV/EBITDA** | **EV/EBIT** | EV/Sales | P/BV | g5 | PEG |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Semiconductor [IFX, STM] | 36 | 69 % | 59.5 | 56.1 | 35.1 | 13.5 | 23.0 | 3.43 | 2.7 | 12.8 % | 2.76 |
| Semiconductor Equip [ASML] | 21 | 52 % | 46.5 | 34.0 | 38.2 | 27.9 | 31.5 | 10.02 | 14.0 | 15.9 % | 2.40 |
| Software (System & Application) [SAP, DSY] | 290 | 56 % | 125.5 | 32.7 | 32.0 | 20.9 | 25.3 | 5.31 | 5.1 | 20.0 % | 1.60 |
| Software (Internet) ⚠ | 23 | 52 % | 279 | 25.9 | 22.8 | 9.3 | 17.5 | 2.38 | 8.0 | −15.5 % | NA |
| Software (Entertainment) | 51 | 61 % | 158 | 29.8 | 21.7 | 17.6 | 21.1 | 5.41 | 4.4 | 13.3 % | 1.63 |
| Computers/Peripherals | 38 | 50 % | 43.2 | 21.7 | 25.8 | 14.4 | 19.9 | 2.35 | 2.8 | 34.7 % | 0.74 |
| Computer Services [CAP] | 210 | 37 % | 58.1 | 24.3 | 18.0 | 12.0 | 14.9 | 1.29 | 3.6 | 13.2 % | 1.37 |
| Information Services (N = 6 ⚠) | 6 | 50 % | 25.7 | 7.7 | 8.3 | 5.4 | 7.4 | 0.70 | 1.0 | 14.9 % | 0.55 |
| Advertising | 83 | 45 % | 22.1 | 16.2 | 16.1 | 8.4 | 11.1 | 1.27 | 1.8 | 9.5 % | 1.70 |
| Entertainment | 199 | 69 % | 127 | 23.0 | 28.1 | 22.6 | 39.5 | 3.59 | 3.5 | 17.8 % | 1.58 |
| Retail (General) ⚠ | 31 | 42 % | 18.4 | 18.6 | 12.1 | 23.6 | 34.2 | 1.49 | 2.6 | 22.0 % | 0.55 |
| Retail (Grocery and Food) | 34 | 26 % | 46.2 | 17.5 | 18.7 | 9.7 | 15.3 | 0.54 | 2.2 | 14.9 % | 1.25 |
| Bank (Money Center) [BNP, SAN] | 113 | 5 % | 11.4 | 10.4 | 10.9 | n/m | n/m | n/m | 1.2 | 14.9 % | 0.73 |
| Banks (Regional) | 69 | 0 % | 10.4 | 13.4 | 12.3 | n/m | n/m | n/m | 0.75 | NA | NA |
| Telecom. Services | 62 | 31 % | 20.8 | 19.2 | 14.6 | 7.2 | 13.7 | 2.27 | 1.6 | 15.1 % | 0.97 |
| Drugs (Pharmaceutical) | 115 | 61 % | 55.2 | 35.2 | 20.6 | 12.0 | 14.9 | 3.95 | 4.1 | 17.1 % | 1.20 |
| Oil/Gas (Integrated) [TTE] | 12 | 0 % | 17.1 | 10.1 | 15.2 | 5.9 | 7.8 | 1.66 | 2.1 | 6.2 % | 2.44 |
| Utility (General) | 18 | 11 % | 13.1 | 12.7 | 14.0 | 7.6 | 11.1 | 1.30 | 1.5 | 4.7 % | 3.00 |
| Power [Enel, Iberdrola] | 69 | 19 % | 26.9 | 14.1 | 17.5 | 8.8 | 13.3 | 1.92 | 1.6 | 6.6 % | 2.65 |
| Food Processing [NESN] | 173 | 42 % | 33.4 | 16.8 | 19.5 | 12.4 | 16.4 | 1.56 | 3.0 | 7.2 % | 2.73 |
| Household Products [OR] | 65 | 45 % | 25.5 | 20.9 | 25.8 | 14.7 | 16.6 | 2.94 | 4.9 | 8.6 % | 2.99 |
| Beverage (Soft) | 14 | 14 % | 16.9 | 16.4 | 20.5 | 12.4 | 15.6 | 1.93 | 3.9 | 14.0 % | 1.46 |
| Tobacco | 5 | 0 % | 15.5 | 10.7 | 21.8 | 9.4 | 11.2 | 3.40 | 2.2 | 2.8 % | 7.71 |
| **Total Market** | 6,560 | — | — | — | — | **10.7** | **14.6** | — | — | — | — |
| **Total Market (without financials)** | 5,757 | 46 % | 58.8 | 23.2 | **19.2** | **10.8** | **15.1** | 1.86 | 2.3 | NA | NA |

Apparel (LVMH, Hermès), Europe: P/BV 4.05, ROE 17.2 %, net margin 9.4 %. Its multiples were not extracted.

— [peEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/peEurope.xls), [vebitdaEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/vebitdaEurope.xls), [psEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/psEurope.xls), [pbvEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pbvEurope.xls)

**Table EU-2: Europe fundamentals, Jan 2026**
- Column key: CoC is in USD, with the euro figure in brackets.

| Industry | Gross m. | Op m. | Net m. | R&D/Sales | SBC/Sales | ROE | ROIC | CoC USD (EUR) |
|---|---|---|---|---|---|---|---|---|
| Semiconductor | 41.7 % | 14.3 % | 7.6 % | 18.3 % | 2.0 % | 7.3 % | 9.5 % | 9.83 % (8.76 %) |
| Semiconductor Equip | 50.3 % | 31.6 % | 25.2 % | 13.7 % | 0.7 % | 41.1 % | 32.7 % | 12.66 % (11.56 %) |
| Software (System & Application) | 65.2 % | 19.3 % | 14.1 % | 15.9 % | 4.1 % | 15.8 % | 23.2 % | 8.70 % (7.64 %) |
| Software (Internet) | 52.2 % | 13.4 % | 4.7 % | 4.3 % | 0.7 % | 18.2 % | 19.2 % | 7.05 % (6.01 %) |
| Software (Entertainment) | 62.4 % | 25.2 % | 15.4 % | 2.4 % | 1.5 % | 15.4 % | 23.4 % | 9.12 % (8.05 %) |
| Computer Services | 23.0 % | 8.5 % | 6.0 % | 0.8 % | 1.1 % | 20.7 % | 35.3 % | 8.25 % (7.20 %) |
| Drugs (Pharmaceutical) | 71.8 % | 26.2 % | 16.1 % | 18.4 % | 1.1 % | 20.7 % | 18.5 % | 9.33 % (8.27 %) |
| Bank (Money Center) | n/m | n/m | 31.0 % | — | — | 13.0 % | n/m | 5.34 % (4.31 %); CoE 9.62 % USD |
| Telecom. Services | 46.9 % | 16.2 % | 5.9 % | 0.7 % | 0.3 % | 9.7 % | 9.9 % | 5.91 % (4.88 %) |
| Oil/Gas (Integrated) | 36.9 % | 21.4 % | 9.8 % | 0.3 % | 0.2 % | 15.2 % | 17.0 % | 5.85 % (4.82 %) |
| Utility (General) | 31.7 % | 11.8 % | 5.0 % | 0.2 % | 0.1 % | 12.3 % | 12.5 % | 5.66 % (4.62 %) |
| Household Products | 54.4 % | 17.6 % | 9.9 % | 2.1 % | 0.4 % | 20.2 % | 25.4 % | 7.50 % (6.45 %) |
| Retail (General) ⚠ | 24.9 % | 4.3 % | 10.2 % | 0.1 % | 0.4 % | 23.3 % | 6.4 % | 7.93 % (6.87 %) |
| **Total Market (without fin.)** | 34.7 % | 12.1 % | 6.4 % | 2.5 % | 0.4 % | 11.5 % | 13.0 % | 7.64 % (6.59 %) |

— [marginEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/marginEurope.xls), [roeEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/roeEurope.xls), [pbvEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/pbvEurope.xls), [waccEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/waccEurope.xls)

**Data anomalies spotted (⚠) in the Jan 2026 files** (all read in the cited .xls files)
- US Software (Internet): aggregate net margin −0.9 %, EV/EBIT 173 (positive-EBITDA firms). Unusable as a profit-multiple benchmark.
- US Computers/Peripherals: unadjusted ROE −0.2 % while P/BV is 34.1 and ROIC 44.8 %. Internally inconsistent.
- US Telecom. Services: expected growth 59.4 % and PEG 0.14 (outliers).
- US fundgr.xls: the "Utility (Water)" row equals the "Total Market" row (0.1721 / 0.6517 / 0.1122), which looks like a copy error.
- Europe Software (Internet): expected growth −15.5 %.
- Europe Retail (General): net margin (10.2 %) above operating margin (4.3 %), probably one-off gains.
- Advertising (US): aggregate PE over all firms 460, PEG 11.2.

### Inferences
- **Fields to embed.** Per region and Damodaran industry, embed about 12 numbers: N, Agg PE (money-making), EV/EBIT and EV/EBITDA (positive EBITDA), EV/Sales, P/BV, net margin, operating margin, g5, PEG, cost of capital, cost of equity. For 94 industries × 2 regions this is roughly 2,300 numbers, a JSON well under 50 KB. Store `asOf: "2026-01-05"` and `source` with it.
- **Yearly refresh** in the second half of January. The .xls files are BIFF (old Excel); parsing them needs `xlrd` in Python or SheetJS in Node. Values drift during the year: Damodaran's prices are those of the start of January. By November 2026 the benchmarks are about 10.5 months old.
- **Benchmark validity.** Treat the ⚠ rows as invalid and fall back to the parent or total-market row (Q2).

### Gaps
- Damodaran's January 2026 blog posts commenting on these multiples were not retrieved.
- The exact date stamps of the Europe files were only confirmed as "early January 2026" (serial ≈ 46,03x); the US PE file is 2026-01-05.
- No licensing statement for embedding Damodaran data was checked.

---

## Q7. Mapping Yahoo Finance sector/industry strings to Damodaran industries

### Takeaway
Map in two layers:
1. A **per-ticker override** taken from Damodaran's company list (indname.xls).
2. A **Yahoo-industry → Damodaran-industry fallback table**.

The two classifications disagree for important names: Yahoo "Internet Content & Information" corresponds to Damodaran **Software (Entertainment)** for GOOGL, META, PINS, SNAP and RDDT, but to Entertainment for SPOT. Several "Software—Infrastructure/Application" names are Damodaran "Software (Internet)" (NET, MDB, SNOW, SHOP), Transportation (UBER) or Financial Services (ADYEN). Normalize Yahoo's dash variants before lookup.

### Cited Findings
**Raw strings.** Yahoo strings were observed on 2026-11-19 through the public search endpoint `https://query2.finance.yahoo.com/v1/finance/search?q=<TICKER>&quotesCount=1&newsCount=0` ([example](https://query2.finance.yahoo.com/v1/finance/search?q=MSFT&quotesCount=1&newsCount=0)).
- Industries use an **em dash without spaces**: "Software—Infrastructure", "Software—Application", "Banks—Diversified", "Drug Manufacturers—General", "Utilities—Regulated Electric".
- KO's `industryDisp` came back as "Beverages—Non—Alcoholic".

Damodaran industries were read from [indname.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/indname.xls), whose columns are Company Name, Exchange:Ticker, Industry Group, Primary Sector, SIC Code, Country, Broad Group, Sub Group.

**Mapping table.** Every example was checked in both sources unless marked "D only" (Damodaran only) or "Y only" (Yahoo only).

| Yahoo sector / industry | Damodaran industry (Jan 2026) | Verified examples and exceptions |
|---|---|---|
| Technology / Semiconductors | Semiconductor | NVDA, AVGO, AMD, INTC, MU, QCOM, IFX.DE; TSM (Y only); TXN, ADI, MRVL, NXPI, ON, MCHP, STM (D only) |
| Technology / Semiconductor Equipment & Materials | Semiconductor Equip | ASML; AMAT, LRCX, KLAC (D only) |
| Technology / Software—Infrastructure | Software (System & Application) | MSFT, ORCL, PLTR, CRWD, PANW. **Exceptions:** NET and MDB → Software (Internet); ADYEN.AS → Financial Svcs. (Non-bank & Insurance) |
| Technology / Software—Application | Software (System & Application) | CRM, ADBE, NOW, SAP, DSY.PA, DDOG. **Exceptions:** SNOW and SHOP → Software (Internet); UBER → Transportation |
| Technology / Consumer Electronics | Computers/Peripherals | AAPL |
| Technology / Information Technology Services | Computer Services | ACN, IBM, CAP.PA |
| Technology / Communication Equipment | Telecom. Equipment | CSCO; ANET (D only) |
| Technology / Computer Hardware | Computers/Peripherals | DELL, HPQ, SMCI (D only; Yahoo industry not checked) |
| Communication Services / Internet Content & Information | **Software (Entertainment)** | GOOGL, META, PINS, SNAP, RDDT; MTCH, YELP (D only). **Exception:** SPOT → Entertainment |
| Communication Services / Entertainment | Entertainment | NFLX; ROKU, TTWO, EA (D only) |
| Communication Services / Advertising Agencies | Advertising | TTD |
| Communication Services / Telecom Services | Telecom. Services | T; VZ, Deutsche Telekom, Telefónica (D only) |
| Consumer Cyclical / Internet Retail | **Retail (General)** (no "Retail (Online)" in 2026) | AMZN, MELI, EBAY; CPNG, ETSY (D only) |
| Consumer Cyclical / Travel Services | Hotel/Gaming | BKNG; ABNB (D only) |
| Consumer Cyclical / Auto Manufacturers | Auto & Truck | TSLA |
| Consumer Cyclical / Luxury Goods | Apparel | MC.PA; Hermès (D only) |
| Consumer Defensive / Discount Stores | Retail (General) | WMT, COST |
| Consumer Defensive / Household & Personal Products | Household Products | PG, OR.PA |
| Consumer Defensive / Packaged Foods | Food Processing | NESN.SW |
| Consumer Defensive / Beverages—Non-Alcoholic | Beverage (Soft) | KO |
| Financial Services / Credit Services | Financial Svcs. (Non-bank & Insurance) | V, MA, PYPL; also SPGI, MCO, MSCI (D only) |
| Financial Services / Banks—Diversified | Bank (Money Center) | JPM |
| Financial Services / Banks—Regional | Banks (Regional) for US; **but** BNP.PA → Bank (Money Center) | BNP.PA, Yahoo "Banks—Regional" vs Damodaran Money Center |
| Healthcare / Drug Manufacturers—General | Drugs (Pharmaceutical) | LLY, SAN.PA; JNJ (D only); NOVO-B.CO (Y only) |
| Energy / Oil & Gas Integrated | Oil/Gas (Integrated) | XOM, TTE.PA |
| Utilities / Utilities—Regulated Electric | Power | NEE; Enel, Iberdrola in Power (D only). DTE Energy is in Utility (General) |
| Industrials / Specialty Industrial Machinery | varies: Electrical Equipment (SU.PA) or Diversified (SIE.DE) | SU.PA, SIE.DE |

### Inferences
- **Normalization.** Lowercase the string and collapse any run of dashes (—, –, -) and spaces into a single "-". For example, "Software—Application" and "Software - Application" both become "software-application". If Yahoo's `industryKey` slug is available in the module the app uses, key on that instead.
- **Lookup order:**
  1. ticker override (indname.xls rows for the user's holdings, refreshed each January);
  2. normalized Yahoo industry → Damodaran map above;
  3. Yahoo sector → a default (Technology → Software (System & Application); Communication Services → Software (Entertainment); Consumer Cyclical → Retail (General));
  4. otherwise Total Market (without financials).
- **Region** follows the listing or domicile. Damodaran's "Broad Group" column in indname.xls gives "United States" or "Developed Europe" directly.
- Because US Software (Internet) is anomalous in Jan 2026, NET, MDB, SNOW, SHOP and other names that map there should **benchmark against Software (System & Application)** until the next update.

### Gaps
- The `assetProfile` quoteSummary module, which needs a crumb, was not queried. Whether it returns "Software - Application" or "Software—Application", and whether `industryKey` is present, is unverified; the normalization handles both forms.
- No complete official list of Yahoo's ~145 industries was retrieved. The mapping covers only the industries observed above.
- EA's Yahoo search returned another company (USAR), so the Yahoo industry for EA is unverified.

---

## Q8. Intrinsic-value shortcuts an app can compute: reverse DCF, Morningstar-style price/fair value with uncertainty bands, analyst targets

### Takeaway
Three shortcuts are realistic on a phone with fixed, transparent rules:
1. A **two-stage reverse DCF**: solve for the 10-year FCF growth the price implies, using Damodaran's sector cost of capital and a terminal growth equal to the risk-free rate (3.95 % in the Jan 2026 inputs).
2. A **price / "fair value" ratio**, with fair value taken from sector multiples, scored with **Morningstar's uncertainty-dependent star bands**. These map one-to-one onto the five actions.
3. **Analyst targets** as display only: their absolute accuracy is poor (implied returns overshoot by about 15 points, absolute errors about 45 %), and their information is relative within an industry.

A full explicit DCF is not realistic or transparent for this app.

### Cited Findings
**Reverse DCF**
- Mauboussin & Rappaport, *Expectations Investing* (revised 2021): take the price as given and solve for the expectations it implies: revenue growth, operating margin, investment rate, and the market-implied forecast period. Then compare those with your own view. The authors publish a free reverse-DCF spreadsheet. — [Motley Fool Q&A with the authors](https://www.fool.com/investing/2022/01/19/expectations-investing-qanda-mauboussin-rappaport); [review](https://cfapath.substack.com/p/expectations-investing)
- Discount-rate inputs, Jan 2026: US T-bond 3.95 %, ERP 4.46 %. Sector costs of capital: US Software S&A 9.34 %, Semiconductor 10.55 %, Software (Entertainment) 8.45 %, Retail (General) 7.27 %, total market 6.96 %. Europe Software S&A 7.64 % in EUR. — [wacc.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/wacc.xls); [waccEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/waccEurope.xls)
- Implied growth table (computed by the researcher; code self-checked so that the solved growth reprices EV exactly).
  - Model: EV = Σ_{t=1..10} FCF₀(1+g)^t/(1+r)^t + FCF₁₀(1+g_T)/((r−g_T)(1+r)^10), with g_T = 3.95 %.
  - The "perpetuity g\*" column uses EV = FCF(1+g)/(r−g), so g\* = (r·EV − FCF)/(EV + FCF).
  - r values are the Damodaran Jan 2026 costs of capital above.

| FCF/EV | r = 7.27 % (Retail Gen.) | r = 8.45 % (Software Ent.) | r = 9.34 % (Software S&A) | r = 10.55 % (Semis) |
|---|---|---|---|---|
| 1 % | 10y g 18.2 % (perp. 6.2 %) | 22.7 % (7.4 %) | 25.6 % (8.3 %) | 29.1 % (9.5 %) |
| 2 % | 9.6 % (5.2 %) | 13.7 % (6.3 %) | 16.3 % (7.2 %) | 19.5 % (8.4 %) |
| 3 % | 4.7 % (4.1 %) | 8.5 % (5.3 %) | 11.0 % (6.2 %) | 14.0 % (7.3 %) |
| 4 % | 1.3 % (3.1 %) | 4.9 % (4.3 %) | 7.3 % (5.1 %) | 10.2 % (6.3 %) |
| 5 % | −1.4 % (2.2 %) | 2.2 % (3.3 %) | 4.4 % (4.1 %) | 7.2 % (5.3 %) |

**Morningstar price/fair-value bands**
- "Morningstar Margin of Safety and Star Rating Bands" (price/fair value), as printed in a Morningstar equity report:

| Uncertainty | 5★ (≤) | 4★ | 3★ | 2★ | 1★ (≥) |
|---|---|---|---|---|---|
| Low | 0.80 | 0.80–0.95 | 0.95–1.05 | 1.05–1.25 | 1.25 |
| Medium | 0.70 | 0.70–0.90 | 0.90–1.10 | 1.10–1.35 | 1.35 |
| High | 0.60 | 0.60–0.85 | 0.85–1.15 | 1.15–1.55 | 1.55 |
| Very High | 0.50 | 0.50–0.80 | 0.80–1.25 | 1.25–1.75 | 1.75 |
| Extreme | "uncertainty too high to estimate" | | | | |

  — [Morningstar report on UCB SA (PDF hosted by VFB), p. 17](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf)
- The same page lists the underlying Morningstar methodology documents: Comprehensive Equity Research Methodology, Uncertainty, Cost of Equity, DCF Valuation Model, Stewardship. — [same PDF](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf)
- Price/fair value is above 1.00 when the price exceeds Morningstar's fair value estimate and below 1.00 when it is lower. — [Morningstar, Price/Fair Value](https://www.morningstar.com/investing-terms/price-fair-value)

**Analyst target prices**
- Bradshaw, Brown & Huang (Review of Accounting Studies 18(4), 2013), 12-month targets 2000–2009:
  - Target-implied returns exceed actual returns by **15 %** on average.
  - Absolute forecast errors average **45 %**.
  - Analysts show no persistent differential ability.
  - A citing Harvard paper says fewer than half of firms reach the target within 12 months.

  — [IDEAS](https://ideas.repec.org/a/spr/reaccs/v18y2013i4d10.1007_s11142-012-9216-5.html)
- Da & Schaumburg (2011): target prices are informative only as **within-industry relative** valuations. — [EconPapers](https://econpapers.repec.org/RePEc:eee:finmar:v:14:y:2011:i:1:p:161-192)

### Inferences
- **Reading the reverse-DCF table.** A US software company with a 3 % FCF yield is priced for about 11 % FCF growth for 10 years, then 3.95 % forever. A semiconductor company with a 2 % FCF yield needs about 19.5 %.
- **Points from the reverse DCF.** Compare the implied 10-year g with the expected growth: analysts' 5-year EPS growth for the company, or Damodaran's sector g5 (US Software S&A 22.8 %, Semis 22.9 %, total market 14.0 %). Skip the test when FCF ≤ 0. The calculation is about 20 lines of code with bisection.
- **Fair value without analysts:**
  - FV per share = mean of [(sector EV/EBIT × company EBIT − net debt) ÷ shares] and [sector Agg PE × trailing EPS].
  - Use the regional Damodaran table and skip a component whose input is ≤ 0.
  - Then P/FV → star band → action: 5★ Acheter, 4★ Renforcer, 3★ Garder, 2★ Alléger, 1★ Vendre.
- **Uncertainty level proxy.** Morningstar's uncertainty rating is analyst-set. A transparent app proxy, offered as a design suggestion rather than a sourced rule:
  - Low: profitable 10 years and beta < 0.8.
  - Medium: default.
  - High: forward P/E > 30 or revenue growth > 20 %, which covers most US large-cap tech.
  - Very High: EBIT ≤ 0.
- **Analyst targets.** Show the target and its upside as context only, never as points. Its absolute bias (+15 points) and error (45 %) are too large, and the useful within-industry ranking needs many peers, which a personal app does not have.

### Gaps
- Morningstar's own methodology PDF (q4cdn.com) and alphaarchitect.com returned HTTP 403. The star bands come from a Morningstar report reproduced by VFB, and the PDF text was partly garbled; the column-to-star mapping was reconstructed from the monotonic ordering of the printed values. The report's date is not visible in the extracted text.
- No fetched evidence on how Morningstar star ratings themselves predicted returns.
- No fetched source states a canonical reverse-DCF forecast horizon. The 10-year horizon is a common practitioner choice. Terminal growth = risk-free rate is a standard Damodaran convention that was not re-verified here.

---

## Q9. Shareholder yield (dividends + net buybacks): evidence and formula

### Takeaway
Payout yield (dividends + repurchases) and net payout yield (dividends + repurchases − issuance) predict returns better than dividend yield. Dividend yield's predictive power disappears once total payout is controlled for, and a high-minus-low net payout portfolio is a priced factor. Shareholder yield is part of O'Shaughnessy's value composite. For SBC-heavy tech, measure net buybacks from the **change in diluted share count**, not from cash-flow lines alone.

### Cited Findings
- Boudoukh, Michaely, Richardson & Roberts, "On the Importance of Measuring Payout Yield: Implications for Empirical Asset Pricing" (JF 62(2), 2007, pp. 877–915; NBER w10651, 2004):
  - Payout = dividends + repurchases; net payout = payout − equity issuance.
  - Using payout and net payout yields gives statistically and economically significant time-series predictability.
  - Any association between dividends and returns disappears once payout yield is included.
  - Cross-sectionally, the high-minus-low payout-yield portfolio is a priced factor.

  — [NBER](https://www.nber.org/papers/w10651); [JF version (Wharton)](https://finance.wharton.upenn.edu/~mrrobert/resources/Publications/PayoutPredJF2007.pdf); [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:62:y:2007:i:2:p:877-915)
- O'Shaughnessy's value composite includes shareholder yield alongside P/S, P/E, EBITDA/EV and FCF/EV. — [AAII](https://www.aaii.com/journal/article/finding-value-and-financial-strength-based-on-what-works-on-wall-street)
- SBC is a large share of revenue in tech, Jan 2026 aggregates: US Software S&A 7.8 %, US Software (Internet) 14.9 %, US Semiconductor 5.0 %, Europe Software S&A 4.1 %. — [margin.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/margin.xls); [marginEurope.xls](https://pages.stern.nyu.edu/~adamodar/pc/datasets/marginEurope.xls)

### Inferences
- **Formula for the app (trailing 12 months):**
  - Net shareholder yield = dividend yield + net buyback yield.
  - Dividend yield = dividends paid ÷ market cap.
  - Net buyback yield = −(diluted shares now − diluted shares 12 months ago) ÷ diluted shares 12 months ago.
  - The share-count version nets out RSU and option dilution, which cash "issuance of stock" lines miss: RSUs are issued without cash.
- **Fallback** if share counts are unavailable: (dividends paid + repurchases − issuance of stock) ÷ market cap, from the cash-flow statement.
- **Scoring.** Use it as a small symmetric modifier (Q10): bonus for a high net yield, penalty for net dilution. The evidence is cross-sectional and the effect is modest.

### Gaps
- Faber's *Shareholder Yield* (2013), including the debt-paydown variant, and its numbers were not retrieved.
- No source gives sector benchmarks for shareholder yield, and Damodaran's datasets have none. The ≥ 4 % bonus threshold below is a judgment call.

---

## Q10. Recommended thresholds and point values for a fixed, transparent rule-based rating

### Takeaway
Score valuation **relative to the Damodaran sector of the right region** with five inputs worth −6 to +6 in total:
- EV/EBIT relative (±2);
- P/E relative (±1);
- PEG relative (±1);
- reverse-DCF growth gap (±1);
- net shareholder yield (±1).

Map the total to the five actions. Alternatively, compute a sector-multiple fair value and use Morningstar's P/FV bands, which map one-to-one onto the five actions. Every threshold below is a **design proposal (inference)** anchored on the sourced material above. None comes from a study that validated these exact cut-offs.

### Cited Findings
Anchors used for the thresholds:
- Morningstar P/FV bands by uncertainty: High 0.60 / 0.85 / 1.15 / 1.55; Medium 0.70 / 0.90 / 1.10 / 1.35. — [Morningstar report via VFB](https://vfb.be/Media/Default/Aandeel%20in%20de%20kijker/UCB_SA.pdf)
- EBIT/EV, EBITDA/EV and FCF/EV are the best single value ratios; P/E and B/M are weaker. — [CXO Advisory on Gray & Vogel](https://www.cxoadvisory.com/fundamental-valuation/40-year-valuation-ratio-horse-race/); [Loughran & Wellman](https://ideas.repec.org/a/cup/jfinqa/v46y2012i06p1629-1650_00.html); [CFA Institute review of Quantitative Value](https://blogs.cfainstitute.org/investor/2013/04/09/book-review-quantitative-value)
- Composites are more consistent than single ratios. — [AAII on O'Shaughnessy](https://www.aaii.com/journal/article/finding-value-and-financial-strength-based-on-what-works-on-wall-street)
- Within-industry measurement is more precise. — [Asness, Porter & Stevens](https://www.aqr.com/Insights/Research/Working-Paper/Predicting-Stock-Returns-Using-IndustryRelative-Firm-Characteristics)
- Lynch's PEG anchors (1 fair, 0.5 very positive, 2 very negative). — [Validea](https://blog.validea.com/learn-from-peter-lynch-but-dont-think-you-can-replicate-him/)
- Analyst long-term growth is about 2× realized. — [McKinsey](https://www.mckinsey.com/capabilities/strategy-and-corporate-finance/our-insights/equity-analysts-still-too-bullish)
- Net payout yield is priced. — [Boudoukh et al.](https://www.nber.org/papers/w10651)
- Large-cap value has underperformed growth since 2007 (−2.93 %/yr, computed). — [Ken French Data Library](https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html)

### Inferences (proposed rules)

**Step 0: benchmark selection**
- Industry: ticker override (indname.xls), then the Yahoo map, then Total Market (without financials) (Q7).
- Region: US or Europe table.
- Financials (banks, insurers, and V/MA, which Damodaran files as Financial Svcs.): EV metrics are not meaningful. Score only P/E (±2 instead of ±1) and the shareholder yield.
- Invalid benchmark (N < 10 or ⚠ row): use the parent group or the regional total ex-financials.

**Step 1: points.** M = company multiple ÷ sector multiple, with matching definitions.

| # | Input | Rule (bands) | Points |
|---|---|---|---|
| A | EV/EBIT relative (company trailing EV/EBIT ÷ sector EV/EBIT, positive-EBITDA firms) | M ≤ 0.60 · 0.60–0.85 · 0.85–1.15 · 1.15–1.55 · ≥ 1.55 (Morningstar "High" bands) | +2 · +1 · 0 · −1 · −2 |
| A′ | If EBIT ≤ 0: EV/Sales relative instead | same bands, but positive points capped at 0 | 0 … −2, flag "non mesurable" |
| B | P/E relative (trailing P/E ÷ sector Agg PE, money-making firms) | M ≤ 0.70 · 0.70–1.35 · ≥ 1.35 (Morningstar "Medium" edges) | +1 · 0 · −1 (EPS ≤ 0 → 0, flag) |
| C | PEG relative (company trailing P/E ÷ (g5 × 100), growth capped at 30 %, ÷ sector PEG) | ≤ 0.70 · 0.70–1.35 · ≥ 1.35 | +1 · 0 · −1 (g ≤ 0 or EPS ≤ 0 → 0) |
| D | Reverse DCF gap (implied 10-y FCF growth g_impl at sector cost of capital, terminal 3.95 %, vs expected growth g_exp = company 5-y EPS growth, else sector g5) | g_impl ≤ g_exp − 5 pp · within ±5 pp · ≥ g_exp + 5 pp | +1 · 0 · −1 (FCF ≤ 0 → 0, flag) |
| E | Net shareholder yield (dividends + net reduction of diluted shares, TTM) | ≥ 4 % · 0–4 % · < 0 (net dilution) | +1 · 0 · −1 |

**Step 2: mapping the valuation score S (−6…+6) to an action**, if valuation is used alone:
- S ≥ +4 → Acheter
- +2 ≤ S ≤ +3 → Renforcer
- −1 ≤ S ≤ +1 → Garder
- −3 ≤ S ≤ −2 → Alléger
- S ≤ −4 → Vendre

Safeguards:
- If two or more inputs are flagged (missing or ≤ 0), cap the action at Garder ("données insuffisantes").
- Hysteresis: change the displayed action only after two consecutive refreshes in the new band, or a move of at least 1 point beyond the band edge. This stops prices oscillating around a threshold from flipping the action.

**Equivalent alternative: P/FV route.**
- FV = mean of the EV/EBIT-implied and P/E-implied values from the sector table (Q8).
- Apply Morningstar's bands for the chosen uncertainty level. "High" is the proposed default for US large-cap tech: P/FV ≤ 0.60 Acheter, 0.60–0.85 Renforcer, 0.85–1.15 Garder, 1.15–1.55 Alléger, ≥ 1.55 Vendre.
- This is the easiest form to explain to the user: "le cours vaut 0,82 × la valeur estimée selon les multiples du secteur".

**Weighting in the overall rating**
- Keep valuation at about 30–40 % of the final score, alongside quality and momentum (other notes).
- Do not let valuation alone produce "Vendre" for a holding with strong quality and momentum. Large-cap growth beat large-cap value by about 3.4 %/yr from 2007 to 2026 (13.2 % vs 9.8 %), and value and momentum are negatively correlated.

**Worked numbers with the Jan 2026 US table** (illustrative):

| Company metric | Sector benchmark | M | Points |
|---|---|---|---|
| EV/EBIT 26 | Software S&A 32.4 | 0.80 | +1 |
| EV/EBIT 26 | Semiconductor 44.3 | 0.59 | +2 |
| EV/EBIT 26 | Total market ex-fin 25.7 | 1.01 | 0 |
| Trailing P/E 45 | Software S&A 37.5 | 1.20 | 0 |
| Trailing P/E 45 | Software (Entertainment) 29.6 | 1.52 | −1 |

### Gaps
- None of the specific cut-offs (0.60 / 0.85 / 1.15 / 1.55 applied to relative multiples, ±5 pp, 4 % yield, score-to-action mapping) has been backtested. They are borrowed from Morningstar's P/FV bands and practitioner conventions. A backtest on historical Damodaran tables (his archives keep prior years) would be needed to calibrate them.
- Yahoo field availability for EBIT, FCF, diluted shares 12 months ago and 5-year growth estimates was not verified in this research.
