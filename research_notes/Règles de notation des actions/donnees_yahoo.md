# Données de l'API Yahoo Finance non officielle pour noter actions et ETF : champs exacts, unités, couverture, fraîcheur, accès et fiabilité (vérifié le 2026-11-19)

**Méthode.** Environ 140 requêtes directes ont été faites le 2026-11-19 entre 18:40 et 19:30 UTC, avec `fetch` de Node 26, en série et espacées de 0,5 à 1,5 s, depuis la machine locale de l'utilisateur. La géolocalisation de l'IP n'a pas été vérifiée. Les requêtes ont utilisé l'UA de l'app `Mozilla/5.0 (compatible; selffinance/1.0)` ou un UA Chrome. Les scripts et les réponses brutes sont dans `C:/Users/jacky/AppData/Local/Temp/claude/9c8cf504adbe671e/2d72c527-8c1a-4a10-abf8-2fb72b3eef11/scratchpad/research_yahoo/` (`run.mjs`, `probe2.mjs`, `uaprobe.mjs`, `out/`). Aucun cookie, crumb ou jeton n'est reproduit, ni ici ni dans les fichiers bruts (valeurs masquées).

**Marqueur de source.** « API 2026-11-19 » veut dire « vérifié par appel direct le 2026-11-19 ». L'URL exacte est donnée par un code :
- **U1** `GET https://fc.yahoo.com` (avec `redirect: manual`, on garde le premier `set-cookie`)
- **U2** `GET https://query2.finance.yahoo.com/v1/test/getcrumb` (en-tête `Cookie: A3=…`)
- **U3** `GET https://query2.finance.yahoo.com/v10/finance/quoteSummary/{SYM}?modules={liste}&crumb=<crumb>` (en-tête `Cookie`). La liste testée en un seul appel par symbole est : `assetProfile,summaryProfile,summaryDetail,price,quoteType,financialData,defaultKeyStatistics,calendarEvents,earnings,earningsHistory,earningsTrend,recommendationTrend,upgradeDowngradeHistory,insiderTransactions,insiderHolders,netSharePurchaseActivity,majorHoldersBreakdown,majorDirectHolders,institutionOwnership,fundOwnership,incomeStatementHistory,incomeStatementHistoryQuarterly,balanceSheetHistory,balanceSheetHistoryQuarterly,cashflowStatementHistory,cashflowStatementHistoryQuarterly,fundProfile,topHoldings,fundPerformance,esgScores,indexTrend,industryTrend,sectorTrend,secFilings,pageViews,components`
- **U4** `GET https://query2.finance.yahoo.com/ws/fundamentals-timeseries/v1/finance/timeseries/{SYM}?symbol={SYM}&type={types séparés par des virgules}&period1=493590046&period2={maintenant}` (même construction que yfinance)
- **U5** `GET https://query2.finance.yahoo.com/v8/finance/chart/{SYM}?{range=…|period1=…&period2=…}&interval=…&events=div,split[,capitalGains]`
- **U6** `GET https://query2.finance.yahoo.com/v7/finance/quote?symbols={SYM1,SYM2,…}&crumb=<crumb>`
- **U7** `GET https://query2.finance.yahoo.com/ws/insights/v2/finance/insights?symbol={SYM}`

Symboles testés : NVDA, MSFT, DDOG (actions US) ; MC.PA, ASML.AS (actions européennes) ; VUAA.DE, LQQ.PA (ETF UCITS cotés en Europe) ; 0P0000CQSX.F (fonds, identifiant Morningstar).

## 1. Modules quoteSummary : champs réellement remplis aujourd'hui, format, unités, fraîcheur

### Takeaway
En novembre 2026, quoteSummary (cookie + crumb obligatoires) reste riche pour les actions US. `financialData` a ses 29 champs remplis. `defaultKeyStatistics`, `summaryDetail` et `price` sont presque complets. Les modules d'analystes sont bien remplis : `earningsTrend`, `earningsHistory`, `recommendationTrend`, et `upgradeDowngradeHistory` avec les objectifs de cours. Les modules d'actionnariat et d'initiés sont également remplis. En revanche, les modules d'états financiers sont vidés : compte de résultat réduit au chiffre d'affaires et au résultat net, bilan réduit à la date, flux de trésorerie réduits au résultat net. `esgScores` a disparu et `industryTrend`/`sectorTrend` sont vides. Les unités ne sont pas homogènes. La plupart des ratios sont des fractions, mais `debtToEquity` et `fiveYearAvgDividendYield` sont en pourcentage. Les valeurs manquantes apparaissent sous forme de `{}`, de `null`, ou d'un **0 factice**.

### Cited Findings
**Format général**
- Forme de la réponse : `{"quoteSummary":{"result":[{ "<module>": { "maxAge": …, … } }],"error":null}}`. Chaque nombre est un objet `{raw, fmt}`, avec en plus `longFmt` pour les grands nombres. Un nombre manquant vaut `{}`, une chaîne manquante `null`, un tableau manquant `[]`. Les dates sont en secondes epoch UTC, par exemple `{"raw":1792886400,"fmt":"2026-10-25"}` — API 2026-11-19 (U3).
- Avec `&formatted=false`, les champs numériques de premier niveau deviennent de simples nombres (`debtToEquity: 14.306`, `mostRecentQuarter: 1792886400`). Les objets imbriqués restent en revanche au format `{raw, fmt}`, par exemple `earningsTrend.trend[0].earningsEstimate.avg = {"raw":2.88028,"fmt":"2.88"}` — API 2026-11-19 (U3, NVDA).
- Un nom de module inconnu est ignoré s'il est demandé avec un module valide (`price,fooBarModule` → 200). Une requête qui ne contient que des modules inconnus ou vides renvoie 404 `"No fundamentals data found for symbol: NVDA"`. Un symbole inconnu renvoie 404 `"Quote not found for symbol: ZZZZQQ.PA"` — API 2026-11-19 (U3).
- `maxAge` par module (indication de cache) :
  - vaut 1 pour `price`, `summaryDetail`, `defaultKeyStatistics`, `earningsTrend`, `calendarEvents`, `insider*`, `netSharePurchaseActivity`, `majorHoldersBreakdown`, `institutionOwnership`, `fundOwnership`, `fundProfile`, `topHoldings`, `fundPerformance`, `indexTrend` et `pageViews` ;
  - vaut 86400 pour `financialData`, `assetProfile`, `summaryProfile`, `earnings`, `earningsHistory`, `recommendationTrend`, `upgradeDowngradeHistory`, `secFilings` et les modules d'états financiers.
  
  — API 2026-11-19 (U3).
- Un appel avec les 36 modules par symbole répond en 44 à 220 ms. La taille de la réponse est de 336 Ko (NVDA), 310 Ko (MSFT), 238 Ko (DDOG), 40 Ko (MC.PA), 41 Ko (ASML.AS), 11 Ko (VUAA.DE), 11,5 Ko (LQQ.PA) et 15,7 Ko (0P0000CQSX.F) — API 2026-11-19 (U3).

**financialData : 29 champs sur 29 remplis pour les 5 actions, rien pour les ETF et le fonds**
- Champs : `currentPrice, targetHighPrice, targetLowPrice, targetMeanPrice, targetMedianPrice, recommendationMean, recommendationKey, numberOfAnalystOpinions, totalCash, totalCashPerShare, ebitda, totalDebt, quickRatio, currentRatio, totalRevenue, debtToEquity, revenuePerShare, returnOnAssets, returnOnEquity, grossProfits, freeCashflow, operatingCashflow, earningsGrowth, revenueGrowth, grossMargins, ebitdaMargins, operatingMargins, profitMargins, financialCurrency` — API 2026-11-19 (U3).
- `returnOnEquity`, `returnOnAssets`, les `*Margins`, `revenueGrowth` et `earningsGrowth` sont des **fractions**. Par exemple, `returnOnEquity` de NVDA vaut 1.17364 (fmt « 117.36% ») et `revenueGrowth` de MC.PA vaut -0.029 — API 2026-11-19 (U3).
- `debtToEquity` est en **pourcentage**. Pour DDOG, il vaut 27.72, ce qui correspond exactement à `quarterlyTotalDebt / quarterlyStockholdersEquity × 100` de la timeseries (27.72). Le recoupement donne aussi ASML 8.897 contre 8.90 et MC.PA 53.31 contre 54.50 — API 2026-11-19 (U3 + U4).
- `currentRatio` et `quickRatio` sont des ratios simples. Le `currentRatio` de MSFT vaut 1.225, exactement CurrentAssets/CurrentLiabilities de la timeseries — API 2026-11-19 (U3 + U4).
- `grossMargins` correspond à la marge brute TTM : pour NVDA, 0.74921 contre trailingGrossProfit/trailingTotalRevenue = 0.7492 — API 2026-11-19 (U3 + U4).
- `totalRevenue` et `operatingCashflow` sont des valeurs **TTM**. Pour NVDA, ils valent 361.808 G$ (= `trailingTotalRevenue` au 2026-10-31) et 158.863 G$ (= `trailingOperatingCashFlow`) — API 2026-11-19 (U3 + U4).
- `freeCashflow` n'est **pas** égal à OCF − capex. Pour NVDA, il vaut 99.24 G$ alors que `trailingFreeCashFlow` vaut 148.72 G$ — API 2026-11-19 (U3 + U4).
- Écart inexpliqué pour MSFT :
  - `financialData.totalDebt` vaut 133.93 G$ et `debtToEquity` 28.465 ;
  - la timeseries au 2026-09-30 donne `TotalDebt` 57.2 G$, dont 21.719 G$ de `CapitalLeaseObligations`, et `StockholdersEquity` 470.509 G$, soit 12.16 % ;
  - pour NVDA, l'écart (14.31 contre 16.75) vient de dates différentes : le bilan trimestriel de la timeseries n'avait pas encore le trimestre d'octobre.
  
  — API 2026-11-19 (U3 + U4).
- Correspondance entre `recommendationMean` (échelle 1–5, 1 = achat fort) et `recommendationKey` : MSFT 1.37 → `strong_buy`, ASML 1.366 → `strong_buy`, DDOG 1.408 → `strong_buy`, NVDA 1.79 → `buy`, MC.PA 2.0 → `buy`. Les valeurs correspondantes de `averageAnalystRating` dans v7 sont « 1.4 - Strong Buy » (MSFT, ASML, DDOG), « 1.8 - Buy » (NVDA) et « 2.0 - Buy » (MC.PA) — API 2026-11-19 (U3, U6).
- Nombre d'analystes : NVDA 55, MSFT 54, DDOG 48, ASML.AS 33, MC.PA 27 (`numberOfAnalystOpinions`). Pour les sociétés européennes, `financialCurrency` vaut `EUR` — API 2026-11-19 (U3).

