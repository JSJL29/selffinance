# Quality and financial-health signals for a rule-based stock rating (Acheter / Renforcer / Garder / Alléger / Vendre)

Conventions used in these notes:
- [ROBUST] = survives independent replication (value-weighted, NYSE breakpoints, large caps) and/or international tests.
- [WEAKENED] = effect much smaller in replications or after publication, or not significant in large caps / value-weighted tests.
- Compustat item names (REVT, COGS, AT, IB, OANCF, DLTT, ACT, LCT...) are kept where the source uses them, so the formulas can be mapped to any data feed.
- "Snapshot" = needs only the latest fiscal year / TTM; "N-year" = needs N fiscal years of statements.
- Everything under "Inferences" is my reasoning from the cited findings (including all proposed point values); it is not a sourced fact.

## 1. Piotroski F-score (2000): exact criteria, evidence on value vs growth / large caps, replications

### Takeaway
The F-score is nine binary accounting signals (profitability, leverage/liquidity, operating efficiency). It still separates winners from losers out of sample, in Europe and among large caps. In replications its premium is much smaller with value weighting, and it is largely explained by a profitability (ROE) factor. It is most useful as a negative screen (low F = avoid/trim) rather than as a buy signal on its own.

### Cited Findings
- **Exact definitions (sum of 9 indicators, each 1 if the condition holds, 0 otherwise)**, as implemented in Hou, Xue & Zhang's replication (Compustat items) — [Hou, Xue & Zhang, NBER w23394, App. A.4.21](https://www.nber.org/papers/w23394.pdf):
  1. F_ROA: ROA = income before extraordinary items (IB) / one-year-lagged total assets (AT) > 0.
  2. F_CFO: CFO / lagged AT > 0, with CFO = net cash flow from operating activities (OANCF) (or funds from operations minus change in working capital if OANCF missing).
  3. F_ΔROA: current ROA minus prior-year ROA > 0.
  4. F_ACCRUAL: CFO/A > ROA (cash flow exceeds earnings).
  5. F_ΔLEVER: change in long-term debt (DLTT) / average of current and lagged total assets < 0 (leverage falls).
  6. F_ΔLIQUID: change in current ratio (ACT/LCT) > 0.
  7. EQ_OFFER: 1 if the firm did not issue common equity during the year (issuance = sale of common and preferred stock SSTK minus increase in preferred stock).
  8. F_ΔMARGIN: change in gross margin ((SALE − COGS)/SALE) > 0.
  9. F_ΔTURN: change in asset turnover (sales / lagged total assets) > 0.