**defaultKeyStatistics : 60 champs, dont 35 remplis pour NVDA et MSFT, 31 pour DDOG et 28 pour MC.PA et ASML.AS**
- Champs remplis pour les actions US : `enterpriseValue, forwardPE, profitMargins, floatShares, sharesOutstanding, sharesShort, sharesShortPriorMonth, sharesShortPreviousMonthDate, dateShortInterest, sharesPercentSharesOut, heldPercentInsiders, heldPercentInstitutions, shortRatio, shortPercentOfFloat, beta, impliedSharesOutstanding, bookValue, priceToBook, lastFiscalYearEnd, nextFiscalYearEnd, mostRecentQuarter, earningsQuarterlyGrowth, netIncomeToCommon, trailingEps, forwardEps, pegRatio, lastSplitFactor, lastSplitDate, enterpriseToRevenue, enterpriseToEbitda, 52WeekChange, SandP52WeekChange, lastDividendValue, lastDividendDate` — API 2026-11-19 (U3).
- Champs vides (`{}` ou `null`) pour les actions :
  - `revenueQuarterlyGrowth`, `priceToSalesTrailing12Months` (disponible dans `summaryDetail`) et `trailingPegRatio` (`null`) ;
  - les champs propres aux fonds : `morningStarOverallRating, morningStarRiskRating, category, annualReportExpenseRatio, ytdReturn, beta3Year, totalAssets, fundFamily, fundInceptionDate, legalType, threeYearAverageReturn, fiveYearAverageReturn, lastCapGain, annualHoldingsTurnover` ;
  - les champs de levée de fonds : `latestFundingDate, latestAmountRaised, …`.
  
  — API 2026-11-19 (U3).
- Pour MC.PA et ASML.AS, les 7 champs de vente à découvert sont vides (`sharesShort`, `shortRatio`, `shortPercentOfFloat`, etc.) — API 2026-11-19 (U3).
- `pegRatio` est rempli : NVDA 0.18, MSFT 1.5, DDOG 0.81, MC.PA 1.95, ASML 0.74. Il est égal au dernier point de la série `trailingPegRatio` de la timeseries (NVDA 0.1843, MSFT 1.5037, MC.PA 1.9538, ASML 0.7385) — API 2026-11-19 (U3 + U4).
- `forwardEps` est l'estimation de BPA de l'exercice **suivant** (+1y) : NVDA 16.60528, égal à `earningsTrend` +1y avg, et MSFT 24.20084, égal à +1y. `forwardPE` vaut cours / forwardEps (NVDA 148.955/16.605 = 8.97). Le BPA de l'exercice courant est `epsCurrentYear` dans v7 (NVDA 9.6434 = 0y) — API 2026-11-19 (U3, U6).
- Les fractions de ce module sont `heldPercentInsiders`, `heldPercentInstitutions`, `shortPercentOfFloat`, `sharesPercentSharesOut`, `52WeekChange`, `SandP52WeekChange`, `earningsQuarterlyGrowth` et `profitMargins`. `SandP52WeekChange` vaut 0.1200335 pour **toutes** les actions, européennes comprises : c'est toujours la variation sur 52 semaines du S&P 500 — API 2026-11-19 (U3).
- `mostRecentQuarter` : NVDA 2026-10-25 (publication le 2026-11-17), MSFT et DDOG 2026-09-30, ASML 2026-09-27, MC.PA 2026-06-30 (publication semestrielle). Pour NVDA, `dateShortInterest` vaut 2026-10-30 — API 2026-11-19 (U3).

**summaryDetail : 63 champs, dont 42 remplis pour les actions, 28 pour VUAA.DE, 32 pour LQQ.PA et 20 pour le fonds**
- Champs remplis pour les actions : `previousClose, open, dayLow, dayHigh, regularMarketPreviousClose, regularMarketOpen, regularMarketDayLow, regularMarketDayHigh, dividendRate, dividendYield, exDividendDate, payoutRatio, fiveYearAvgDividendYield, beta, trailingPE, forwardPE, volume, regularMarketVolume, averageVolume, averageVolume10days, averageDailyVolume10Day, bid, ask, bidSize, askSize, marketCap, nonDilutedMarketCap, fiftyTwoWeekLow, fiftyTwoWeekHigh, allTimeHigh, allTimeLow, fulldayPrice, fulldayChange, fulldayChangePercent, priceToSalesTrailing12Months, fiftyDayAverage, twoHundredDayAverage, trailingAnnualDividendRate, trailingAnnualDividendYield, currency, tradeable` — API 2026-11-19 (U3).
- Unités :
  - `dividendYield` est une **fraction** (MSFT 0.0077, MC.PA 0.0331), de même que `trailingAnnualDividendYield` (MC.PA 0.0335) et `payoutRatio` (MC.PA 0.5925) ;
  - `fiveYearAvgDividendYield` est en **pourcentage** (MSFT 0.78, soit 0,78 % ; MC.PA 1.78 ; NVDA 0.03), et son fmt n'a pas de signe « % ».
  
  — API 2026-11-19 (U3).
- Incohérences pour les fonds et ETF :
  - 0P0000CQSX.F : `allTimeHigh` vaut 114.83, alors que `fiftyTwoWeekHigh` vaut 142.83 ;
  - LQQ.PA : `allTimeHigh` vaut 87.24, contre un plus haut sur 52 semaines de 11.01 et un graphique sans split ;
  - LQQ.PA : `bid` et `ask` valent 0.
  
  — API 2026-11-19 (U3, U5).

**price : 41 ou 42 champs**
- Champs utiles :
  - cours et variation : `regularMarketPrice`, `regularMarketTime` (epoch en secondes), `regularMarketChangePercent` (fraction), `marketCap` ;
  - devise et place : `currency`, `exchangeName`, `exchange`, `quoteType` (`EQUITY`/`ETF`/`MUTUALFUND`) ;
  - provenance et état du marché : `quoteSourceName` (« Nasdaq Real Time Price »), `regularMarketSource` (`FREE_REALTIME`), `exchangeDataDelayedBy` (NVDA 15, ASML.AS 0), `marketState`, `pre/postMarket*`.
  
  — API 2026-11-19 (U3, U6).
- Fraîcheur :
  - NVDA : `regularMarketTime` était à environ 1–2 min de l'heure de la requête (marché ouvert, 2026-11-19 18:40 UTC) ;
  - Paris et Amsterdam : 16:35 UTC (clôture) ;
  - fonds 0P0000CQSX.F : VL datée du 2026-11-17 21:00 UTC, soit environ 2 jours de décalage.
  
  — API 2026-11-19 (U3, U5).

**earningsTrend : présent pour les 5 actions, absent pour les ETF et le fonds**
- `trend[4]` contient les périodes `0q, +1q, 0y, +1y`. Il n'y a **plus** de `+5y` ni de `-5y` (aucune des 5 actions n'en a) — API 2026-11-19 (U3).
- Chaque période contient :
  - `endDate`, `growth` (fraction) ;
  - `earningsEstimate {avg, low, high, yearAgoEps, numberOfAnalysts, growth, earningsCurrency}` ;
  - `revenueEstimate {avg, numberOfAnalysts, …}` ;
  - `epsTrend {current, 7daysAgo, 30daysAgo, 60daysAgo, 90daysAgo}` ;
  - `epsRevisions {upLast30days, downLast30days, …}`.
  
  Le module a aussi `defaultMethodology: "nongaap"` — API 2026-11-19 (U3).
- Exemples :
  - NVDA 0y : BPA moyen 9.6434 (50 analystes), contre 9.00449 il y a 90 jours, 2 révisions à la hausse et 0 à la baisse sur 30 jours ;
  - MSFT +1y : 25 révisions à la hausse et 3 à la baisse sur 30 jours ;
  - MC.PA 0y : 22.196 contre 22.483 il y a 90 jours, 2 hausses et 11 baisses.
  
  — API 2026-11-19 (U3).
- MC.PA (publication semestrielle) : en `0q`, le BPA est vide et seul le chiffre d'affaires est rempli (3 analystes). `+1q` est vide, avec `endDate` à `null`. ASML.AS a les 4 périodes, avec 7 à 27 analystes pour le BPA — API 2026-11-19 (U3).

**earningsHistory et earnings**
- `earningsHistory.history[4]` (périodes `-4q … -1q`) contient `epsActual, epsEstimate, epsDifference, surprisePercent` (fraction : NVDA 0.0532 = 5,32 %), `quarter` (epoch de fin de trimestre fiscal), `currency` et `period`. Le module est vide pour MC.PA (`history: []`). ASML.AS a 4 trimestres, en EUR — API 2026-11-19 (U3).
- `earnings` contient :
  - `earningsChart.quarterly[4]` = `{date:"4Q2025", actual, estimate, fiscalQuarter:"4Q2026", calendarQuarter, difference:"0.08" (chaîne), surprisePct:"5.32" (chaîne, en %), periodEndDate, reportedDate}`, plus `currentQuarterEstimate`, `earningsDate` et `isEarningsDateEstimate` ;
  - `financialsChart.yearly[4]` et `quarterly[4]` = `{date, revenue, earnings, profitMargin}` ;
  - `financialCurrency`.
  
  Pour MC.PA, `earningsChart.quarterly` est vide (`[]`), mais `financialsChart.yearly` couvre bien 4 ans (2022→2025) — API 2026-11-19 (U3).

**Analystes, calendrier, initiés et actionnariat**
- `recommendationTrend.trend[4]` contient les périodes `0m, -1m, -2m, -3m` × `strongBuy, buy, hold, sell, strongSell`. Le module est présent pour les 5 actions, y compris MC.PA (`0m` : 3/13/10/1/0) et ASML.AS — API 2026-11-19 (U3).
- `upgradeDowngradeHistory.history[]` contient `epochGradeDate, firm, toGrade, fromGrade, action, priceTargetAction, currentPriceTarget, priorPriceTarget` :
  - valeurs de `action` : `up`, `down`, `main`, `reit`, `init` ;
  - valeurs de `priceTargetAction` : `Maintains`, `Raises`, `Lowers`, `Announces`, `Removes` ou vide.
  
  Volumes :
  - NVDA : 1004 entrées, du 2018-08-15 au 2026-11-18 ;
  - MSFT : 956 entrées depuis 2012-10-01, dont 913 avec un objectif de cours (le plus ancien au 2012-10-19) ;
  - DDOG : 517 entrées ;
  - **absent pour MC.PA et ASML.AS**.
  
  — API 2026-11-19 (U3).
- `calendarEvents` = `earnings {earningsDate[], earningsCallDate[], isEarningsDateEstimate, earningsAverage, earningsLow, earningsHigh, revenueAverage, revenueLow, revenueHigh}, exDividendDate, dividendDate`. MSFT : date estimée au 2027-01-27 (`isEarningsDateEstimate: true`). MC.PA : `earningsDate: []`, seuls les champs revenue* sont remplis — API 2026-11-19 (U3).
- `insiderTransactions.transactions[]` contient `shares, value, transactionText, filerName, filerRelation, startDate, ownership` (`filerUrl` et `moneyText` sont vides) :
  - NVDA : 150 transactions, du 2025-03-03 au 2026-09-21 ;
  - MSFT : 91 transactions, la dernière le 2026-11-10 ;
  - DDOG : 150 transactions, la dernière le 2026-11-09 ;
  - **absent pour MC.PA et ASML.AS**. `insiderHolders` y est vide (`[]`).
  
  — API 2026-11-19 (U3).
- `netSharePurchaseActivity` (`period: "6m"`) :
  - pour les actions US, 13 champs : `buyInfoCount, buyInfoShares, buyPercentInsiderShares, sellInfoCount, sellInfoShares, sellPercentInsiderShares, netInfoCount, netInfoShares, netPercentInsiderShares, netInstSharesBuying, netInstBuyingPercent, totalInsiderShares` ;
  - pour MC.PA et ASML.AS, 9 champs, **tous à 0** (valeur factice).
  
  — API 2026-11-19 (U3).
- `majorHoldersBreakdown` = `insidersPercentHeld, institutionsPercentHeld, institutionsFloatPercentHeld` (fractions) et `institutionsCount`. Le module est disponible aux US et en Europe (MC.PA : 50,33 % détenus par les initiés). `institutionOwnership` et `fundOwnership` contiennent `ownershipList[≤10] {reportDate, organization, pctHeld, position, value, pctChange}`. Le `reportDate` est le 2026-09-30 pour les institutions et le 2026-06-30 (NVDA) ou 2026-07-31 (MC.PA) pour les fonds. `majorDirectHolders` est vide partout — API 2026-11-19 (U3).