- The same nine conditions are stated in Walkshäusl's international study (leverage there = long-term debt / total assets; turnover = sales / lagged total assets) — [Walkshäusl 2020, J. Asset Management](https://epub.uni-regensburg.de/44019/1/Walksh%C3%A4usl2020_Article_PiotroskiSFSCOREInternationalE.pdf).
- **Original evidence**: US firms in the top book-to-market quintile, 1976–1996; long high-F / short low-F among value firms earned 23.5% p.a. (equal-weighted) / 23.0% p.a. (market-adjusted) — [Walkshäusl 2020, Table 1](https://epub.uni-regensburg.de/44019/1/Walksh%C3%A4usl2020_Article_PiotroskiSFSCOREInternationalE.pdf). Secondary summaries report the paper's claim that selecting financially strong high-BM firms raises the value investor's return by at least 7.5% a year — [Validea summary](https://blog.validea.com/joseph-piotroski-separating-winners-from-losers-in-value-investing/) (secondary).
- Piotroski reports the strategy works best in "slow information dissemination environments"; an earlier version contrasts these with large firms, firms with analyst following and high share-turnover firms where it is less effective — [Piotroski paper copy (Ivey-hosted)](https://test2.ivey.uwo.ca/media/3775523/value_investing_the_use_of_historical_financial_statement_information.pdf) (wording via search excerpt; full text not read).
- **Growth/glamour stocks**: Piotroski & So (2012, US 1972–2010) use the BM × FSCORE interaction (10.03% p.a. size-adjusted). In the US, Asia-Pacific and Europe, value-growth returns are concentrated among value stocks with high F-scores and growth stocks with low F-scores, i.e. low-F glamour stocks are the losers — [Walkshäusl 2020, Table 1 and intro](https://epub.uni-regensburg.de/44019/1/Walksh%C3%A4usl2020_Article_PiotroskiSFSCOREInternationalE.pdf).
- **International, post-publication (2000–2018)**: 20 developed non-US markets and 15 emerging markets (on average 6,787 developed-market firms per month). F 7–9 vs F 0–3, equal-weighted, size-adjusted, monthly — [Walkshäusl 2020, Table 3](https://epub.uni-regensburg.de/44019/1/Walksh%C3%A4usl2020_Article_PiotroskiSFSCOREInternationalE.pdf):
  - Developed EAFE, all firms: 0.79% (t = 6.5), about 9.9% a year; large caps (top size tercile): 0.62% (t = 4.0).
  - Europe, all firms: 1.08% (t = 7.1); Europe large caps: 0.54% (t = 2.8).
  - Emerging markets: 0.95% (t = 9.6), about 12.0% a year.
  - In European large caps, low-F firms earn −0.39%/month (t = −2.4) and high-F firms +0.15% (t = 3.2), so most of the spread comes from avoiding low-F stocks.
  - F-score keeps significant predictive power in all size segments after controlling for size, B/M, momentum, operating profitability and investment.
- **Europe-specific studies**: Walkshäusl (2017, Europe 1990–2013) 0.84% p.m. (size-adjusted); Tikkanen & Äijö (2018, European value firms 1992–2014) 8.00% to 17.33% p.a. (EW); Walkshäusl (2019, Europe 1990–2017) 1.03% p.m. — [Walkshäusl 2020, Table 1](https://epub.uni-regensburg.de/44019/1/Walksh%C3%A4usl2020_Article_PiotroskiSFSCOREInternationalE.pdf); F-score screening "significantly improves the performance of all investigated" European value strategies — [Tikkanen & Äijö 2018](https://link.springer.com/article/10.1057/s41260-018-0098-3).
- [WEAKENED] **Value-weighting caveat**: Hyde (2018, Australia) finds 1.31% p.m. equal-weighted (significant) but 0.52% value-weighted (not significant); Ng & Shen (2019, 5 Asian markets) find 0.71% p.m. EW vs 0.26% p.m. VW — [Walkshäusl 2020, Table 1](https://epub.uni-regensburg.de/44019/1/Walksh%C3%A4usl2020_Article_PiotroskiSFSCOREInternationalE.pdf).
- [WEAKENED] **US replication (NYSE breakpoints, value-weighted)**: the quarterly F-score (Fq) high-minus-low decile earns 0.58%, 0.53% and 0.42% per month (t = 2.47, 2.52, 2.22) at 1-, 6- and 12-month horizons, but its q-factor alphas are insignificant (0.13%, 0.15%, 0.07%); the ROE factor explains it — [Hou, Xue & Zhang](https://www.nber.org/papers/w23394.pdf). A secondary summary of the paper lists the annual F-score among anomalies that failed this replication — [CXO Advisory](https://www.cxoadvisory.com/big-ideas/most-stock-anomalies-fake-news/); [Alpha Architect](https://alphaarchitect.com/replicating-anomalies/) (search-snippet attribution between the two not pinned down; not verified in the paper's tables).

### Inferences
- For US large-cap tech, the F-score is still worth computing, but as a **trend / deterioration detector**: European and EAFE large-cap results show the low-F bucket (0–3) underperforming far more than the high-F bucket outperforms. Suggested rule: F ≤ 3 triggers a downgrade (at most Alléger, unless other pillars are excellent); F 4–6 is neutral; F ≥ 7 adds points but does not justify "Acheter" alone.
- Proposed points (out of 15 for a "trend" pillar): F 8–9 = 15; F 7 = 12; F 5–6 = 8; F 4 = 4; F 0–3 = 0.
- **Data needs (3 fiscal years)**: ΔROA with lagged assets needs AT for t, t−1 and t−2, plus IB, CFO, DLTT, ACT, LCT, SALE, COGS for t and t−1, and equity issuance for t. Everything else is snapshot.
- **Tech pitfalls**:
  - SaaS firms with GAAP losses driven by stock-based compensation automatically fail signals 1 and 3 when losses persist, but pass signal 4 (CFO > NI), because SBC is added back in CFO.
  - Signal 7 (no equity issuance) ignores SBC dilution (no cash issuance), so it should be paired with the net share-count change (section 6).
  - Semiconductor cyclicality flips ΔMARGIN, ΔTURN and ΔROA together, so a cyclical downturn can drop a high-quality chipmaker to F ≤ 4. A multi-year view or a sector-cycle caveat is needed.
- Banks and insurers: the current ratio, gross margin and turnover signals are not meaningful, so exclude them (see section 2 and the cross-cutting pitfalls in section 7).

### Gaps
- The original Piotroski abstract text was not retrieved first-hand (JSTOR paywall); the "7.5%" figure is from secondary summaries.
- I did not extract HXZ's annual F-score decile return from the tables (only the quarterly Fq results and a secondary claim that the annual F fails).
- No value-weighted, large-cap-only US study of the F-score after 2018 was found.

## 2. Altman Z, Z' and Z'' — formulas, zones, fit for tech/software, limits

### Takeaway
The original Z (1968) is a manufacturing-firm bankruptcy discriminant. For non-manufacturers (software, internet) Altman's Z'' drops the sales/assets term and uses book equity. Zones: Z'' > 2.6 safe, 1.1–2.6 grey, < 1.1 distress. Z predicts default reasonably well, including in Europe, but does **not** predict stock returns in replications. In a rating it belongs as a safety red flag, not as an alpha signal.

### Cited Findings
- **Original Z (public manufacturers)**: Z = 1.2·X1 + 1.4·X2 + 3.3·X3 + 0.6·X4 + 1.0·X5, where:
  - X1 = working capital / total assets;
  - X2 = retained earnings / total assets;
  - X3 = EBIT / total assets;
  - X4 = market value of equity / total liabilities;
  - X5 = sales / total assets.
  - Zones: Z > 2.99 safe; 1.81–2.99 grey; Z < 1.81 distress. Sample: 66 manufacturers, half bankrupt, assets > $1M.
  - Accuracy: about 72% two years ahead (Type II error 6%) in the original test, and 80–90% one year ahead in later tests through 1999 (Type II error ~15–20%).
  - Source: [Wikipedia: Altman Z-score (citing Altman 1968, 2000)](https://en.wikipedia.org/wiki/Altman_Z-score).
- **Z'' (non-manufacturers)**: Z'' = 6.56·X1 + 3.26·X2 + 6.72·X3 + 1.05·X4, with X1 = (current assets − current liabilities)/total assets, X2 = retained earnings/total assets, X3 = EBIT/total assets and X4 = **book** value of equity / total liabilities. Zones: > 2.6 safe; 1.1–2.6 grey; < 1.1 distress. The **emerging-market version** adds a constant: Z''(EM) = 3.25 + 6.56·X1 + 3.26·X2 + 6.72·X3 + 1.05·X4 — [Wikipedia: Altman Z-score](https://en.wikipedia.org/wiki/Altman_Z-score).
- Not recommended for financial companies (opaque balance sheets, off-balance-sheet items); modern default models rely more on market data — [Wikipedia: Altman Z-score](https://en.wikipedia.org/wiki/Altman_Z-score).
- **Europe / international**: Altman, Iwanicz-Drozdowska, Laitinen & Suvas (2017, JIFMA) test Z'' (no sales/assets ratio) on firms from 31 European and 3 non-European countries. The general model's prediction accuracy is about 0.75 (AUC), and above 0.90 with country-specific estimation and extra variables — [JIFMA 2017 abstract (vLex)](https://international.vlex.com/vid/financial-distress-prediction-in-855618057).
- [WEAKENED, as a return predictor] In the US replication (NYSE breakpoints, VW), high-minus-low Z-score deciles earn between 0.01% (t = 0.06) and −0.09% (t = −0.46) per month: not significant at any horizon. O-score and credit ratings are also insignificant, and "the distress anomaly is virtually nonexistent" — [Hou, Xue & Zhang](https://www.nber.org/papers/w23394.pdf).
- AQR's QMJ still uses Altman's Z (original form, Z = (1.2 WC + 1.4 RE + 3.3 EBIT + 0.6 ME + SALE)/AT) and Ohlson's O-score as part of its "safety" component — [Asness, Frazzini & Pedersen 2019, appendix](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf).

### Inferences
- **Which version for tech/software?** Use **Z''**: sales/assets (X5) is industry-driven, and asset-light software has low turnover relative to manufacturers. A semiconductor maker (manufacturer) could use the original Z, but using Z'' for every holding keeps the rules uniform.
- **Tech-specific distortions of Z''**:
  - X2 (retained earnings) is negative for young SaaS firms with an accumulated deficit, and buyback-heavy firms can also have depressed retained earnings.
  - X4 uses book equity, which goes negative after large buybacks, so Z'' can fall into "distress" for a cash-rich, highly profitable company.
  - Rule: if the firm is net cash (cash > total debt) and has positive CFO, ignore a low Z'' (or cap the penalty).
- Proposed use: Z'' < 1.1 with net debt > 0 is a red flag that caps the rating at "Alléger". Z'' 1.1–2.6 scores half points; > 2.6 scores full points (e.g. 0 / 3 / 6 out of 6 in a safety pillar). Never use Z to upgrade a stock: it carries no return premium in replications.
- **Data needs (snapshot)**: one balance sheet + TTM EBIT (+ market cap for the original Z). Exclude banks, insurers and REITs.

### Gaps
- The Altman (2000) NYU PDF and the MDPI 2018 review could not be retrieved (HTTP 500/403), so the Z' (private-firm) coefficients and cut-offs, and the Z''(EM) bond-rating equivalents, are **not verified** here. Z' is irrelevant for listed holdings anyway.
- No study testing Z/Z'' specifically on large-cap software companies was found.

## 3. Beneish M-score — formula, thresholds, worth including?

### Takeaway
The M-score is an 8-ratio probit model of earnings manipulation; a score above −1.78 flags a likely manipulator. It catches about half of manipulators before public discovery and its high-score firms underperform. It suits a red-flag rule ("à vérifier"), not a points pillar, and it does not apply to financials.

### Cited Findings
- **Formula (8 variables)**: M = −4.84 + 0.92·DSRI + 0.528·GMI + 0.404·AQI + 0.892·SGI + 0.115·DEPI − 0.172·SGAI + 4.679·TATA − 0.327·LVGI — [Wikipedia: Beneish M-score](https://en.wikipedia.org/wiki/Beneish_M-score). The same coefficients appear in practitioner sources — [daytrading.com](https://daytrading.com/beneish-m-score) (secondary).
- **Index definitions** (t = current year, t−1 = prior year) — [Wikipedia: Beneish M-score](https://en.wikipedia.org/wiki/Beneish_M-score):
  - DSRI = (Receivables_t/Sales_t) / (Receivables_t−1/Sales_t−1)
  - GMI = gross margin_t−1 / gross margin_t
  - AQI = [1 − (current assets + PP&E + securities)/total assets]_t / [same]_t−1
  - SGI = Sales_t / Sales_t−1
  - DEPI = depreciation rate_t−1 / depreciation rate_t, where depreciation rate = Dep/(Dep + PP&E)
  - SGAI = (SG&A/Sales)_t / (SG&A/Sales)_t−1
  - LVGI = [(current liabilities + LT debt)/total assets]_t / [same]_t−1
  - TATA = (income from continuing operations − CFO) / total assets
- **Threshold**: M > −1.78 means a likely manipulator; below −1.78, unlikely. The model is probabilistic and financial institutions are excluded — [Wikipedia](https://en.wikipedia.org/wiki/Beneish_M-score). Some secondary sources also cite −2.22 as a "no manipulation" line — [search-reported secondary summary; not verified]; GuruFocus warns that a score above −1.78 does not prove manipulation and a score below it is not automatically safe — [GuruFocus](https://www.gurufocus.com/term/mscore).
- **Original sample**: 74 manipulators vs Compustat firms matched on 2-digit SIC, 1982–92; the model identifies about half of the manipulators before public discovery — [CFA Institute, FAJ 1999 abstract](https://rpc.cfainstitute.org/en/research/financial-analysts-journal/1999/the-detection-of-earnings-manipulation). Commonly cited (secondary, not verified): 76% of manipulators correctly flagged and 17.5% of non-manipulators falsely flagged.
- Cornell students reportedly flagged Enron with the M-score in 1998 while analysts still recommended it — [Wikipedia](https://en.wikipedia.org/wiki/Beneish_M-score).
- **Return predictability**: Beneish, Lee & Nichols (FAJ 2013) find that higher M-score firms earn lower subsequent returns within every decile of size, B/M, momentum, accruals and short interest. The effect is strongest among low-accrual stocks: −19.8% size-adjusted 12-month spread between high- and low-M firms in the lowest-accrual quintile. They attribute it to the M-score forecasting accrual changes — [CFA Institute FAJ 2013](https://rpc.cfainstitute.org/en/research/financial-analysts-journal/2013/earnings-manipulation-and-expected-returns); [SSRN 2241717](https://papers.ssrn.com/abstract=2241717). A secondary summary puts the risk-adjusted spread at just under 1% a month (not verified).

### Inferences
- **Worth including as a flag, not as points.** Rule: M > −1.78 sets an "alerte qualité comptable" flag. If it coincides with a failing F-score accrual signal (CFO < NI), cap the rating at "Garder" and show the reason. Do not auto-sell: false-positive rates are material.
- **Growth-tech caution**: SGI (sales growth) has a large positive weight (0.892), so a fast-growing SaaS or cloud company mechanically gets a higher M. For firms growing > 30%/yr, show the M-score but do not penalize unless TATA (accruals) or DSRI (receivables) is also elevated.
- **Data needs (2 fiscal years)**: receivables, sales, COGS, current assets, PP&E, securities, total assets, depreciation, SG&A, current liabilities, LT debt, income from continuing operations and CFO, for t and t−1.

### Gaps
- No European-sample test of the M-score was found.
- No post-2013 replication of the M-score return effect (HXZ/JKP style) was found.
- The 76% / 17.5% accuracy figures and the −2.22 threshold are secondary-source only.

## 4. Which profitability measure is most robust: gross profitability (Novy-Marx), operating profitability (FF RMW), ROE, ROIC (Greenblatt) or cash-based operating profitability (Ball et al.)?

### Takeaway
Cash-based operating profitability scaled by total assets is the most robust single profitability predictor in independent US replication. Gross profitability (GP/A) works, including among large caps and internationally, but it is partly an investment effect. Fama-French's OP/book-equity and Greenblatt's ROC are weaker. For R&D-heavy tech, measures that sit above R&D and SG&A (GP/A) or add R&D back (cash-based OP) are conceptually better than ROE.

### Cited Findings
- **Gross profitability (Novy-Marx 2013)** — [Novy-Marx, NBER w15940](https://www.nber.org/system/files/working_papers/w15940/w15940.pdf):
  - Formula: GP/A = (REVT − COGS) / AT. Quintiles use NYSE breakpoints, rebalanced each June; financial firms (SIC 6) are excluded; sample 7/1963–12/2009.
  - Most minus least profitable quintile: 0.33%/month (t = 2.63), value-weighted; Fama-French 3-factor alpha 0.55%/month (t = 4.75). Profitable firms earn more despite being growth-tilted.
  - GP/A has roughly the same power as book-to-market, "completely subsumes the earnings based measure," and has more power than free-cash-flow profitability.
  - Rationale: lower lines of the income statement are polluted by advertising, sales commissions, R&D and organizational investment that depress current earnings.
  - **Large caps**: among the largest stocks the profitability spread is 29 bp/month (t = 2.05) vs 16 bp (t = 1.06) for value; a 50/50 mix has a Sharpe ratio of 0.49.
  - Average GP/A is about 0.25–0.28 in every size quintile (large-cap quintile 0.27). Quintile means are approximately 0.10 / 0.20 / 0.30 / 0.43 / 0.69 from low to high (values read from a garbled PDF table; treat as approximate).
  - Including financial firms lowers the spread to 0.25% (t = 1.86), because their large asset bases put them in the low-GP/A portfolio.
- [WEAKENED] **US replication** (NYSE breakpoints, value-weighted, deciles) — [Hou, Xue & Zhang](https://www.nber.org/papers/w23394.pdf):
  - GP/A decile spread 0.38%/month (t = 2.62).
  - Scaled by **lagged** assets (Gla), only 0.16% (t = 1.04). HXZ argue the GP/A effect is confounded with investment, because GP/A = Gla / asset growth.
  - **Fama-French OP / book equity (Ope)** — the RMW sorting variable — is **insignificant**: 0.25%/month (t = 1.2); 0.07% with lagged book equity.
  - Ball et al. (2015) OP with R&D added back, scaled by assets: 0.37% (t = 1.87).
- [ROBUST] **Cash-based operating profitability (Ball, Gerakos, Linnainmaa & Nikolaev 2016)**:
  - Formula as implemented by HXZ: Cop = [REVT − COGS − XSGA + XRD (R&D added back, 0 if missing) − ΔAccounts receivable − ΔInventory − ΔPrepaid expenses + ΔDeferred revenue + ΔTrade accounts payable + ΔAccrued expenses] / AT (current total assets); missing changes are set to 0.
  - HXZ replication: decile spread 0.63%/month (t = 3.44) and q-factor alpha 0.69% (t = 4.77). With lagged assets, 0.53% (t = 3.02), alpha 0.74% (t = 4.89). It is one of the few profitability anomalies the q-factor model cannot explain.
  - Source: [Hou, Xue & Zhang](https://www.nber.org/papers/w23394.pdf).
- Ball et al.'s abstract: cash-based OP "outperforms measures of profitability that include accruals" and "subsumes accruals in predicting the cross section of average returns". Adding a cash-based OP factor raises a strategy's Sharpe ratio more than adding both an accruals factor and an accrual-including profitability factor — [Ball et al. 2016 abstract, EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:121:y:2016:i:1:p:28-45). A secondary summary says it predicts returns up to ten years ahead — [CXO Advisory](https://www.cxoadvisory.com/fundamental-valuation/cash-flow-part-of-profitability-as-a-stock-return-predictor) (not in the abstract; unverified).
- **Fama-French OP definition (RMW)**: (annual revenues − COGS − interest expense − SG&A) / (book equity + minority interest) for the fiscal year ending in t−1; portfolios formed in June of year t — [Ken French, variable definitions](https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/Data_Library/variable_definitions.html). RMW requires positive book equity for t−1 and non-missing revenues plus at least one of COGS, SG&A or interest expense — [Ken French, 5 factors 2x3](https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/Data_Library/f-f_5_factors_2x3.html).
- **International**:
  - In North America, Europe and Asia-Pacific, average returns rise with profitability (and fall with investment); Japan is the exception — [Fama & French 2017, JFE abstract](https://econpapers.repec.org/RePEc:eee:jfinec:v:123:y:2017:i:3:p:441-463).
  - Novy-Marx reports similar gross-profitability results in 19 developed markets (7/1990–10/2009) — [Hedge Fund Alpha summary](https://hedgefundalpha.com/strategies/the-profitability-factor-international-evidence/) (secondary).
  - Hanauer & Huber find that cash-based (accrual-adjusted) gross profitability beats other profitability measures internationally — [Alpha Architect](https://alphaarchitect.com/the-profitability-factor-international-evidence/) (secondary).
  - Chen & Sun (2018, 33 markets, 1990–2017) find the profitability effect in many countries, but its size is sensitive to methodology and weaker when value-weighted — [Hedge Fund Alpha](https://hedgefundalpha.com/strategies/the-profitability-factor-international-evidence/) (secondary).
- **Factor-zoo replication (2023)**: in Jensen, Kelly & Pedersen's 13-theme taxonomy, more than 75% of factors replicate in 10 of 13 themes; the exceptions are seasonality, leverage and size. When all themes are combined, **profitability**, investment and size get displaced from the tangency portfolio, i.e. their alpha is spanned by other themes such as quality — [Jensen, Kelly & Pedersen, NBER w28432](https://www.nber.org/system/files/working_papers/w28432/w28432.pdf). Replication rates in US mega- and large-cap subsamples are 77.3% and 81.5% (vs 84.0% overall) — [same](https://www.nber.org/system/files/working_papers/w28432/w28432.pdf).
- **ROE**: QMJ uses ROE = IB / book equity as one of six profitability inputs — [AFP 2019](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf). ROE breaks down under buyback-driven shrinking equity: Home Depot's ROE went from 26% (2013) to 594% (2018) — [Strategic Finance 2022](https://sfmagazine.com/articles/2022/september/the-downsides-of-stock-buybacks) (practitioner).
- **ROIC / Greenblatt**: return on capital = EBIT / (net working capital + net fixed assets), ranked together with earnings yield EBIT/EV — [GuruFocus on the Magic Formula](https://www.gurufocus.com/news/174784/how-to-beat-the-little-book-that-beats-the-market-an-analysis-of-the-magic-formula). Montier's backtest (as reported) found that return on capital "seems to bring little to the party" in the UK and US, and that a pure EBIT/TEV filter beat the full formula everywhere except Japan — [GuruFocus](https://www.gurufocus.com/news/174784/how-to-beat-the-little-book-that-beats-the-market-an-analysis-of-the-magic-formula) (secondary). An independent reconstruction finds alpha smaller than Greenblatt claimed and possibly driven by small caps — [Reasonable Deviations](https://reasonabledeviations.com/2020/06/08/greenblatt-magic-formula/).

### Inferences
- **Ranking for a phone-computed rule (most to least robust)**:
  1. Cash-based OP / assets
  2. GP/A
  3. ROA (IB / lagged AT)
  4. ROE
  5. Greenblatt ROC (no strong standalone evidence)
  6. FF OP / book equity (insignificant in VW replication; breaks with negative equity)
- **Suggested absolute thresholds** (no cross-section on the phone; calibrated on Novy-Marx's average GP/A of about 0.27 for large caps and quintile means of about 0.10–0.69): GP/A ≥ 0.40 strong; 0.20–0.40 average; < 0.20 weak. Cash-based OP/AT ≥ 0.15 strong; 0.05–0.15 average; ≤ 0 weak. These cut-offs are judgment calls and should be checked against the actual holdings' values.
- Proposed points (profitability pillar, 25 points): GP/A 0/4/8/12 for < 0.10 / 0.10–0.20 / 0.20–0.40 / ≥ 0.40; cash-based OP/AT 0/4/8/13 for ≤ 0 / 0–0.05 / 0.05–0.15 / ≥ 0.15.
- **Data needs**: GP/A is a snapshot (1 year; 2 balance sheets for the lagged-assets variant). Cash-based OP needs 2 balance sheets (changes in AR, inventory, prepaid, deferred revenue, AP and accrued expenses) plus R&D and SG&A for year t. ROE/ROA are snapshots (plus lagged denominators).
- **Tech pitfalls**:
  - GP/A favors asset-light software and search/advertising, but software COGS definitions vary (hosting costs, amortized capitalized software), so compare a company with itself over time as well as with absolute thresholds.
  - Cash-based OP adds back R&D and rewards growth in deferred revenue (SaaS billing in advance). That is economically sensible, but it flatters subscription firms relative to hardware and semiconductors.
  - Exclude banks and insurers (GP/A is meaningless; Novy-Marx excludes SIC 6).

### Gaps
- Novy-Marx's international table and JFE-version numbers were not read first-hand; international profitability evidence here is partly secondary.
- Unverified: one search snippet claimed Fama & French (2017) find the international profitability/investment patterns strong in small stocks but weaker in big stocks. Its source page could not be pinned down, so the size of the profitability premium among European large caps specifically is unconfirmed.
- No 2020–2026 performance update for profitability factors (US or Europe) was found.
- No academic test of Greenblatt's ROC as a standalone predictor was found (only practitioner backtests).

## 5. Accruals anomaly (Sloan 1996), its decline, and cash conversion (FCF / net income)

### Takeaway
Sloan's accrual anomaly (high accruals → low returns) was large in its original equal-weighted sample but has shrunk sharply. In the US it has largely disappeared since the early 2000s; it is subsumed by cash-based profitability and appears mainly in common-law countries. A simple cash-conversion check (CFO > NI; FCF − SBC versus NI) is still a sensible quality gate, but expect little alpha from it alone.

### Cited Findings
- **Formula** (Sloan balance-sheet method, as replicated):
  - Oa = (ΔCA − ΔCash) − (ΔCL − ΔSTD − ΔTP) − DP, where CA = current assets, CL = current liabilities, STD = debt in current liabilities, TP = income taxes payable and DP = depreciation and amortization.
  - From 1988 the cash-flow-statement method (Hribar-Collins) is used instead: Oa = NI − OANCF. It avoids distortions from acquisitions and divestitures.
  - Oa is scaled by lagged total assets.
  - Source: [Hou, Xue & Zhang, App. A.3.16](https://www.nber.org/papers/w23394.pdf).
- [WEAKENED] Sloan reported −10.4% per annum (t = −4.71) with equal-weighted, size-adjusted returns. HXZ's value-weighted, NYSE-breakpoint replication gives only −0.27%/month (t = −2.13). Its q-factor alpha remains significant, and Richardson et al.'s total accruals are insignificant — [Hou, Xue & Zhang](https://www.nber.org/papers/w23394.pdf).
- [WEAKENED] Green, Hand & Soliman (Management Science 2011): hedge returns to the accrual anomaly decayed in the US to the point of no longer being reliably positive. They attribute this mainly to more hedge-fund capital exploiting it and, more weakly, to a smaller mispricing signal — [IDEAS/RePEc](https://ideas.repec.org/a/inm/ormnsc/v57y2011i5p797-816.html). A later NYU Stern paper notes the anomaly generated significant excess returns for over four decades until 2002 — [NYU Stern working paper](https://www.stern.nyu.edu/sites/default/files/assets/documents/con_033123.pdf) (via search excerpt).
- **International**: across 20 countries, the anomaly is more likely in common-law countries (e.g. Australia, Canada, UK), in countries allowing extensive accrual accounting, and where share ownership is less concentrated — [Pincus, Rajgopal & Venkatachalam 2007, The Accounting Review](https://escholarship.org/uc/item/9cw8j8ns).
- **Subsumed**: cash-based operating profitability subsumes accruals in predicting returns — [Ball et al. 2016 abstract](https://econpapers.repec.org/RePEc:eee:jfinec:v:121:y:2016:i:1:p:28-45). JKP's "accruals" theme is among the 10 of 13 themes with a replication rate above 75% — [Jensen, Kelly & Pedersen](https://www.nber.org/system/files/working_papers/w28432/w28432.pdf).
- **Cash-conversion formulations already in published quality scores**:
  - Piotroski's ACCRUAL signal = 1 if CFO/lagged assets > ROA — [HXZ App. A.4.21](https://www.nber.org/papers/w23394.pdf).
  - QMJ's ACC = −(ΔWC − DP)/AT, with WC = ACT − LCT − CHE + DLC + TXP; QMJ's CFOA = (NI + DP − ΔWC − CAPX)/AT — [AFP 2019 appendix](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf).
- **SBC distortion of cash conversion**:
  - Mauboussin & Callahan frame SBC as two transactions (issuing shares, then paying employees with the proceeds) and recommend moving SBC from operating to financing cash flows. Common FCF (CFO − capex) is overstated when SBC is added back — [Morgan Stanley/Consilient Observer paper](https://eatonvance.com/content/dam/im/assets/publication/thought-leadership/consilient-observer/article_stockbasedcompensation.pdf) (content via search summary; PDF blocked).
  - Damodaran argues SBC is in-kind compensation, not a non-cash expense like depreciation, so it should not be added back casually — [Damodaran on stock-based compensation](https://aswathdamodaran.substack.com/p/stock-based-employee-compensation-14-02-13).
  - Analyst reports that ignore SBC as an expense are associated with equity overvaluation — [CLS Blue Sky Blog](https://clsbluesky.law.columbia.edu/2019/09/05/stock-based-compensation-financial-analysts-and-equity-overvaluation/?amp=1).

### Inferences
- **Proposed rules (earnings-quality pillar, 10 points)**:
  - CFO > NI (Piotroski accrual signal): 4 points.
  - SBC-adjusted cash conversion, (CFO − capex − SBC) / NI (only when NI > 0): ≥ 0.8 = 6; 0.5–0.8 = 3; < 0.5 = 0. If NI ≤ 0, use (CFO − capex − SBC) > 0: 3 points, else 0.
  - Thresholds are judgment calls; no academic source gives FCF/NI cut-offs.
- Show the "naive" FCF and the "FCF after SBC" side by side. For SaaS and observability companies, SBC can turn a positive "FCF margin" into a much smaller one. This also matters for the Rule of 40 (section 9).
- Treat accruals as a **quality check, not an alpha source**: the anomaly is weak in US large caps today, and cash-based profitability already captures it.
- **Data needs**: the cash-flow method (NI − CFO) is a snapshot (1 year); the balance-sheet method needs 2 balance sheets. SBC comes from the cash-flow statement.
- Acquisitive firms (large purchased working capital) distort the balance-sheet method, so prefer the cash-flow method (as HXZ do post-1988).

### Gaps
- No academic study gives FCF/NI or FCF-after-SBC thresholds, or tests them as return predictors.
- European post-2010 accrual-anomaly evidence was not found beyond Pincus et al. (2007).
- Mauboussin's paper was not read first-hand (403); its content is via search summary.

## 6. Asset growth / investment (Cooper-Gulen-Schill 2008; FF CMA) and net share issuance / buybacks (Pontiff-Woodgate 2008; Daniel-Titman 2006)

### Takeaway
Low asset growth and net share **reduction** predict higher returns. Both survive replication and international tests (issuance especially robust), but asset growth is far smaller value-weighted than originally reported. For SBC-heavy tech, the net split-adjusted share-count change is the single most useful "capital discipline" input, because it captures SBC dilution net of buybacks.

### Cited Findings
- **Asset growth (CGS 2008 / FF Inv)**: Inv = (total assets at fiscal year-end t−1 − total assets at t−2) / total assets at t−2, used in June of year t — [Ken French, variable definitions](https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/Data_Library/variable_definitions.html). CMA = ½(Small Conservative + Big Conservative) − ½(Small Aggressive + Big Aggressive) and requires total assets for t−2 and t−1 — [Ken French, 5 factors](https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/Data_Library/f-f_5_factors_2x3.html).
- Asset growth retains its forecasting ability among large-capitalization stocks — [CGS 2008 abstract, EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:63:y:2008:i:4:p:1609-1651). A secondary summary reports low-growth vs high-growth risk-adjusted returns of +9.1% vs −10.4% (equal-weighted, 1968–2003) — [CXO Advisory](https://www.cxoadvisory.com/?p=1499) (secondary).
- [WEAKENED] HXZ's replication: the high-minus-low asset-growth decile earns −0.46%/month (t = −2.92), vs −1.05% (t = −5.04) value-weighted and −1.73% (t = −8.45) equal-weighted in CGS (who used NYSE-Amex-NASDAQ breakpoints) — [Hou, Xue & Zhang](https://www.nber.org/papers/w23394.pdf).
- **International**: in 43 countries (non-financial stocks, 7/1982–6/2010), higher asset growth means lower returns in most markets. The effect is stronger in more developed and more efficiently priced markets, not tied to limits to arbitrage or accounting quality, and more consistent with optimal investment (q-theory) than with mispricing — [Watanabe, Xu, Yao & Yu 2013, JFE](https://econpapers.repec.org/RePEc:eee:jfinec:v:108:y:2013:i:2:p:529-563). Investment is negatively related to returns in North America, Europe and Asia-Pacific (not Japan) — [Fama & French 2017](https://econpapers.repec.org/RePEc:eee:jfinec:v:123:y:2017:i:3:p:441-463).
- JKP: the investment theme replicates (above 75%) but is displaced in the multi-theme tangency portfolio — [Jensen, Kelly & Pedersen](https://www.nber.org/system/files/working_papers/w28432/w28432.pdf).
- **Net share issuance (Pontiff-Woodgate 2008)**: after 1970, issuance predicts returns more significantly than size, book-to-market or momentum individually; there is no significant predictability before 1970 for most holding periods — [IDEAS/RePEc abstract](https://ideas.repec.org/a/bla/jfinan/v63y2008i2p921-945.html). Formula as replicated: Nsi = ln(split-adjusted shares at fiscal year-end t−1 / split-adjusted shares at t−2), with split-adjusted shares = CSHO × AJEX; negative-Nsi (net repurchase) firms go to the bottom portfolios — [HXZ App. A.3.10](https://www.nber.org/papers/w23394.pdf).
- **Composite equity issuance (Daniel-Titman 2006)**: Cei = log(ME_t / ME_t−5) − r(t−5, t), the 5-year growth in market equity not explained by stock returns. HXZ replication: −0.56%/month (t = −3.16) — [Hou, Xue & Zhang](https://www.nber.org/papers/w23394.pdf).
- **International issuance**: in 41 non-US countries, issuance predicts returns with more significance than size or momentum, similar to book-to-market. It works for both small and large firms; outside the US it is driven more by low returns after share creation than by high returns after repurchases, and it is stronger where markets are more developed and investor protection stronger — [McLean, Pontiff & Watanabe 2009, JFE](https://econpapers.repec.org/RePEc:eee:jfinec:v:94:y:2009:i:1:p:1-17).
- **QMJ payout component**: EISS = −log(split-adjusted shares_t / shares_t−1); DISS = −log(total debt_t / total debt_t−1); NPOP = Σ over 5 years of (net income − Δbook equity) / Σ over 5 years of gross profits — [AFP 2019 appendix](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf).
- **Buybacks and negative equity**: before 2015 less than 1% of MSCI ACWI companies had negative book equity. In 2019, 34 of 3,050 MSCI ACWI companies were buying back stock with negative book equity, and they did not underperform peers (long-run evidence still pending) — [FCLTGlobal](https://fcltglobal.org/?p=1718).

### Inferences
- **Proposed rules (capital-discipline pillar, 15 points)**:
  - Net share-count change over 1 year (split-adjusted, diluted shares): ≤ −2% = 9; −2% to 0% = 7; 0 to +1% = 5; +1% to +3% = 2; > +3% = 0.
  - Asset growth over 1 year: < 10% = 6; 10–25% = 4; 25–50% = 2; > 50% = 0. The asset-growth thresholds are judgment calls; > 50% usually signals a large acquisition.
- Share-count change is a better tech signal than the F-score's "no issuance" flag, because SBC dilution never shows up as an equity offering. Mega-cap tech with large buybacks will score well; SBC-heavy SaaS with 2–5% annual dilution will not.
- Asset growth will structurally penalize hyperscalers and AI-capex spenders (cloud/e-commerce, search, semiconductors adding fabs). The large-cap evidence says this penalty is warranted on average, but give it modest weight given the weakened value-weighted magnitude.
- **Data needs**: Nsi needs share counts at t and t−1 (2 points; prefer split-adjusted diluted counts). Asset growth needs 2 balance sheets. Cei needs 5 years of market cap and total return (more than most snapshot APIs give). QMJ's NPOP needs 5 years.

### Gaps
- CGS's exact large-cap spread was not found.
- Pontiff-Woodgate's t-statistics and Daniel-Titman's original magnitudes were not retrieved (abstracts only).
- No study isolating SBC-driven dilution (vs cash issuance) as a return predictor was found.

## 7. AQR "Quality Minus Junk" (Asness, Frazzini & Pedersen 2019): components and single-stock approximation

### Takeaway
QMJ defines quality as the average of profitability, growth and safety z-scores (payout as an optional fourth pillar), each built from several accounting and market inputs. It earns large, significant risk-adjusted returns in the US and in 23 of 24 developed countries. A phone app cannot rank against a full cross-section, but it can approximate QMJ with absolute thresholds per input and equal-weighted pillars.

### Cited Findings
- **Construction**: each variable is converted to cross-sectional ranks and standardized, z(x) = (r − mean(r))/sd(r); missing measures are skipped and the rest averaged; all source formulas below are from [AFP 2019 (Review of Accounting Studies; CBS publisher version), §3 and appendix](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf):
  - Profitability = z(z_gpoa + z_roe + z_roa + z_cfoa + z_gmar + z_acc), where:
    - GPOA = (REVT − COGS)/AT
    - ROE = IB/BE
    - ROA = IB/AT
    - CFOA = (NI + DP − ΔWC − CAPX)/AT
    - GMAR = (REVT − COGS)/SALE
    - ACC = −(ΔWC − DP)/AT
  - Growth = z(Δgpoa + Δroe + Δroa + Δcfoa + Δgmar). These are 5-year changes in per-share *residual* profits (profit minus the risk-free rate times lagged capital) scaled by lagged capital; e.g. ROE growth = [(ib_t − rf·be_t−1) − (ib_t−5 − rf·be_t−6)]/be_t−5, and gross-margin growth = (gp_t − gp_t−5)/sale_t−5.
  - Safety = z(z_bab + z_lev + z_o + z_z + z_evol), where:
    - BAB = −market beta
    - LEV = −(DLTT + DLC + MIBT + PSTK)/AT
    - O = Ohlson O-score
    - Z = Altman Z
    - EVOL = standard deviation of quarterly ROE over the past 60 quarters (at least 12), or of annual ROE over 5 years.
  - Quality = z(Profitability + Growth + Safety).
  - Payout (optional) = z(z_eiss + z_diss + z_npop) — see section 6.
  - Tests require at least a five-year history.
- **Returns** (same source):
  - QMJ (long top 30% / short bottom 30% within size groups, value-weighted), US sample 7/1957–12/2016: excess return 0.29%/month (t = 3.62); CAPM, 3-factor and 4-factor alphas 0.39%, 0.51% and 0.60% (t = 5.43, 8.90, 9.95); annual Sharpe ratio 0.47.
  - Global sample (24 developed countries, 1989–2016): excess return 0.38% (t = 3.33); 4-factor alpha 0.61% (t = 8.07); Sharpe ratio 0.64.
  - Components (US, 4-factor alpha): profitability 0.50% (t = 8.32), safety 0.51% (t = 8.39), growth 0.46% (t = 8.29).
  - Against the Fama-French 5 factors + UMD + BAB, QMJ's US alpha is still 0.33%/month (t = 6.75).
  - QMJ is long low-beta, large stocks (negative MKT and SMB loadings) and has a negative HML loading.
- QMJ is positive in 23 of 24 countries (only New Zealand slightly negative), with significant 4-factor alphas in 18 of 24 — [AFP 2019](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf).
- **Price of quality**:
  - Quality explains only about 10% of the cross-sectional variation in price-to-book (up to 49% with controls).
  - The price of quality was lowest in February 2000 (internet bubble), and a higher price of quality predicts lower future QMJ returns.
  - The price of quality is somewhat larger for large stocks.
  - Source: [AFP 2019](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf).
- JKP's "quality" theme is among the themes with a replication rate above 75% and is not one of the three themes displaced in the tangency portfolio — [Jensen, Kelly & Pedersen](https://www.nber.org/system/files/working_papers/w28432/w28432.pdf).
- **Post-publication decay in general**:
  - McLean & Pontiff (2016): factor returns are 26% lower out of sample and 58% lower post-publication.
  - JKP's own data: average in-sample alpha 0.45%/month vs 0.31% post-original-sample, a decline of about one third. Factors with higher in-sample alpha keep higher out-of-sample alpha (slope 0.25–0.43, t = 2.9–4.6).
  - Jacobs & Müller (2020): the US is the only country with a reliable post-publication decline.
  - Source: [Jensen, Kelly & Pedersen](https://www.nber.org/system/files/working_papers/w28432/w28432.pdf).

### Inferences
**Proposed single-stock "Qualité & santé" score (0–100)**, mirroring QMJ's pillars with absolute thresholds instead of cross-sectional ranks. Weights are a design choice, not estimated.

| Pillar | Inputs (points) | Years of data |
|---|---|---|
| Rentabilité (25) | GP/A (12) + cash-based OP/AT (13) — section 4 | 2 balance sheets |
| Qualité des résultats (10) | CFO > NI (4) + (CFO − capex − SBC)/NI (6) — section 5 | 1 year |
| Solidité du bilan (25) | Net debt/EBITDA per S&P bands (10) + EBIT/interest per Damodaran (9) + Altman Z'' (6) — sections 2 and 8 | snapshot |
| Discipline du capital (15) | Net share-count change (9) + asset growth (6) — section 6 | 2 years |
| Tendance (15) | Piotroski F-score — section 1 | 3 balance sheets |
| Stabilité (10, optional) | ROE or margin volatility over ≥ 5 years — section 10 | 5 years |

- Rescale to 100 when the stability pillar cannot be computed.
- **Red flags (override points)**:
  - M-score > −1.78 together with CFO < NI;
  - interest coverage < 1.5x;
  - net debt/EBITDA > 5x or EBITDA ≤ 0 with net debt;
  - Z'' < 1.1 with net debt;
  - F ≤ 2.
  - Any one of these caps the final rating at "Alléger"; two or more suggest "Vendre" unless valuation or other modules strongly disagree.
- **Mapping to the rating** (quality is one module; valuation and momentum come from other modules):
  - Score ≥ 75: quality allows "Acheter"/"Renforcer".
  - 50–74: allows up to "Renforcer".
  - 35–49: caps at "Garder".
  - < 35: caps at "Alléger".
  - Evidence basis: most of the F-score spread in large caps comes from the weak tail, so quality works best as a ceiling or veto.
- **Cross-cutting pitfalls**:
  - Exclude banks and insurers from GP/A, Z'', M, F and leverage ratios. Novy-Marx excludes SIC 6; Altman and Beneish exclude financials; Damodaran uses a separate coverage table for financial firms.
  - For REITs, these accounting signals don't map (no sourced alternative here).
  - With negative book equity, skip ROE, D/E and FF OP/BE (FF requires positive BE) and keep asset-scaled measures.
  - Subtract SBC from FCF and use diluted, split-adjusted share counts.
  - Prefer above-R&D measures (GP/A, cash-based OP with R&D added back) for R&D-heavy tech.
  - In semiconductors, average cyclical Δ-signals over the cycle or flag cyclicality.
- **Data budget**: everything except stability and QMJ-style 5-year growth works with **3 fiscal years** of annual statements (+ TTM). Stability and 5-year growth need 5+ years, or about 12+ quarters for an EVOL-style measure.

### Gaps
- No published study validates an absolute-threshold, single-stock version of QMJ; the scoring above is untested.
- No QMJ performance data for 2017–2026 (e.g. the 2020–2022 growth/value swings) was retrieved.
- AQR's live QMJ datasets exist ([AQR data](https://www.aqr.com/Insights/Datasets/Quality-Minus-Junk-Factors-Daily?aqrPDF=1)) but were not downloaded.

## 8. Balance-sheet safety: debt/equity, net debt/EBITDA, interest coverage, current ratio — rating-agency and analyst thresholds

### Takeaway
Credit agencies anchor on debt/EBITDA and cash-flow/debt bands, which give directly usable thresholds (S&P: < 1.5x minimal, 1.5–2x modest, 2–3x intermediate, 3–4x significant, 4–5x aggressive, > 5x highly leveraged). Interest coverage maps to synthetic ratings (Damodaran, January 2026). Leverage itself has **no reliable return premium** in replications, so these thresholds belong in a safety/red-flag pillar.

### Cited Findings
- **S&P "Cash flow / leverage analysis ratios — standard volatility"** (core ratios FFO/debt and debt/EBITDA; supplementary coverage and payback ratios). Medial- and low-volatility tables also exist for more stable industries — [S&P Global Ratings presentation (Gillmor, 2 Dec 2015)](https://ec.europa.eu/economy_finance/events/2015/20151202-workshop/documents/david_gillmor_en.pdf):

| Category | FFO/debt | Debt/EBITDA | FFO cash interest cover | EBITDA/interest | CFO/debt | FOCF/debt | DCF/debt |
|---|---|---|---|---|---|---|---|
| Minimal | > 60% | < 1.5x | > 13x | > 15x | > 50% | > 40% | > 25% |
| Modest | 45–60% | 1.5–2x | 9–13x | 10–15x | 35–50% | 25–40% | 15–25% |
| Intermediate | 30–45% | 2–3x | 6–9x | 6–10x | 25–35% | 15–25% | 10–15% |
| Significant | 20–30% | 3–4x | 4–6x | 3–6x | 15–25% | 10–15% | 5–10% |
| Aggressive | 12–20% | 4–5x | 2–4x | 2–3x | 10–15% | 5–10% | 2–5% |
| Highly leveraged | < 12% | > 5x | < 2x | < 2x | < 10% | < 5% | < 2% |

- **Damodaran synthetic ratings** (interest coverage = EBIT / interest expense; data as of January 2026), large non-financial firms — [Damodaran, ratings.html](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/ratings.html):

| Coverage | Rating | Default spread |
|---|---|---|
| > 8.5 | AAA | 0.40% |
| 6.5–8.5 | AA | 0.55% |
| 5.5–6.5 | A+ | 0.70% |
| 4.25–5.5 | A | 0.78% |
| 3–4.25 | A− | 0.89% |
| 2.5–3 | BBB | 1.11% |
| 2.25–2.5 | BB+ | 1.38% |
| 2–2.25 | BB | 1.84% |
| 1.75–2 | B+ | 2.75% |
| 1.5–1.75 | B | 3.21% |
| 1.25–1.5 | B− | 5.09% |
| 0.8–1.25 | CCC | 8.85% |
| 0.65–0.8 | CC | 12.61% |
| 0.2–0.65 | C | 16.00% |
| < 0.2 | D | 19.00% |

  A separate table, with much lower coverage cut-offs, applies to financial service firms.
- **Moody's software practice**: issuer-specific triggers (not the sector grid). Example: ZoomInfo could be downgraded if Moody's-adjusted debt/EBITDA is sustained above 4.5x — [Moody's rating action via AOL](https://www.aol.com/news/zoominfo-technologies-inc-moodys-upgrades-203207158.html). Moody's software methodology grid itself was not retrieved.
- [WEAKENED, as return predictors] Leverage is one of the three JKP themes with replication below 75% — [Jensen, Kelly & Pedersen](https://www.nber.org/system/files/working_papers/w28432/w28432.pdf). Bhandari's debt-to-market and distress measures (Z, O, failure probability, credit rating) are insignificant in HXZ's replication — [Hou, Xue & Zhang](https://www.nber.org/papers/w23394.pdf). Low leverage still enters QMJ's safety pillar (LEV = −total debt/AT), which earns a significant alpha mostly through lower beta — [AFP 2019](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf).
- **Current ratio**: Piotroski uses only the *change* in the current ratio (ACT/LCT) — [HXZ App. A.4.21](https://www.nber.org/papers/w23394.pdf). For SaaS, current liabilities include large deferred-revenue balances (prepaid subscriptions) that are not cash obligations, so low current ratios can be normal; practitioner sources suggest adjusting by excluding deferred revenue — [Zone & Co](https://www.zoneandco.com/glossary/working-capital-ratio-whats-healthy-for-a-saas-business); [Dodo Payments](https://dodopayments.com/blogs/working-capital-formula-saas/) (practitioner, not authoritative).
- **Debt/equity with buybacks**: negative book equity from repurchases makes equity-based ratios unusable (e.g. Home Depot's ROE of 594% in 2018) — [Strategic Finance 2022](https://sfmagazine.com/articles/2022/september/the-downsides-of-stock-buybacks).

### Inferences
- **Proposed safety pillar (25 points)**:
  - Net debt/EBITDA (S&P bands applied to net debt; net cash = minimal): ≤ 1.5x or net cash = 10; 1.5–2x = 8; 2–3x = 6; 3–4x = 3; 4–5x = 1; > 5x, or EBITDA ≤ 0 with net debt = 0.
  - EBIT/interest (Damodaran): ≥ 8.5 or no interest expense = 9; 4.25–8.5 = 7; 2.5–4.25 = 4; 1.5–2.5 = 2; < 1.5 = 0, plus a red flag.
  - Altman Z'': 6 / 3 / 0 for > 2.6 / 1.1–2.6 / < 1.1.
  - Do not score D/E; show it only as information, and hide it when book equity ≤ 0.
- Using net debt (cash netted) instead of S&P's adjusted gross debt is a simplification. It favors cash-rich mega-caps, which is consistent with how they are rated in practice, but it is not the agency's exact method.
- Current ratio: show it, but do not score its level. Score only its direction via the F-score, and for subscription businesses compute it optionally ex-deferred revenue.
- **Data needs (snapshot)**: TTM EBITDA and EBIT, interest expense, total debt (incl. leases if available), cash and short-term investments, current assets and liabilities.
- Exclude banks and insurers (use Damodaran's financial table or skip). REITs and utilities run structurally higher leverage, so the S&P standard table is too strict for them (unsourced inference).

### Gaps
- Moody's sector grid (software / diversified technology) was not retrieved.
- S&P's current (post-2015) tables and the medial/low-volatility tables were not retrieved. The 2015 standard table is from S&P's own presentation and believed current, but this is unverified.
- No sourced thresholds for the current ratio level were found beyond practitioner heuristics.

## 9. Rule of 40 for SaaS / software

### Takeaway
The Rule of 40 (revenue growth % + profit margin % ≥ 40) is a venture-capital heuristic for scaled SaaS. It explains a meaningful but unstable share of cross-sectional EV/revenue multiples (R² roughly 0.3–0.6), often not much more than revenue growth alone. I found **no evidence that it predicts future stock returns**. Use it only for software companies, as a bonus/penalty within quality, with FCF margin measured after SBC.

### Cited Findings
- **Origin and definition**: Brad Feld (3 Feb 2015) heard it from a late-stage investor whose firm called it the "40% rule": growth rate + profit margin ≥ 40%. Growth is measured as year-over-year MRR growth, and profit with EBITDA as the baseline, checked against other measures. It applies to SaaS companies at scale, roughly $50M+ revenue (and correlates with fit once around $1M MRR).
  - At 40% growth, zero profit is acceptable.
  - Caveats: profit is ambiguous (EBITDA, operating income and FCF diverge with equipment, leases and debt), and one-time services revenue distorts growth.
  - Source: [Feld 2015](https://feld.com/archives/2015/02/rule-40-healthy-saas-company/).
- **McKinsey** (page fetch timed out; figures via search excerpts of the page) — [McKinsey](https://www.mckinsey.com/industries/technology-media-and-telecommunications/our-insights/saas-and-the-rule-of-40-keys-to-the-critical-value-creation-metric):
  - Across 200+ software companies in 2011–2021, companies exceeded the Rule of 40 only 16% of the time, and barely a third ever achieve it.
  - In a May 2021 sample of 100 public US SaaS companies with revenue > $100M, median revenue growth was 22%.
  - Investors reward companies at or above the Rule of 40 with higher multiples; top-quartile SaaS companies trade at nearly three times the multiples of the bottom quartile.
- **Valuation fit (practitioner analyses)**:
  - Rule of 40 explained about 58% of EV-multiple variation vs 51% for growth alone (2019, Battery data), but had lower R² than growth alone in 2008 and 2012; a later chart showed R² of 0.29 — [Kellblog](https://kellblog.com/2019/05/21/the-rule-of-40-down-but-not-out/).
  - A 50-company public SaaS regression gives an implied revenue multiple of 5.07 + 5.76 × (Rule of 40 score) — [Stout](https://stout.com/en/insights/article/saas-valuations-rule-40).
  - Rule of 40 is "not much different than simple revenue growth" for predicting multiples, and growth-weighted variants ("Rule of X") fit better — [Breaking Into Wall Street](https://breakingintowallstreet.com/kb/venture-capital/rule-of-40/).
  - On a 2018 dataset, R² = 0.42, with +10 points of R40 associated with about +1.2x revenue multiple — [engineered.at](https://engineered.at/articles/an-update-on-the-saas-rule-of-40) (secondary summary).

### Inferences
- **Scope rule**: apply only when the holding is classified as software/SaaS (application, infrastructure or observability software) and has revenue above about $50M. Do not apply it to semiconductors, e-commerce or advertising conglomerates. Their growth/margin trade-off differs, and the evidence base is SaaS-only.
- **Formula for the app**: R40 = YoY revenue growth (TTM vs prior TTM, %) + (CFO − capex − SBC)/revenue (%). Show the classic version (FCF margin before SBC, or EBITDA margin) next to it, because most published benchmarks use EBITDA or unadjusted FCF.
- **Proposed points** (software only, ±5 adjustment to the quality score): R40_SBC-adj ≥ 40 = +5; 25–40 = 0; < 25 = −3; < 10 with negative FCF after SBC = −5.
- Because it links to valuation (multiples), not to future returns, a high R40 justifies tolerating a higher multiple in the valuation module more than it justifies "Acheter".
- **Data needs**: 2 years of revenue (or 8 quarters for TTM vs TTM), plus TTM CFO, capex and SBC.

### Gaps
- No peer-reviewed study linking the Rule of 40 to subsequent stock returns or to European software firms was found.
- McKinsey's full methodology and valuation-premium figures could not be read directly (timeouts).
- Bain or Bessemer primary "Rule of X" materials were not retrieved.

## 10. Earnings stability / growth consistency measures

### Takeaway
Stability enters published quality composites (QMJ's EVOL = volatility of ROE; Mohanram's ROA and sales-growth variances). However, standalone "smoothness/persistence" earnings attributes and past 5-year sales growth do not predict returns in replication. Stability is useful as a safety input or a confidence modifier, not as a growth reward.

### Cited Findings
- **QMJ EVOL**: standard deviation of quarterly ROE over the past 60 quarters (at least 12 non-missing), or of annual ROE over the past 5 years (5 required); low EVOL scores as "safe". QMJ growth = 5-year change in residual profitability per share (section 7) — [AFP 2019](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf). Safety-pillar 4-factor alpha: US 0.51%/month (t = 8.39), global 0.39% (t = 5.73) — [same](https://research-api.cbs.dk/ws/portalfiles/portal/60211462/lasse_heje_pedersen_et_al_quality_minus_junk_publishersversion.pdf).
- **Mohanram G-score (2005)**, the growth-stock (low book-to-market) counterpart of the F-score — [CXO Advisory summary](https://www.cxoadvisory.com/fundamental-valuation/classic-paper-mohanrams-efficient-growth-investing/):
  - Eight binary signals, mostly versus industry medians: ROA, cash-flow ROA, accruals (CFO − NI), ROA variance (past 5 years), sales (growth) variance (past 5 years), R&D intensity, capex intensity and advertising intensity (each scaled by beginning-of-year total assets).
  - Sample: lowest book-to-market quintile, US 1979–1999, over 20,000 firm-years.
  - High-G stocks earned size-adjusted +3.3% (year 1) and +2.4% (year 2), vs −17.9% and −13.3% for low-G stocks. The long-short hedge was positive in all 21 years, and the strategy identified big losers better than big winners.
  - Results are robust to size, book-to-market, accruals, momentum, analyst following and IPO controls, but returns are gross of trading costs.
- Signal directions: the "naive extrapolation" signals test whether earnings stability justifies extrapolation (low variance = good), and the "conservatism" signals reward R&D, capex and advertising that depress current earnings but build future growth (high intensity = good) — [Validea / Stockopedia summaries via search](https://www.stockopedia.com/content/glamour-stocks-avoiding-falling-stars-using-mohanramrsquos-g-score-57623/) (secondary).
- [WEAKENED] In HXZ's replication, the Francis-LaFond-Olsson-Schipper (2004) earnings attributes (persistence, smoothness, value relevance, conservatism), accruals quality and Lakonishok-Shleifer-Vishny five-year sales growth are all insignificant return predictors — [Hou, Xue & Zhang](https://www.nber.org/papers/w23394.pdf).
- JKP's "low risk" and "profit growth" themes replicate above 75% — [Jensen, Kelly & Pedersen](https://www.nber.org/system/files/working_papers/w28432/w28432.pdf).

### Inferences
- **Proposed stability pillar** (10 points; optional if fewer than 5 years of data):
  - Coefficient of variation of operating margin, or standard deviation of annual ROA, over 5 years: below the holding's own sector median or < 3 percentage points = 5; otherwise 0–3.
  - Number of years with revenue decline in the last 5: 0 = 5; 1 = 3; ≥ 2 = 0.
  - These thresholds are judgment calls.
- For the growth holdings, the **G-score is a better conceptual fit than the F-score**: it rewards R&D and capex instead of penalizing them. Its industry-median comparisons need peer data the phone app may lack, so a practical approximation is to compare against fixed tech benchmarks or the user's other holdings.
- Do not reward high past sales growth by itself: the replication evidence says it does not predict returns. Stability should mostly protect against "Acheter" on erratic earners (e.g. deep-cyclical semiconductors at the top of the cycle).
- **Data needs**: 5 fiscal years (or 12–20 quarters). This is the only pillar besides QMJ growth needing more than 3 years.

### Gaps
- The original Mohanram (2005) paper was not read: the exact variance windows (quarterly vs annual, sales vs sales-growth variance) and the signal directions are from secondary summaries.
- No European test of the G-score was found.
- No study gives absolute stability thresholds suitable for single-stock rules.