**États financiers dans quoteSummary : vidés**
- `incomeStatementHistory` et `incomeStatementHistoryQuarterly` ont 4 entrées chacun. Seuls `totalRevenue` et `netIncome` ont une valeur réelle. `costOfRevenue, grossProfit, totalOperatingExpenses, ebit, incomeTaxExpense` sont présents mais **à 0**. Les champs `researchDevelopment, sellingGeneralAdministrative, operatingIncome, interestExpense, incomeBeforeTax, netIncomeFromContinuingOps, …` sont vides. Sur les 8 entrées (4 annuelles et 4 trimestrielles), ces 5 champs valent 0 dans 100 % des cas pour les 5 actions. `totalRevenue` est réel dans 8 entrées sur 8, et `netIncome` aussi, sauf pour MC.PA (4 sur 8 : le trimestriel est à 0) — API 2026-11-19 (U3).
- `balanceSheetHistory(+Quarterly)` : 4 entrées ne contenant **que** `endDate`. `cashflowStatementHistory(+Quarterly)` : 4 entrées ne contenant que `netIncome` — API 2026-11-19 (U3).
- Le code de yahoo-finance2 affiche cet avertissement : « QuoteSummary financial statements submodules like … have provided almost no data since Nov 2024. Use `fundamentalsTimeSeries` instead. ». Sa documentation barre `incomeStatementHistory*`, `balanceSheetHistory*` et `cashflowStatementHistory*` — [yahoo-finance2 src/modules/quoteSummary.ts](https://raw.githubusercontent.com/gadicc/yahoo-finance2/devel/src/modules/quoteSummary.ts).
- Exception pour la fraîcheur : le 2026-11-19, `incomeStatementHistoryQuarterly` contenait déjà le trimestre de NVDA clos le 2026-10-31 (CA 115.84 G$, RN 65.29 G$) — API 2026-11-19 (U3).

**Autres modules**
- `esgScores` est absent pour les 8 symboles. Demandé seul, il renvoie 404 `"No fundamentals data found for symbol: NVDA"`. Il ne figure pas dans la liste des modules de yahoo-finance2, mais figure toujours dans celle de yfinance — API 2026-11-19 (U3) ; [yahoo-finance2 quoteSummary.ts](https://raw.githubusercontent.com/gadicc/yahoo-finance2/devel/src/modules/quoteSummary.ts) ; [yfinance const.py](https://raw.githubusercontent.com/ranaroussi/yfinance/main/yfinance/const.py).
- `indexTrend` : `symbol: "SP5"` et `estimates[5]`, avec les périodes `0q, +1q, 0y, +1y, LTG` et leur `growth` (fraction, fmt sans %, par exemple LTG 0.122). `peRatio` et `pegRatio` sont vides. C'est le **S&P 500** même pour MC.PA et ASML.AS. `industryTrend` et `sectorTrend` sont vides (`symbol: null`, `estimates: []`) — API 2026-11-19 (U3).
- `assetProfile` contient `industry/industryKey/industryDisp, sector/sectorKey/sectorDisp, fullTimeEmployees, longBusinessSummary, website, irWebsite`, l'adresse, et des **scores de gouvernance** de 1 à 10 : `auditRisk, boardRisk, compensationRisk, shareHolderRightsRisk, overallRisk` (NVDA : 5/10/4/6/8) avec `governanceEpochDate` (2026-11-01). `companyOfficers` est **vide pour NVDA** mais contient 10 entrées pour MSFT, DDOG, MC.PA et ASML.AS. `executiveTeam` est vide partout — API 2026-11-19 (U3).
- `secFilings` :
  - NVDA : 83 dépôts `{date, type, title, edgarUrl, exhibits}` ;
  - MC.PA : un seul dépôt lié aux ADR (F-6EF, 2022) ;
  - ASML.AS : absent.
  
  `pageViews` (`shortTermTrend/midTermTrend/longTermTrend`) n'existe que pour les actions US. `components` est vide (`[]`) pour ^GSPC — API 2026-11-19 (U3).
- yfinance liste aussi les modules `earningsHistoryGaap`, `earningsHistoryNonGaap`, `earningsTrendGaap` et `earningsTrendNonGaap` (non testés ici) — [yfinance const.py](https://raw.githubusercontent.com/ranaroussi/yfinance/main/yfinance/const.py).

**Modules des fonds et ETF (fundProfile, topHoldings, fundPerformance)**
- VUAA.DE :
  - `fundProfile` : `family`, `legalType: "Exchange Traded Fund"`, `feesExpensesInvestment.annualHoldingsTurnover` (0.06) et `totalNetAssets`, mais **pas** de `annualReportExpenseRatio`. `defaultKeyStatistics` donne `totalAssets` (89.4 G), `fundFamily`, `fundInceptionDate` (2019-05-14) et `legalType` ;
  - `topHoldings` : les 10 premières lignes `{symbol, holdingName, holdingPercent}` (fractions ; AAPL 7.71 %), 11 `sectorWeightings`, les parts `stockPosition/bondPosition/cashPosition/…` et `equityHoldings` ;
  - `fundPerformance` : seul `annualTotalReturns.returns[] {year, annualValue}` est réel (2025 : 17.37 %). `trailingReturns` est **tout à 0**, avec `asOfDate` au 1970-01-01. `riskOverviewStatistics.riskStatistics` est vide.
  
  — API 2026-11-19 (U3).
- `equityHoldings` de VUAA.DE (ETF S&P 500) vaut `priceToEarnings 0.04261, priceToBook 0.19574, priceToSales 0.28176, priceToCashflow 0.06113`. Ce sont visiblement les **inverses** des multiples : 1/0.04261 ≈ 23.5, soit un PER plausible pour le S&P 500 — API 2026-11-19 (U3). L'interprétation comme inverse est une inférence, voir plus bas.
- LQQ.PA :
  - `fundProfile.feesExpensesInvestment.annualReportExpenseRatio` vaut 0.006 (0,60 %) ;
  - `defaultKeyStatistics` donne `ytdReturn` 9.20 %, `threeYearAverageReturn` 29.05 % et `fiveYearAverageReturn` 11.15 %, mais `beta3Year` vaut 0.00 ;
  - `topHoldings.holdings` et `sectorWeightings` sont **vides** ;
  - en revanche, `fundPerformance.trailingReturns` est rempli (au 2026-11-17 : ytd 0.23737, 1 mois -0.121, 3 mois 0.018), tout comme `annualTotalReturns` (2023 : 112.33 %, 2024 : 57.02 %, 2025 : 14.16 %) ;
  - v7 donne `ytdReturn` 23.737 (en %), ce qui concorde avec `trailingReturns.ytd`. Le `ytdReturn` de 9.20 % de `defaultKeyStatistics` est donc incohérent, probablement périmé.
  
  — API 2026-11-19 (U3, U6).
- Fonds 0P0000CQSX.F (données de type Morningstar) :
  - `defaultKeyStatistics` donne `morningStarOverallRating` 4, `morningStarRiskRating` 3, `beta3Year` 1.08, `annualReportExpenseRatio` 1.60 % et `fundInceptionDate` (2007-12-28) ;
  - `topHoldings` donne l'allocation (actions 40.28 %, obligations 32.22 %, liquidités 5.06 %, autres 20.10 %), 2 lignes, 11 secteurs, `bondHoldings` (`maturity` 9.891, `duration` 4.02) et `equityHoldings` ;
  - `fundPerformance` est complet :
    - `performanceOverview` (avec `asOfDate` au 2026-11-17, `ytdReturnPct`, `fiveYrAvgReturnPct`, `numYearsUp`/`Down`, `bestOneYrTotalReturn`) ;
    - `trailingReturns`, du mois aux 10 ans (fractions) ;
    - `annualTotalReturns`, `pastQuarterlyReturns` (q1–q4 par année), `rankInCategory` et `loadAdjustedReturns` ;
    - `riskOverviewStatistics.riskStatistics[]` (3y/5y/10y : `alpha, beta, meanAnnualReturn, rSquared, stdDev, sharpeRatio, treynorRatio`), avec `riskRating` 3. Ces valeurs sont exprimées en points (`stdDev` 5.89, `rSquared` 65.98).
  
  — API 2026-11-19 (U3).

**v7/finance/quote (un appel pour plusieurs symboles, crumb obligatoire)**
- Pour NVDA, 88 champs, dont `averageAnalystRating`, `trailingPE`, `forwardPE`, `priceToBook`, `epsTrailingTwelveMonths`, `epsForward`, `epsCurrentYear`, `priceEpsCurrentYear`, `bookValue`, `marketCap`, `sharesOutstanding`, `fiftyDayAverage`, `twoHundredDayAverage` (avec `…Change` et `…ChangePercent`), `fiftyTwoWeekHigh/Low/ChangePercent`, `earningsTimestamp(Start/End)`, `isEarningsDateEstimate`, `dividendYield`, `trailingAnnualDividendYield`, `financialCurrency`, `firstTradeDateMilliseconds`. Les ETF et fonds ont en plus `netAssets`, `netExpenseRatio`, `ytdReturn` et `trailingThreeMonthReturns` — API 2026-11-19 (U6).
- Unités différentes de quoteSummary :
  - `dividendYield` vaut **0.66** (%) dans v7 contre 0.0066 dans `summaryDetail` ;
  - `fiftyTwoWeekChangePercent` vaut -16.43 (%) dans v7 contre -0.1643 pour `52WeekChange` ;
  - `netExpenseRatio` de LQQ vaut 0.6 (%) dans v7 contre 0.006 pour `annualReportExpenseRatio` ;
  - `trailingAnnualDividendYield` est une fraction dans les deux.
  
  — API 2026-11-19 (U3, U6).

**insights (ws/insights/v2, sans crumb)**
- NVDA : `instrumentInfo.technicalEvents` (Trading Central) contient `shortTermOutlook`, `intermediateTermOutlook` et `longTermOutlook`, chacun avec `{stateDescription, direction, score, scoreDescription, sectorDirection, sectorScore, indexDirection, indexScore}` — API 2026-11-19 (U7).
- NVDA : `keyTechnicals {support, resistance, stopLoss}` et `valuation {description:"Undervalued", discount:"51%", relativeValue:"Discount", provider:"Trading Central"}` — API 2026-11-19 (U7).
- NVDA : `companySnapshot.company {innovativeness, hiring, sustainability, insiderSentiments, earningsReports, dividends}` (valeurs de 0 à 1 ; le secteur vaut 0.5 partout) et `recommendation {targetPrice:220, provider:"Argus Research", rating:"BUY"}` — API 2026-11-19 (U7).
- NVDA : 100 métadonnées de rapports (`reports`, Argus), `sigDevs`, et `upsell` (résumés optimistes et pessimistes de Morningstar) — API 2026-11-19 (U7).
- MC.PA et ASML.AS n'ont que `sigDevs` (plus `secReports` pour MC.PA). VUAA.DE n'a presque rien — API 2026-11-19 (U7).

### Inferences
- Pour noter une action, **un seul appel quoteSummary** avec `financialData,defaultKeyStatistics,summaryDetail,price,earningsTrend,earningsHistory,recommendationTrend,upgradeDowngradeHistory,calendarEvents,netSharePurchaseActivity,majorHoldersBreakdown,assetProfile` suffit pour les ratios « instantanés » : valorisation, rentabilité, croissance, consensus et révisions. Les fondamentaux pluriannuels doivent venir de la timeseries (section 2).
- Le code doit normaliser les unités champ par champ :
  - diviser par 100 `debtToEquity`, `fiveYearAvgDividendYield` et les champs en % de v7 ;
  - traiter `0` comme une valeur **manquante** dans les modules où 0 sert de remplissage : `incomeStatementHistory`, `trailingReturns` des ETF, `netSharePurchaseActivity` hors US, `beta3Year`, `bid`/`ask` ;
  - traiter `{}` comme `null`.
- Le signal de révision des estimations (`epsTrend` et `epsRevisions`) existe aussi pour les grandes valeurs européennes, mais seulement sur l'horizon annuel pour les sociétés à publication semestrielle (MC.PA). Le signal de surprise (`earningsHistory`) peut manquer en Europe, et `upgradeDowngradeHistory` y est absent.
- Les multiples `equityHoldings` des ETF semblent inversés (rendements plutôt que multiples). C'est déduit d'un seul ETF S&P 500 : à vérifier sur d'autres avant usage.
- `financialData.freeCashflow` correspond probablement au « levered free cash flow » de la page Statistics de Yahoo, et non à OCF − capex. Ce n'est pas vérifié dans une documentation.

### Gaps
- La cause de l'écart `totalDebt` de MSFT (133.9 G$ contre 57.2 G$) n'a pas été trouvée. Pour la dette, privilégier les postes de bilan de la timeseries.
- La date exacte du vidage des modules d'états financiers n'est pas confirmée : yahoo-finance2 indique « since Nov 2024 », alors que la consigne évoquait « autour de 2023 ». Aucune source primaire de Yahoo n'existe.
- Les modules `earningsTrendGaap/NonGaap` et `earningsHistoryGaap/NonGaap` n'ont pas été testés.
- La définition officielle des champs (méthode de calcul de ROE/ROA, moyenne ou fin de période) n'est publiée nulle part. ROE = RN TTM / capitaux propres de fin de période donne un peu moins que Yahoo (NVDA 0.988 contre 1.174, MSFT 0.303 contre 0.342), ce qui suggère une moyenne. Ce n'est pas vérifié.

## 2. Endpoint fundamentals-timeseries : clés `type`, profondeur d'historique, crumb, utilité pour Piotroski, accruals, croissance des actifs et émissions nettes

### Takeaway
La timeseries **ne demande ni cookie ni crumb** : réponse 200 avec un UA de navigateur ou celui de l'app. C'est la seule source Yahoo d'états financiers détaillés. Elle fournit **au plus 4 exercices annuels** et **5 trimestres** par clé, même en demandant depuis 1985. S'y ajoutent les agrégats TTM, ainsi que des multiples de valorisation sur environ 5 trimestres et 2 à 4 ans. Pour les 5 actions testées, européennes comprises, toutes les entrées du Piotroski F-score, des accruals, de la croissance des actifs et des émissions nettes d'actions sont disponibles sur 4 ans. Le trimestriel est absent pour MC.PA (publication semestrielle) et la mise à jour après résultats est partielle pendant quelques jours.

### Cited Findings
- Sans cookie ni crumb, `TS?type=annualTotalRevenue,annualNetIncome` pour NVDA a renvoyé 200 avec 4 points chacun (2023-01-31 → 2026-01-31), aussi bien avec l'UA Chrome qu'avec `Mozilla/5.0 (compatible; selffinance/1.0)` — API 2026-11-19 (U4).
- Forme de la réponse :
  - enveloppe : `{"timeseries":{"result":[{"meta":{"symbol":["NVDA"],"type":["annualTotalRevenue"]},"timestamp":[…],"annualTotalRevenue":[{"dataId":20100,"asOfDate":"2026-01-31","periodType":"12M","currencyCode":"USD","reportedValue":{"raw":215938000000,"fmt":"215.94B"}}, …]}],"error":null}}` ;
  - une clé sans données ne renvoie que `{"meta":{…}}`, sans `timestamp` ;
  - `periodType` vaut `12M` (annual), `3M` (quarterly) ou `TTM` (trailing).
  
  — API 2026-11-19 (U4).
- Les préfixes sont `annual`, `quarterly` et `trailing` (ce dernier pour le compte de résultat et les flux de trésorerie). yfinance construit l'URL avec toutes les clés d'un état et `period1=493590046` — [yfinance const.py](https://raw.githubusercontent.com/ranaroussi/yfinance/main/yfinance/const.py). Sa version 1.5.1 ajoute « Fall back to chunked requests when single-URL fundamentals fetch times out » — [yfinance CHANGELOG](https://github.com/ranaroussi/yfinance/blob/main/CHANGELOG.rst).
- Listes de clés :
  - `fundamentals_keys` de yfinance compte 103 clés de compte de résultat, 149 de bilan et 123 de flux — [yfinance const.py](https://raw.githubusercontent.com/ranaroussi/yfinance/main/yfinance/const.py) ;
  - `timeseries.json` de yahoo-finance2 en compte 142, 195 et 147 — [yahoo-finance2 timeseries.json](https://raw.githubusercontent.com/gadicc/yahoo-finance2/devel/src/lib/timeseries.json) ;
  - les 115 clés propres à yahoo-finance2 (dépôts, prêts, primes : banques et assurances) n'ont rien renvoyé pour NVDA — API 2026-11-19 (U4).
- **Clés de compte de résultat avec des données annuelles** (au moins une des 5 actions ; « (sauf X) » signale une absence) : `TotalRevenue, OperatingRevenue, CostOfRevenue, ReconciledCostOfRevenue, GrossProfit, OperatingExpense, SellingGeneralAndAdministration, ResearchAndDevelopment (sauf MC.PA), GeneralAndAdministrativeExpense (MSFT/DDOG/MC.PA), SellingAndMarketingExpense (MSFT/DDOG/MC.PA), OperatingIncome, TotalOperatingIncomeAsReported, EBIT, EBITDA, NormalizedEBITDA, ReconciledDepreciation, InterestExpense, InterestIncome, NetInterestIncome, InterestExpenseNonOperating, InterestIncomeNonOperating, NetNonOperatingInterestIncomeExpense, OtherIncomeExpense, OtherNonOperatingIncomeExpenses, SpecialIncomeCharges, TotalUnusualItems, TotalUnusualItemsExcludingGoodwill, TaxEffectOfUnusualItems, PretaxIncome, TaxProvision, TaxRateForCalcs, NetIncome, NetIncomeCommonStockholders, NetIncomeContinuousOperations, NetIncomeFromContinuingAndDiscontinuedOperation, NetIncomeFromContinuingOperationNetMinorityInterest, NetIncomeIncludingNoncontrollingInterests, NormalizedIncome, DilutedNIAvailtoComStockholders, BasicEPS, DilutedEPS, BasicAverageShares, DilutedAverageShares, TotalExpenses, MinorityInterests (MC.PA)` (56 clés au total) — API 2026-11-19 (U4).
- **Clés de bilan présentes pour les 5 actions** : `AccountsPayable, AccountsReceivable, AccumulatedDepreciation, CapitalStock, CashAndCashEquivalents, CashCashEquivalentsAndShortTermInvestments, CommonStock, CommonStockEquity, CurrentAssets, CurrentDebt, CurrentDebtAndCapitalLeaseObligation, CurrentLiabilities, Goodwill, GoodwillAndOtherIntangibleAssets, GrossPPE, InvestedCapital, LongTermDebt, LongTermDebtAndCapitalLeaseObligation, MachineryFurnitureEquipment, NetPPE, NetTangibleAssets, OrdinarySharesNumber, OtherCurrentAssets, OtherCurrentLiabilities, OtherIntangibleAssets, OtherNonCurrentAssets, OtherProperties, OtherShortTermInvestments, Payables, Properties, RetainedEarnings, ShareIssued, StockholdersEquity, TangibleBookValue, TotalAssets, TotalCapitalization, TotalDebt, TotalEquityGrossMinorityInterest, TotalLiabilitiesNetMinorityInterest, TotalNonCurrentAssets, TotalNonCurrentLiabilitiesNetMinorityInterest, TotalTaxPayable, WorkingCapital` — API 2026-11-19 (U4).
- **Clés de bilan partielles** (66 au total), par exemple `Inventory` (absent pour DDOG), `NetDebt` (absent pour ASML), `CapitalLeaseObligations`, `TreasurySharesNumber`, `MinorityInterest` et `PreferredStock` — API 2026-11-19 (U4).
- **Clés de flux de trésorerie présentes pour les 5 actions** : `OperatingCashFlow, InvestingCashFlow, FinancingCashFlow, FreeCashFlow, CapitalExpenditure, PurchaseOfPPE, NetPPEPurchaseAndSale, DepreciationAndAmortization, ChangeInWorkingCapital, ChangeInReceivables, ChangeInPayable, NetIncomeFromContinuingOperations, RepurchaseOfCapitalStock, CommonStockPayments, NetCommonStockIssuance, IssuanceOfDebt, RepaymentOfDebt, LongTermDebtIssuance, LongTermDebtPayments, NetLongTermDebtIssuance, NetIssuancePaymentsOfDebt, NetBusinessPurchaseAndSale, NetInvestmentPurchaseAndSale, BeginningCashPosition, EndCashPosition, ChangesInCash` — API 2026-11-19 (U4).
- **Clés de flux partielles** (55 au total), par exemple `CashDividendsPaid` (absent pour DDOG), `StockBasedCompensation`, `IssuanceOfCapitalStock` (absent pour NVDA) et `EffectOfExchangeRateChanges` — API 2026-11-19 (U4).
- **Profondeur annuelle** : au plus 4 points par clé pour les 5 actions, avec `period1` en 1985. Pour `TotalRevenue`, NVDA a les exercices 2023-01-31 à 2026-01-31. Pour `TotalRevenue` et `TotalAssets`, MC.PA, ASML.AS et DDOG ont 2022-12-31 à 2025-12-31. Certaines autres clés commencent un an plus tôt, si bien que l'union des dates d'un état atteint 5 exercices (par exemple 2021-12-31 → 2025-12-31), mais jamais plus de 4 points par clé — API 2026-11-19 (U4).
- **Profondeur trimestrielle** :
  - au plus 5 points pour NVDA, MSFT, DDOG et ASML (par exemple MSFT 2025-03-31 → 2026-09-30) ;
  - **MC.PA** : 0 clé trimestrielle de compte de résultat (0/103) et de flux (0/123), seulement 3 points semestriels de bilan (2025-06-30, 2025-12-31, 2026-06-30).
  
  — API 2026-11-19 (U4).
- **Trailing (TTM)** : 1 ou 2 points pour la plupart des clés, le dernier TTM, par exemple `trailingTotalRevenue` de NVDA au 2026-10-31 = 361.808 G$. `trailingDilutedEPS` a 6 à 13 points (historique du BPA TTM glissant sur environ 3 ans). Clés trailing avec données : NVDA 80/226, MSFT 103/226, MC.PA 89/226 — API 2026-11-19 (U4).
- **Valorisation** : les types `quarterly|trailing` × `MarketCap, EnterpriseValue, PeRatio, ForwardPeRatio, PegRatio, PsRatio, PbRatio, EnterprisesValueRevenueRatio, EnterprisesValueEBITDARatio` sont tous remplis (18/18) pour NVDA, MSFT, DDOG et ASML :
  - `quarterly*` a 5 points en fin de trimestre ;
  - `trailing*` a 7 à 10 points à dates irrégulières, de 2022-09-02 (MSFT), 2023-03-07 (DDOG) ou 2024-06-10 (NVDA, ASML, MC.PA) jusqu'au 2026-11-18 ;
  - MC.PA n'a que les 9 séries `trailing*` ;
  - les ETF et le fonds n'ont aucune série (`annualTotalRevenue`, `quarterlyMarketCap`… vides).
  
  — API 2026-11-19 (U4).
- yfinance 1.5.1 a remplacé le scraping HTML de la page « valuation measures » par cette API — [yfinance CHANGELOG](https://github.com/ranaroussi/yfinance/blob/main/CHANGELOG.rst).
- **Fraîcheur après publication** (cas NVDA, résultats le 2026-11-17 d'après `calendarEvents`) : le 2026-11-19, les séries `trailing*` et les BPA et nombres d'actions trimestriels étaient à jour au 2026-10-31. Mais `quarterlyNetIncome`, le bilan trimestriel et les flux trimestriels s'arrêtaient encore au 2026-07-31. Le module quoteSummary `incomeStatementHistoryQuarterly`, lui, avait déjà le 2026-10-31 — API 2026-11-19 (U3 + U4).
- `asOfDate` est ramené à la **fin de mois** : le trimestre fiscal de NVDA clos le 2026-10-25 (`mostRecentQuarter`) apparaît au 2026-10-31, et l'exercice clos le 2026-01-25 au 2026-01-31. `currencyCode` est la devise de reporting (EUR pour MC.PA et ASML) — API 2026-11-19 (U3 + U4).
- **Entrées du Piotroski et des facteurs de qualité** (nombre de points annuels, dernier exercice) : `NetIncome`, `TotalAssets`, `OperatingCashFlow`, `LongTermDebt`, `TotalDebt`, `CurrentAssets`, `CurrentLiabilities`, `OrdinarySharesNumber`, `ShareIssued`, `DilutedAverageShares`, `BasicAverageShares`, `GrossProfit`, `TotalRevenue`, `CostOfRevenue`, `StockholdersEquity`, `FreeCashFlow`, `CapitalExpenditure`, `EBIT`, `EBITDA`, `InterestExpense`, `RetainedEarnings`, `WorkingCapital`, `InvestedCapital`, `NetPPE`, `AccountsReceivable`, `ReconciledDepreciation`, `DilutedEPS`, `TaxRateForCalcs`, `TotalLiabilitiesNetMinorityInterest` et `CashAndCashEquivalents` ont 4 points annuels pour les 5 actions (dernier exercice : NVDA 2026-01-31, MSFT 2026-06-30, DDOG, MC.PA et ASML 2025-12-31). Exceptions :
  - `Inventory` : absent pour DDOG ;
  - `ResearchAndDevelopment` : absent pour MC.PA ;
  - `CashDividendsPaid` : absent pour DDOG ;
  - `IssuanceOfCapitalStock` : absent pour NVDA ;
  - `RepurchaseOfCapitalStock` : seulement 2 points pour DDOG (dernier en 2022).
  
  — API 2026-11-19 (U4).

### Inferences
- Avec 4 exercices, le **Piotroski F-score** se calcule pour au moins 2 années consécutives (t contre t-1, puis t-1 contre t-2), à condition d'utiliser les actifs d'ouverture ou de fin d'exercice. Il se calcule aussi pour 3 années si l'on n'utilise pas d'actifs moyens. Le calcul tient sans crumb, même en Europe. Les 9 critères utilisent : `NetIncome/TotalAssets` (ROA), `OperatingCashFlow`, ΔROA, accruals = (NI − CFO)/TA, Δ(`LongTermDebt`/TA), Δ(`CurrentAssets`/`CurrentLiabilities`), émissions via `OrdinarySharesNumber` ou `DilutedAverageShares`, Δ(`GrossProfit`/`TotalRevenue`) et Δ(`TotalRevenue`/TA).
- La croissance des actifs (ΔTotalAssets), les émissions nettes (ΔOrdinarySharesNumber, ou `NetCommonStockIssuance`/`RepurchaseOfCapitalStock`) et les accruals se calculent de la même façon. Une clé absente (`Inventory`, `ResearchAndDevelopment`, `IssuanceOfCapitalStock`…) doit être traitée comme « non publiée » et non comme une erreur.
- 4 ans ne suffisent pas pour les scores qui demandent 5 à 10 ans : stabilité des marges sur 5 ans, croissance du BPA sur 5 ans, moyennes de type Shiller. Il faudrait stocker l'historique côté Supabase au fil des années ou utiliser une autre source (SEC EDGAR pour les sociétés US).
- Pour les multiples historiques sur plus de 2 ans, il vaut mieux les recalculer à partir des cours (`chart`) et des BPA annuels que d'utiliser les séries `trailing*`, trop courtes et à dates irrégulières.
- Juste après une publication, mélanger `quarterly*` (en retard) et `trailing*` ou quoteSummary (à jour) peut donner des ratios incohérents. Il faut prendre le même `asOfDate` pour le numérateur et le dénominateur.

### Gaps
- Le comportement de la timeseries avec l'UA par défaut de Deno ou Node (`Deno/x`, `node`) n'a pas été testé. Seul `getcrumb` a été testé avec ces UA (section 5).
- Les clés `trailing*` du bilan n'ont pas été testées, puisque yfinance n'en demande pas.
- On ignore si les URL très longues (plus de 140 clés) passent toujours. yfinance a dû ajouter un repli par morceaux en 1.5.1. Ici, les 149 clés de bilan en un appel ont fonctionné.
- Le nombre de jours nécessaires pour que les séries trimestrielles rattrapent une publication n'a pas été mesuré.

## 3. Endpoint chart : profondeur d'historique, adjclose et close, dividendes et splits, indices de référence

### Takeaway
`v8/finance/chart` ne demande ni cookie ni crumb. Il donne l'historique complet en **quotidien** si l'on passe `period1=0&period2=<maintenant>` : 7 001 séances pour NVDA depuis 1999, 10 252 pour MSFT depuis 1986, 24 840 pour le S&P 500 depuis 1927. En revanche, `range=max` **dégrade silencieusement l'intervalle** (1d devient 1mo, 3mo ou 1wk) et peut tronquer le début. `close` est ajusté des splits et `adjclose` des splits et des dividendes. Les événements ne sont renvoyés qu'avec `events=div,split`. ^GSPC, ^SP500TR, ^NDX, ^STOXX50E, ^STOXX, ^FCHI, ^GDAXI, ^N100, URTH, ACWI, IWDA.AS, EUNL.DE, CW8.PA et ^990100-USD-STRD fonctionnent. ^XNDX et ^SX5T ne sont pas utilisables.

### Cited Findings
- Avec `range=max`, l'intervalle demandé est remplacé :
  - NVDA, `interval=1d` : `dataGranularity` 1mo, 335 points ;
  - MSFT, 1d, 1wk ou 1mo : 3mo, 164 points ;
  - DDOG, 1d : 1wk, 376 points ;
  - ^GSPC, 1mo : 3mo, 169 points seulement depuis 1984-12-01, alors que `firstTradeDate` est en 1927 ;
  - VUAA.DE (historique court) : reste en 1d, 481 points.
  
  — API 2026-11-19 (U5).
- Avec `period1=0&period2=<maintenant>&interval=1d` :
  - NVDA : 7 001 points (1999-01-22 → 2026-11-19) ;
  - MSFT : 10 252 points (1986-03-13 → …), avec 91 dividendes et 9 splits (`events=div,split`) ;
  - MC.PA : 6 908 points depuis 2000-01-03 ;
  - ^GSPC, avec `period1=-1325635200` : 24 840 points depuis 1927-12-30.
  
  `range=10y&interval=1d` donne 2 513 points, `5y` 1 255 et `2y` 502. `validRanges` vaut `["1d","5d","1mo","3mo","6mo","1y","2y","5y","10y","ytd","max"]` — API 2026-11-19 (U5).
- `indicators.adjclose` est présent en 1d, 1wk et 1mo, mais **absent en intrajournalier** (5m) — API 2026-11-19 (U5).
- `close` est déjà ajusté des splits : la clôture mensuelle de NVDA en février 1999 vaut 0.0457.
- `adjclose` intègre en plus les dividendes :
  - MC.PA, premier point sur 5 ans : `close` 733.50, `adjclose` 665.76 ;
  - URTH (ETF distribuant) en 2012 : `close` 55.00, `adjclose` 41.79 ;
  - IWDA.AS, EUNL.DE, CW8.PA, VUAA.DE et LQQ.PA (capitalisants) : `close` = `adjclose`.
  
  — API 2026-11-19 (U5).
- Format des événements :
  - `events.dividends{<ts>:{amount, date}}`, par exemple NVDA `{"amount":0.25,"date":1789047000}` ;
  - `events.splits{<ts>:{date, numerator, denominator, splitRatio}}`, par exemple NVDA `{"numerator":10,"denominator":1,"splitRatio":"10:1"}` (2024-06) ;
  - `capitalGains` (fonds) n'existe que si demandé ;
  - sans `events=…`, aucun événement n'est renvoyé, même en `period1=0`.
  
  — API 2026-11-19 (U5).
- Champs de `meta` : `currency, symbol, exchangeName, fullExchangeName, instrumentType, firstTradeDate, regularMarketTime, hasPrePostMarketData, gmtoffset, timezone, exchangeTimezoneName, regularMarketPrice, regularMarketChangePercent, fulldayPrice, fulldayChange, fulldayChangePercent, fiftyTwoWeekHigh, fiftyTwoWeekLow, regularMarketDayHigh, regularMarketDayLow, regularMarketVolume, longName, shortName, chartPreviousClose, priceHint, currentTradingPeriod, dataGranularity, range, validRanges` — API 2026-11-19 (U5).
- Historique selon la cotation et non selon le produit :
  - VUAA.DE (XETRA) n'a de données que depuis 2024-12-30, avec 2 clôtures `null`, alors que `fundInceptionDate` est le 2019-05-14 ;
  - le fonds 0P0000CQSX.F ne remonte qu'au 2018-01-02 (lancé en 2007), en hebdomadaire avec `range=max` ;
  - LQQ.PA remonte à 2009-01-01, ASML.AS à 1998-07-20.
  
  — API 2026-11-19 (U3 + U5).
- Indices de référence (`range=max`, `interval=1mo` ; date de `firstTradeDate`) :

  | Symbole | Description | Début de l'historique |
  |---|---|---|
  | ^GSPC | S&P 500 | 1927 |
  | ^SP500TR | S&P 500 dividendes réinvestis | 1988-01-04 |
  | ^NDX | Nasdaq-100 | 1985-10-01 |
  | ^STOXX50E | Euro Stoxx 50 | 2007-03-30 seulement |
  | ^STOXX | STOXX Europe 600 | 2004-04-26 |
  | ^FCHI | CAC 40 | 1990-03-01 |
  | ^GDAXI | DAX | 1987-12-30 |
  | ^N100 | Euronext 100 | 1999-12-31 |
  | URTH | ETF MSCI World, USD | 2012-01-12 |
  | ACWI | ETF MSCI ACWI | 2008-03-28 |
  | IWDA.AS | ETF MSCI World, EUR | 2009-09-25 |
  | EUNL.DE | ETF MSCI World, EUR | 2009-09-25 |
  | CW8.PA | ETF MSCI World, EUR | 2009-06-16 |
  | ^990100-USD-STRD | indice MSCI World | 1972-01-03 (`currency` à `null` dans `meta`) |

  — API 2026-11-19 (U5).
- `^XNDX` (Nasdaq-100 dividendes réinvestis) ne renvoie qu'**un seul point**, en granularité 1y. `^SX5T` renvoie 404 `"No data found, symbol may be delisted"` — API 2026-11-19 (U5).
- yfinance considère `fc.yahoo.com` comme facultatif pour le graphique : « fc.yahoo.com is non-critical: chart API works without its [cookie] » — [yfinance data.py](https://raw.githubusercontent.com/ranaroussi/yfinance/main/yfinance/data.py).

### Inferences
- Pour la force relative et le momentum (12-1 mois, 52 semaines, moyennes mobiles), `range=2y&interval=1d` (502 séances) suffit. Le `meta` donne déjà `fiftyTwoWeekHigh/Low` et `regularMarketPrice`.
- Pour la volatilité et le drawdown sur 5 à 10 ans, `range=5y` ou `range=10y` en 1d fonctionne. Pour l'historique complet, utiliser `period1/period2` et jamais `range=max`.
- Pour comparer à un indice dividendes inclus, il faut de préférence un indice « total return » ou un ETF capitalisant :
  - US : ^SP500TR, ou URTH en `adjclose` ;
  - Monde en EUR : IWDA.AS, EUNL.DE ou CW8.PA ;
  - Europe : faute de ^SX5T, utiliser un ETF capitalisant sur l'Euro Stoxx 50 ou le STOXX 600. Ces tickers n'ont pas été vérifiés ici.
  
  ^GSPC, ^STOXX50E et ^FCHI sont des indices de prix, sans dividendes.
- Le rendement d'une action en devise étrangère doit être converti en EUR, le `fx_rates` de l'app restant la règle, avant de le comparer à un indice en EUR.

### Gaps
- Les tickers d'ETF capitalisants sur l'Euro Stoxx 50 ou le STOXX 600, ou d'indices européens « net return », pouvant servir de référence n'ont pas été vérifiés sur Yahoo.
- La raison des 2 clôtures `null` de VUAA.DE n'a pas été recherchée (probablement des jours sans échange).

## 4. Couverture effective par symbole (actions US, actions européennes, ETF UCITS, fonds)

### Takeaway
Les actions US ont presque tout. Les grandes actions européennes ont l'essentiel des données utiles à la notation : `financialData` complet, estimations annuelles, recommandations, timeseries annuelle sur 4 ans. Il leur manque les révisions d'analystes datées, les initiés, la vente à découvert, l'analyse technique et la valorisation « insights », et souvent le trimestriel. Les ETF UCITS n'ont aucun fondamental de société : seulement le cours, l'encours, les frais (pas toujours), et des lignes et secteurs incomplets. Le fonds « 0P… » est le mieux couvert côté performance et risque (données Morningstar), mais il a moins d'historique de cours.

### Cited Findings
- Matrice issue d'un appel quoteSummary par symbole avec 36 modules. Le chiffre indique les champs de premier niveau non vides sur le total. « – » signifie module absent. Les champs à 0 sont comptés comme remplis.

| Module | NVDA | MSFT | DDOG | MC.PA | ASML.AS | VUAA.DE | LQQ.PA | 0P0000CQSX.F |
|---|---|---|---|---|---|---|---|---|
| financialData | 29/29 | 29/29 | 29/29 | 29/29 | 29/29 | – | – | – |
| defaultKeyStatistics | 35/60 | 35/60 | 31/60 | 28/60 | 28/60 | 5/47 | 10/47 | 7/47 |
| summaryDetail | 42/63 | 42/63 | 39/63 | 42/63 | 42/63 | 28/62 | 32/62 | 20/62 |
| price | 29/42 | 29/42 | 29/42 | 28/41 | 28/41 | 26/40 | 27/41 | 23/41 |
| earningsTrend (périodes BPA remplies) | 4/4 | 4/4 | 4/4 | 2/4 (0y, +1y) | 4/4 | – | – | – |
| earningsHistory (trimestres) | 4 | 4 | 4 | 0 | 4 | – | – | – |
| recommendationTrend | oui | oui | oui | oui | oui | – | – | – |
| upgradeDowngradeHistory | 1004 | 956 | 517 | – | – | – | – | – |
| insiderTransactions | 150 | 91 | 150 | – | – | – | – | – |
| netSharePurchaseActivity | réel | réel | réel | zéros | zéros | – | – | – |
| majorHoldersBreakdown, institution/fundOwnership | oui | oui | oui | oui | oui | – | – | – |
| calendarEvents | 3/3 | 3/3 | 1/3 | 2/3 (pas de date de résultats) | 2/3 | – | – | – |
| shortPercentOfFloat | oui | oui | oui | vide | vide | – | – | – |
| États financiers quoteSummary | vidés | vidés | vidés | vidés | vidés | – | – | – |
| fundProfile / topHoldings / fundPerformance | – | – | – | – | – | 6/14, 11/11, annuel seul | 5/14, lignes vides, 9/9 | 7/14, 11/11, complet |
| esgScores, industryTrend, sectorTrend | absents ou vides | | | | | | | |

  — API 2026-11-19 (U3).
- Couverture de la timeseries (section 2) :
  - NVDA, MSFT, DDOG et ASML.AS : annuel 4 ans, trimestriel 5 trimestres, TTM, 18 séries de valorisation ;
  - MC.PA : annuel 4 ans, bilan semestriel (3 points), pas de compte de résultat ni de flux trimestriels, 9 séries de valorisation `trailing*` ;
  - VUAA.DE, LQQ.PA et 0P0000CQSX.F : aucune donnée.
  
  — API 2026-11-19 (U4).
- Couverture de `insights` : NVDA a l'analyse technique, la valorisation Trading Central, la note Argus et le profil d'entreprise. MC.PA et ASML.AS n'ont que `sigDevs`. VUAA.DE n'a presque rien — API 2026-11-19 (U7).
- Couverture de v7 : les 8 symboles sont renvoyés en un seul appel. Champs par symbole : NVDA 88, MSFT 86, DDOG 84, MC.PA 83, ASML.AS 84, VUAA.DE 60, LQQ.PA 67, 0P0000CQSX.F 55. `averageAnalystRating` est présent pour les 5 actions, y compris en Europe. MC.PA n'a pas d'`earningsTimestamp` — API 2026-11-19 (U6).
- Couverture du graphique :
  - les 8 symboles fonctionnent ;
  - VUAA.DE n'a qu'environ 2 ans d'historique sur XETRA ;
  - la VL du fonds arrive avec 2 jours de décalage ;
  - `instrumentType` vaut `EQUITY`, `ETF` ou `MUTUALFUND`, ce qui permet de choisir automatiquement la grille de notation.
  
  — API 2026-11-19 (U5).
- En Europe, `assetProfile` est aussi complet qu'aux US (10 `companyOfficers` pour MC.PA et ASML.AS, comme pour MSFT et DDOG ; 0 pour NVDA). En revanche, `secFilings` et `pageViews` sont absents ou presque vides — API 2026-11-19 (U3).

### Inferences
- Pour les actions européennes, la note devra se passer des signaux suivants : ventes à découvert, transactions d'initiés, historique des changements de recommandation et d'objectifs, et souvent surprise de BPA et révisions trimestrielles. Les signaux disponibles sont : consensus (`recommendationMean`/`recommendationTrend`), objectifs de cours (`targetMeanPrice`…), révisions annuelles (`epsTrend` 0y/+1y, `epsRevisions`), qualité et valorisation (`financialData` + timeseries annuelle).
- Pour les ETF, une note fondée sur des fondamentaux de société n'a pas de sens avec Yahoo. Il faut s'appuyer sur le prix (tendance, volatilité, drawdown, suivi d'un indice), sur l'encours (`totalAssets` ou v7 `netAssets`) et sur les frais quand ils sont présents (LQQ oui, VUAA non). La composition et les secteurs sont trop lacunaires (LQQ : vide).
- Les fonds « 0P… » ont des champs Morningstar de note et de risque (`morningStarOverallRating`, `riskOverviewStatistics`) directement utilisables, mais l'historique de cours est plus court que la vie du fonds.

### Gaps
- Seuls 2 titres européens ont été testés, tous deux à grande capitalisation. La couverture des petites et moyennes valeurs européennes (Euronext Growth, SBF 120 hors CAC) est inconnue et probablement plus faible : c'est une inférence non vérifiée.
- Un seul fonds et deux ETF ont été testés. La couverture de `topHoldings` et des frais pour d'autres émetteurs (iShares, Amundi, Xtrackers) est inconnue.

## 5. Accès (cookie + crumb), limites de débit, modes d'échec, historique de fiabilité et solutions de repli

### Takeaway
Le flux d'accès fonctionne le 2026-11-19 : `fc.yahoo.com` renvoie le cookie `A3`, puis `getcrumb` renvoie le crumb, et quoteSummary et v7 acceptent la combinaison. Yahoo filtre cependant sur le **User-Agent** : `getcrumb` renvoie 429 pour `Deno/…`, `node`, `curl/…` et `python-requests/…`, mais 200 pour tout UA commençant par `Mozilla/5.0`, y compris celui de l'app. Chart, timeseries et insights se passent du crumb. D'après les dépôts communautaires, ce flux a été cassé ou durci au moins 4 à 5 fois entre avril 2025 et octobre 2026 : erreurs 429, filtrage par TLS ou UA, 401 « Invalid Crumb », changements de format.

### Cited Findings
- `GET https://fc.yahoo.com` (`redirect: manual`) renvoie **404** avec un seul `set-cookie` nommé `A3`, sans redirection vers une page de consentement depuis la machine de test. Ce résultat est identique avec l'UA Chrome, celui de l'app et sans UA — API 2026-11-19 (U1).
- `getcrumb` :
  - avec le cookie : 200, crumb de 11 caractères ;
  - **sans cookie** : 401 `{"finance":{"result":null,"error":{"code":"Unauthorized","description":"Invalid Cookie"}}}`.
  
  — API 2026-11-19 (U2).
- **Filtrage par UA sur getcrumb**, avec un cookie valide à chaque fois :
  - 429 `Too Many Requests` pour `Deno/2.5.4`, `node` et l'UA par défaut de `fetch` dans Node ;
  - 429 `Edge: Too Many Requests` pour `curl/8.9.1` et `python-requests/2.32.3` ;
  - 200 pour `Mozilla/5.0`, `Mozilla/5.0 (compatible; selffinance/1.0)` et l'UA Chrome 131.
  
  — API 2026-11-19 (U1 + U2, `uaprobe.mjs`).
- quoteSummary v10 renvoie 401 `"Invalid Crumb"` dans trois cas : sans cookie ni crumb, avec le cookie sans crumb, avec le crumb sans cookie. Il renvoie 200 avec les deux, sur `query2` comme sur `query1`. Les chemins `v6/finance/quoteSummary` et `v11/finance/quoteSummary` renvoient 404 — API 2026-11-19 (U3).
- `v7/finance/quote` sans crumb renvoie 401 `"User is unable to access this feature - https://bit.ly/yahoo-finance-api-feedback"`, et 200 avec cookie et crumb — API 2026-11-19 (U6).
- Chart (U5), timeseries (U4) et insights (U7) répondent 200 sans cookie ni crumb, avec l'UA de l'app ou un UA Chrome — API 2026-11-19.
- Aucun 429 n'a été reçu sur environ 140 requêtes en série (environ 0,7 requête par seconde), en dehors du test d'UA. Les temps de réponse allaient de 8 à 360 ms — API 2026-11-19.
- Logique de yfinance (version actuelle, `data.py`) :
  - stratégie de cookie `basic` par défaut (fc.yahoo.com puis `query1…/v1/test/getcrumb`), avec repli sur `csrf`, le parcours de consentement GDPR : `guce.yahoo.com/consent` → `consent.yahoo.com/v2/collectConsent?sessionId=…` → `guce.yahoo.com/copyConsent?sessionId=…` ;
  - bascule d'une stratégie à l'autre en cas d'échec ;
  - `YFRateLimitError` si getcrumb renvoie 429 ou contient « Too Many Requests » ;
  - « Crumb fetch rate-limited (HTTP 429), continuing without crumb » pour les endpoints qui n'en ont pas besoin.
  
  — [yfinance data.py](https://raw.githubusercontent.com/ranaroussi/yfinance/main/yfinance/data.py).
- yahoo-finance2 suit les redirections de consentement (`guce.yahoo` → `collectConsent` → `copyConsent`), avec `MAX_CONSENT_REDIRECT_DEPTH = 5` — [yahoo-finance2 getCrumb.ts](https://raw.githubusercontent.com/gadicc/yahoo-finance2/devel/src/lib/getCrumb.ts).
- yahoo-finance2, issue #902 (avril 2025) : la récupération du crumb passait par le consentement de `guce.yahoo.com`, et a réussi après l'ajout d'un paramètre `guccounter`. Source : résumé de recherche, page non ouverte — [issue #902](https://github.com/gadicc/yahoo-finance2/issues/902).
- yfinance, issue #2422 (ouverte le 2025-04-30, fermée le 2025-05-09), « YFRateLimitError('Too Many Requests. Rate limited. Try after a while.') » en version 0.2.57 :
  - un utilisateur constate que l'erreur survient avec le module Python `requests`, mais pas avec curl ni un navigateur, et soupçonne une **empreinte TLS** ;
  - l'erreur est résolue par une session `curl_cffi` qui imite un navigateur.
  
  — [yfinance #2422](https://github.com/ranaroussi/yfinance/issues/2422).
- Le CHANGELOG de yfinance retrace une suite de correctifs :
  - 0.2.52 « raise YfRateLimitError if rate limited » ;
  - 0.2.54 « Hotfix user-agent » ;
  - 0.2.58 « Fix false rate-limit problem » ;
  - 0.2.59 « Fix the fix for rate-limit » ;
  - 0.2.60 « Fix cookie reuse, and handle DNS blocking fc.yahoo.com » ;
  - 0.2.62 « detect rate-limit during crumb fetch » et « replace requests.HTTPError with curl_cffi » ;
  - 1.4.0 « Make curl_cffi optional with fallback to requests » ;
  - 1.5.1 « Preserve user login cookies across cookie-strategy switches » ;
  - 1.6.0 « Fix: handle null result from Yahoo API in _fetch_info » ;
  - 1.8.0 (dernière version listée) : « Fix get_news() returning empty list: use Yahoo's news GraphQL API ».
  
  — [yfinance CHANGELOG](https://github.com/ranaroussi/yfinance/blob/main/CHANGELOG.rst).
- yahoo-finance2, issue #977 (ouverte le 2025-12-31), « Failed to get crumb, status 429, statusText: Too Many Requests » :
  - corrigée en v3.11.2 (le 2026-01-03, d'après le mainteneur) après avoir trouvé « an acceptable user-agent string » ;
  - un utilisateur soupçonne un blocage « base on keyword » ;
  - un autre constate que l'hôte fonctionnait mais pas son conteneur Docker (IPv6 contre IPv4) ;
  - le mainteneur précise le 2026-01-09 : « There is no need to set the user-agent on the latest release ».
  
  — [yahoo-finance2 #977](https://github.com/gadicc/yahoo-finance2/issues/977).
- Avril 2026 : une discussion yfinance ouverte le 2026-04-22 signale des HTTP 401 « Invalid Crumb ». Source : résumé de recherche, page non ouverte — [yfinance Discussions](https://github.com/ranaroussi/yfinance/discussions).
- Juillet 2026 : un fork d'OpenBB constate le 2026-07-22 des 401 « Invalid Crumb » sur `quote`, `profile` et `etf.holdings` via yfinance, alors que l'historique des cours (chart) fonctionnait encore. Le problème est attribué à un « live-server anti-scraping tightening on Yahoo's side » — [rashmijain02/OpenBB #275](https://github.com/rashmijain02/OpenBB/issues/275).
- 3 octobre 2026 : l'issue yahoo-finance2 #1027 (« Yahoo API response drift detected ») signale des réponses modifiées sur `chart, getCrumb, historical, insights, options, quote, quoteSummary, screener`, avec 12 fichiers de test en échec. Elle est fermée le 2026-10-10. Le mainteneur écrit « we finally got the throttling right so we can re-check everything against yahoo daily » — [yahoo-finance2 #1027](https://github.com/gadicc/yahoo-finance2/issues/1027).
- yfinance #2456, « YfData requesting fc.yahoo.com on every call » : il suffit d'appeler fc.yahoo.com une fois puis de réutiliser le crumb. Source : résumé de recherche — [yfinance #2456](https://github.com/ranaroussi/yfinance/issues/2456).
- Yahoo ne publie aucune limite de débit. Des guides de tiers indiquent que les requêtes massives ou parallèles déclenchent des 429 ou des réponses vides. La source est de qualité moyenne — [Scrapfly, guide 2026](https://scrapfly.io/blog/posts/guide-to-yahoo-finance-api) ; [MarketXLS](https://marketxls.com/blog/yahoo-finance-api-ultimate-guide).

### Inferences
- **Pour l'Edge Function Deno** : il faut toujours envoyer un UA commençant par `Mozilla/5.0`. L'UA par défaut de Deno (`Deno/x.y.z`) serait refusé en 429 sur `getcrumb`, comme `Deno/2.5.4` testé ici. L'UA actuel de l'app (`Mozilla/5.0 (compatible; selffinance/1.0)`) passe aujourd'hui, mais un filtrage par mot-clé pourrait un jour viser « compatible » ou un nom inconnu. Il faut prévoir un UA de navigateur de secours.
- **Mise en cache** : obtenir le cookie `A3` et le crumb une seule fois, les garder (en mémoire, ou en base avec une date), les réutiliser pour tous les symboles, et les renouveler une seule fois sur un 401 « Invalid Crumb » ou « Invalid Cookie ». Il ne faut pas appeler fc.yahoo.com à chaque requête.
- **Débit** : faire des requêtes en série, espacées d'au moins 0,5 à 1 s. Faire **un seul** appel quoteSummary par symbole avec tous les modules, et un seul appel v7 pour plusieurs symboles. Les volumes d'une app personnelle (quelques dizaines de titres par jour) sont très en dessous de ce qui a été fait ici sans 429.
- **Modes dégradés, du plus robuste au plus fragile** :
  1. chart (déjà utilisé par l'app, sans crumb) ;
  2. timeseries (fondamentaux annuels, trimestriels et TTM, plus valorisation, sans crumb) ;
  3. insights (sans crumb, US seulement) ;
  4. quoteSummary et v7 (crumb).
  
  Si le crumb casse, la note peut rester calculable : prix, momentum, qualité et Piotroski via la timeseries. Elle perd alors le consensus d'analystes, les révisions et l'actionnariat.
- **Fréquence des pannes** : 5 épisodes publics ont touché l'accès entre avril 2025 et octobre 2026 (avril-mai 2025, décembre 2025-janvier 2026, avril 2026, juillet 2026, octobre 2026), soit en gros **un incident tous les 3 à 5 mois**. Chacun a été corrigé en quelques jours ou semaines par les bibliothèques. C'est une inférence tirée des dépôts cités, pas une statistique.
- Les IP de centres de données (Supabase, Deno Deploy) sont souvent plus vite limitées que les IP résidentielles. Ce n'est pas vérifié, mais l'issue #977 montre que le résultat dépend du réseau (IPv4 contre IPv6).

### Gaps
- Le flux n'a pas été testé depuis l'infrastructure Supabase Edge Functions : IP de centre de données, région de l'UE, possible page de consentement GDPR. Il faudrait le tester avec une fonction déployée (action à faire valider par l'utilisateur).
- La durée de vie du crumb et du cookie `A3` n'a pas été mesurée (l'expiration du cookie n'a pas été relevée).
- Le seuil réel de 429 (requêtes par minute ou par jour, par IP) n'a été ni recherché activement ni trouvé dans une source fiable.
- Les détails des épisodes d'avril 2026 (discussion yfinance) et de l'issue yahoo-finance2 #764 (« Invalid Crumb / Yahoo disables API access to quotes data », passage historique à l'obligation du crumb) n'ont pas été ouverts. La date de #764 n'est pas vérifiée.

## 6. API alternatives ou complémentaires (gratuites ou peu chères) si Yahoo tombe, et sources pour l'Europe

### Takeaway
Aucune offre gratuite ne remplace Yahoo pour des fondamentaux et des estimations couvrant à la fois les États-Unis et l'Europe :
- **FMP gratuit** : 250 appels par jour, mais les états financiers sont limités à une liste fixe d'environ 87 symboles ;
- **EODHD** : fondamentaux à partir de 59,99 €/mois ;
- **Twelve Data** : fondamentaux à partir de 99 $/mois, estimations à partir de 329 $/mois ;
- **Alpha Vantage** : 25 requêtes par jour seulement ;
- **Finnhub gratuit** : 60 appels par minute, mais le contenu exact (estimations, Europe) n'est pas confirmé ;
- **Tiingo** : fondamentaux en option payante.

Les meilleures sources gratuites sont publiques : **SEC EDGAR** (XBRL, sans clé, 10 requêtes par seconde, sociétés déposant auprès de la SEC) et, pour l'Europe, **filings.xbrl.org** (API gratuite, rapports XBRL). Il n'y a pas d'estimations d'analystes dans ces deux sources.

### Cited Findings
- **Financial Modeling Prep** :
  - offre gratuite « Basic » : 250 appels par jour, réinitialisés toutes les 24 h ; un dépassement renvoie 429 sans frais ni suspension ; bande passante de 500 Mo sur 30 jours glissants ;
  - sur l'offre gratuite, les endpoints d'états financiers et de ratios sont limités à 5 résultats et à une **liste fixe de symboles** (AAPL, TSLA, AMZN et 84 autres) ;
  - les listes de symboles couvrent les bourses US sur l'offre Starter, et les États-Unis, le Royaume-Uni et le Canada sur l'offre Premium.
  
  Source : résumé par le moteur de recherche des pages officielles. La page tarifaire répond 403 aux requêtes automatiques — [FMP pricing](https://site.financialmodelingprep.com/developer/docs/pricing) ; [FMP pricing plans](https://site.financialmodelingprep.com/pricing-plans) ; [FMP, guide du plan gratuit](https://site.financialmodelingprep.com/developer/docs/blog/how-to-sign-up-and-use-a-free-stock-market-data-api).
- Un comparateur tiers indique 25 requêtes par jour pour l'offre gratuite de FMP, ce qui contredit le chiffre officiel de 250 — [multiples.vc](https://multiples.vc/compare/fmp-api-alternatives).
- **Finnhub** :
  - offre gratuite à 60 appels par minute ; offres payantes à 900 par minute (cours) et 300 par minute (fondamentaux), d'après la page tarifaire officielle vue par le moteur de recherche ;
  - le tableau tarifaire n'a pas permis de savoir quelle offre inclut les estimations (BPA, chiffre d'affaires, EBITDA) ;
  - un concurrent (ROIC.AI) affirme que les états financiers mondiaux et les estimations relèvent de l'offre « All-In-One » à 3 500 $/mois (facturée à l'année). Cette affirmation est à prendre avec prudence.
  
  — [Finnhub pricing](https://finnhub.io/pricing) ; [ROIC.AI vs Finnhub](https://www.roic.ai/blog/finnhub-alternative-roic-ai-vs-finnhub-api).
- **Alpha Vantage** : « 25 API requests per day » en gratuit. La première offre payante coûte 49,99 $/mois pour 75 requêtes par minute — [Alpha Vantage premium](https://www.alphavantage.co/premium/).
- Les fonctions fondamentales listées dans la documentation d'Alpha Vantage sont : Company Overview, ETF Profile & Holdings, Dividends, Splits, Income Statement, Balance Sheet, Cash Flow, Shares Outstanding, Earnings History, **Earnings Estimates**, Earnings Calendar. Aucune n'est marquée « Premium » dans la table des matières — [Alpha Vantage documentation](https://www.alphavantage.co/documentation/).
- **EODHD** :
  - offre gratuite à 0 € : 20 appels par jour, 20 par minute, 1 an d'historique de cours de clôture, **sans fondamentaux** ;
  - « Equity analyst » à 59,99 €/mois (49,99 €/mois en annuel) : fondamentaux, initiés, historique de capitalisation, calendrier ;
  - « ALL-IN-ONE » à 99,99 €/mois ;
  - les offres payantes ont 100 000 appels par jour et 1 000 par minute ;
  - fondamentaux depuis 1985 pour les grandes sociétés US et depuis 2000 hors US ; une requête de fondamentaux consomme plus de crédits.
  
  — [EODHD pricing](https://eodhd.com/pricing).
- **Twelve Data** :
  - offre gratuite « Basic » : 8 crédits par minute, 800 par jour, **sans fondamentaux** ;
  - « Pro » à partir de 99 $/mois (82 $ en annuel) : statistics, compte de résultat, bilan, flux ;
  - « Ultra » à partir de 329 $/mois : estimations et notes d'analystes ;
  - les données temps réel européennes sont listées dans Pro.
  
  — [Twelve Data pricing](https://twelvedata.com/pricing).
- **Tiingo** :
  - offre gratuite « Starter » : 50 requêtes par heure, 1 000 par jour, 500 symboles uniques par mois, 1 Go par mois ;
  - « Fundamental data via the API is now available as an add-on » ;
  - « Power » à 30 $/mois.
  
  — [Tiingo pricing](https://www.tiingo.com/about/pricing).
- **SEC EDGAR** :
  - endpoints `https://data.sec.gov/api/xbrl/companyfacts/CIK##########.json` (tous les concepts d'une société en un appel), `companyconcept/…` et `frames/…`, sans authentification ni clé ;
  - taxonomies non spécifiques : us-gaap, **ifrs-full**, dei, srt ;
  - mise à jour en temps réel (délai typique de moins d'une minute pour le XBRL) ;
  - fichier `companyfacts.zip` régénéré chaque nuit vers 3 h ET.
  
  — [SEC EDGAR APIs](https://www.sec.gov/search-filings/edgar-application-programming-interfaces).
- Accès automatisé à EDGAR : « Current max request rate: 10 requests/second ». L'User-Agent doit déclarer une société et un e-mail de contact (« Sample Company Name AdminContact@<sample company domain>.com ») — [SEC Accessing EDGAR Data](https://www.sec.gov/os/accessing-edgar-data).
- **filings.xbrl.org** :
  - API JSON:API « provided free of charge », sans clé mentionnée ;
  - endpoints `/api/filings`, `/api/entities`, `/api/validation_messages` ;
  - filtres `filter[country]=…` et `period_end` ; taille de page de 30 par défaut, 1 000 au maximum ;
  - index statiques `filings-{YEAR}.json` ;
  - l'éditeur peut appliquer des limites de débit ou retirer l'API à tout moment, et demande un UA avec un contact.
  
  — [filings.xbrl.org API](https://filings.xbrl.org/docs/api).

### Inferences
- Pour une app personnelle orientée Europe, la combinaison la plus réaliste reste :
  - Yahoo comme source principale (chart + timeseries sans crumb, quoteSummary avec crumb) ;
  - en complément gratuit, SEC EDGAR `companyfacts` pour l'historique long (plus de 4 ans) des sociétés US. Il couvre probablement aussi les émetteurs étrangers qui déposent un 20-F en `ifrs-full`, comme ASML, mais ce n'est pas vérifié ici ;
  - filings.xbrl.org pour les rapports annuels XBRL européens, avec une analyse XBRL nécessaire et sans estimations.
- Si un service payant devient nécessaire, EODHD « Equity analyst » (environ 50 à 60 €/mois) est le moins cher des fournisseurs testés qui annonce des fondamentaux internationaux. FMP gratuit est inutilisable pour un portefeuille réel à cause de sa liste fixe de symboles.
- Aucune source gratuite vérifiée ne fournit les **estimations et révisions d'analystes** pour l'Europe. En cas de panne de Yahoo, ce pilier de la note devrait être neutralisé.

### Gaps
- Les pages tarifaires officielles de FMP et de Finnhub n'ont pas pu être lues directement (403, ou contenu rendu en JavaScript). Leurs limites exactes, et l'accès gratuit aux estimations et à l'Europe, restent à vérifier à la main.
- Le statut gratuit ou payant de chaque fonction fondamentale d'Alpha Vantage n'est pas confirmé (page de plus de 800 000 caractères, lue partiellement), pas plus que sa couverture européenne.
- La couverture de filings.xbrl.org (est-ce bien le registre ESEF des émetteurs cotés de l'UE ? à partir de quelle année ? quels pays ?) n'est pas décrite sur la page lue. Elle est à vérifier, par exemple avec `filter[country]=FR`.
- Les autres sources gratuites européennes n'ont pas été trouvées ni évaluées, par exemple le futur point d'accès unique européen (ESAP) ou les sites des bourses.
