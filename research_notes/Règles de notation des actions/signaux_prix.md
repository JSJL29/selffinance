# Signaux fondés sur les cours (momentum, tendance, risque) pour noter actions et ETF

Légende des sources : **[V]** = vérifié pendant cette recherche (abstracts ou résumés consultés le 2026-11-19 par recherche web). **[M]** = tiré de l'abstract ou du texte de l'article tel que le chercheur le connaît. Le lien vers la source primaire est fourni, mais la page n'a pas été rechargée dans cette session : vérifier avant de citer un chiffre précis. **[M, à vérifier]** = chiffre dont le chercheur est moins sûr. **(ancien, affaibli)** = résultat d'origine dont l'ampleur a diminué depuis.

Notation commune à toutes les sections : `P_t` = clôture ajustée (splits + dividendes) du jour `t` ; `r_t = ln(P_t / P_{t-1})` ; 21 séances ≈ 1 mois, 63 ≈ 3 mois, 126 ≈ 6 mois, 252 ≈ 12 mois ; `B` = indice de référence (S&P 500 pour une action US, MSCI World/ACWI pour un ETF UCITS actions, l'indice sous-jacent pour un ETF indiciel).

## 1. Momentum en coupe transversale (12-1 mois, Jegadeesh & Titman 1993) : force aujourd'hui, grandes capitalisations, Europe, notation d'un titre seul, krachs

### Takeaway
Le momentum 12-1 est l'anomalie de prix la mieux répliquée : il tient hors échantillon, après publication, à l'international (Europe comprise) et chez les grandes capitalisations. Son ampleur a toutefois nettement baissé depuis la publication, et il connaît des krachs rares mais violents quand le marché rebondit après une baisse. Pour un titre seul, sans univers de comparaison, la version la plus défendable est un momentum 12-1 **relatif à un indice**, idéalement ajusté du risque (façon MSCI) ou résiduel (après retrait du bêta), complété d'un garde-fou « état de panique » calculé sur l'indice.

### Cited Findings
**Formule et effet d'origine**
- [M] (ancien, affaibli) Acheter les gagnants des 3 à 12 derniers mois et vendre les perdants rapporte des rendements positifs significatifs sur 3 à 12 mois de détention, mais une partie de l'excès de la première année se dissipe dans les deux années suivantes. La stratégie 6 mois / 6 mois dégage environ 12,01 %/an d'excès composé sur 1965-1989. — [Jegadeesh & Titman 1993, JF](https://doi.org/10.1111/j.1540-6261.1993.tb04702.x)
- [V] La construction standard reprise par les réplications est le rendement des 12 derniers mois **sans le dernier mois** (« R11-1 »), détenu 1 mois. Alpha Architect juge cette version classique robuste dans la réplication de Hou, Xue & Zhang. — [Alpha Architect, Replicating anomalies](https://alphaarchitect.com/replicating-anomalies/)
- [M] Le momentum est surtout porté par les rendements des mois t−12 à t−7, et non par les mois les plus récents. — [Novy-Marx 2012, JFE](https://doi.org/10.1016/j.jfineco.2011.05.003)
- [V] Formule MSCI par titre (indices Momentum) : performance de prix sur 6 mois et sur 12 mois **hors dernier mois**, moins le taux sans risque local (aux États-Unis, le T-bill 3 mois), divisée par σ = écart-type annualisé des rendements **hebdomadaires sur 3 ans**. Les deux valeurs ajustées du risque sont converties en z-scores puis combinées à parts égales. Le but affiché est d'atténuer les krachs du momentum et de réduire la rotation. Horizon de persistance visé : 6 à 12 mois. — [MSCI Momentum Indexes Methodology (2014)](https://www.msci.com/eqb/methodology/meth_docs/MSCI_Momentum_Indexes_Methodology_Sep2014.pdf) ; [version 2025](https://www.msci.com/indexes/documents/methodology/2_MSCI_Momentum_Indexes_Methodology_20250725.pdf)

**Force aujourd'hui, hors échantillon et après publication**
- [M] Les profits du momentum ont continué dans les années 1990, période hors échantillon : les résultats de 1993 ne venaient donc pas d'un biais de data-snooping. — [Jegadeesh & Titman 2001, JF](https://doi.org/10.1111/0022-1082.00342)
- [M] Sur 97 prédicteurs, les rendements sont 26 % plus faibles hors échantillon et 58 % plus faibles après publication. La baisse est plus forte pour les prédicteurs aux plus forts rendements dans l'échantillon. — [McLean & Pontiff 2016, JF](https://doi.org/10.1111/jofi.12365)
- [M] Avec des seuils NYSE et une pondération par capitalisation, 65 % des 452 anomalies échouent au seuil |t| ≥ 1,96, et 82 % au seuil 2,78. Même les anomalies répliquées ont « des ampleurs bien plus faibles qu'annoncé ». — [Hou, Xue & Zhang 2020, RFS](https://doi.org/10.1093/rfs/hhy131)
- [V] La version de travail de HXZ cite le momentum de Jegadeesh-Titman parmi les exemples dont l'ampleur répliquée est bien plus faible qu'à l'origine. Un résumé indique que R11-1 (détention 1 mois) est à égalité pour le plus fort rendement moyen de l'échantillon complet, 1,19 %/mois, sans préciser si c'est en pondération par capitalisation. **Source contradictoire** : un résumé de recherche affirme que « 286 anomalies (64 %) restent significatives ». C'est l'inverse : dans la version de travail, ces 286 anomalies (64 %) sont **non significatives**, ce qui concorde avec les 65 % d'échecs de la version publiée. — [NBER w23394](https://www.nber.org/papers/w23394.pdf) ; [CXO Advisory](https://www.cxoadvisory.com/big-ideas/most-stock-anomalies-fake-news/)
- [M] La majorité des facteurs (1) se répliquent, (2) se regroupent en 13 thèmes, dont le momentum, (3) fonctionnent hors échantillon sur 93 pays. — [Jensen, Kelly & Pedersen, « Is There a Replication Crisis in Finance? », NBER w28432](https://www.nber.org/papers/w28432)
- [V] En 2025, le facteur Momentum de Venn (Two Sigma) a gagné +9,62 % au premier semestre et a monté pendant le choc tarifaire d'avril. — [Venn, juin 2025](https://www.venn.twosigma.com/insights/which-factors-had-historically-strong-or-poor-starts-to-the-year-june-2025-factor-performance-report)
- [V] L'ETF iShares MSCI USA Momentum (MTUM) était à +15,5 % depuis le début de 2025, plus du double du S&P 500 (article non daté précisément). — [Capital Spectator](https://capitalspectator.substack.com/p/momentum-is-still-2025s-top-performer)
- [V] Selon C. Asness (AQR), qualité, faible risque et momentum ont bien performé en 2025, la value classique moins. — [Hedgeweek](https://www.hedgeweek.com/aqr-founder-says-rational-investing-is-back-as-quant-funds-surge/)

**Grandes capitalisations**
- [V] Les profits du momentum n'ont **pas de relation fiable avec la taille**, contrairement à la value, qui est faible chez les plus grandes valeurs. La jambe longue représente environ la moitié des profits du momentum. Ces résultats tiennent sur 86 ans de données US et environ 40 ans sur 4 marchés internationaux, et ne dépendent ni de l'évolution des coûts de transaction ni de la détention institutionnelle. — [Israel & Moskowitz 2013, JFE (AQR)](https://www.aqr.com/Insights/Research/Journal-Article/The-Role-of-Shorting-Firm-Size-and-Time-on-Market-Anomalies) ; [IDEAS](https://ideas.repec.org/a/eee/jfinec/v108y2013i2p275-301.html)
- [M] **Nuance contradictoire** : il y a du momentum partout sauf au Japon, mais l'écart de rendement du momentum **diminue des petites vers les grandes capitalisations**. — [Fama & French 2012, JFE](https://doi.org/10.1016/j.jfineco.2012.05.011)
- [V] Chez les grandes valeurs très échangées, le dernier mois est lui-même un signal de **continuation**, pas de retournement (voir §4). — [Medhat & Schmeling 2022, RFS](https://econpapers.repec.org/RePEc:oup:rfinst:v:35:y:2022:i:3:p:1480-1526.)

**Europe**
- [M] Sur 12 pays européens (1980-1995), un portefeuille diversifié de gagnants bat les perdants de plus de 1 %/mois après ajustement du risque. L'effet est présent dans les 12 pays et dure environ un an. Il est négativement lié à la taille mais ne se limite pas aux petites valeurs, et il est corrélé au momentum US. — [Rouwenhorst 1998, JF](https://doi.org/10.1111/0022-1082.95722)
- [M] On trouve des primes value et momentum dans les actions US, britanniques, d'Europe continentale et japonaises, ainsi que sur les indices pays, les obligations, les devises et les matières premières. — [Asness, Moskowitz & Pedersen 2013, « Value and Momentum Everywhere », JF](https://doi.org/10.1111/jofi.12021)

**Krachs et garde-fous**
- [V] Les krachs du momentum sont en partie prévisibles. Ils surviennent en « état de panique » : après une baisse du marché, quand la volatilité de marché est élevée, au moment où le marché rebondit. Ce sont les **perdants passés** qui créent l'asymétrie, avec un profil de gain d'option d'achat vendue. Une stratégie dynamique, pondérée par des prévisions de moyenne et de variance, **double environ le ratio de Sharpe** du momentum statique (1927-2013, résultat robuste sur 8 marchés ou classes d'actifs). Selon un résumé, l'indicateur de marché baissier vaut 1 si le rendement du marché sur les **24 mois** précédents est négatif. — [Daniel & Moskowitz 2016, JFE (NBER w20439)](https://www.nber.org/papers/w20439) ; [Alpha Architect](https://alphaarchitect.com/avoiding-momentum-crashes/)
- [M, à vérifier] En juillet-août 1932, le décile perdant a gagné +232 % contre +32 % pour le décile gagnant. De mars à mai 2009, les perdants ont gagné environ +163 % contre environ +8 % pour les gagnants. — [Daniel & Moskowitz, document de travail](https://www.nber.org/system/files/working_papers/w20439/w20439.pdf)
- [M] Mettre le momentum à l'échelle de sa variance réalisée sur les 6 mois précédents (126 séances de rendements quotidiens), avec une cible d'environ 12 % de volatilité annuelle, fait passer le Sharpe de 0,53 à 0,97 et élimine l'essentiel du risque de krach. — [Barroso & Santa-Clara 2015, JFE](https://doi.org/10.1016/j.jfineco.2014.11.010)
- [M] Classer les titres sur leurs rendements **résiduels** (après les facteurs Fama-French) donne des profits ajustés du risque environ **deux fois** plus élevés que le momentum sur rendement total. Ils sont aussi plus réguliers dans le temps et moins concentrés dans les extrêmes. — [Blitz, Huij & Martens 2011, J. Empirical Finance](https://doi.org/10.1016/j.jempfin.2011.01.003)

**Noter un titre seul : momentum absolu ou relatif**
- [V] Le momentum en série temporelle appliqué aux **actions individuelles** US (1927-2017) reste profitable après contrôle des facteurs de risque standard. Il ne dépend ni de la sous-période, ni de la taille, ni des durées de formation et de détention, ni de la zone géographique. Sa force varie avec l'état du marché et le sentiment. Les variantes « revised TSMOM » et « dual momentum » (série temporelle + coupe transversale) rapportent encore plus. — [Lim, Wang & Yao 2018, JBF (EconPapers)](https://econpapers.repec.org/RePEc:eee:jbfina:v:97:y:2018:i:c:p:283-296) ; [Lancaster eprint](https://eprints.lancs.ac.uk/id/eprint/128366)
- [V] La formule MSCI (rendement hors dernier mois, moins le taux sans risque, divisé par la volatilité) se calcule titre par titre **avant** l'étape des z-scores. Elle donne donc un score de momentum ajusté du risque sans avoir besoin d'un univers de comparaison. — [MSCI 2014](https://www.msci.com/eqb/methodology/meth_docs/MSCI_Momentum_Indexes_Methodology_Sep2014.pdf)

### Inferences
- **Formules calculables avec des clôtures quotidiennes** (titre `i`, indice `B`) :
  ```
  MOM_i   = P_i[t-21] / P_i[t-252] - 1                       # 12-1 mois
  RMOM_i  = (1 + MOM_i) / (1 + MOM_B) - 1                     # relatif à l'indice
  RAMOM_i = (MOM_i - rf_11m) / sigma_ann_i                    # façon MSCI ; sigma = écart-type des r quotidiens sur 252 j × √252 (ou hebdo 3 ans)
  beta_i  = cov(r_i, r_B) / var(r_B)    sur 252 à 756 séances
  e_t     = r_i,t - beta_i · r_B,t                            # résidu à 1 facteur
  RESMOM_IR = Σ_{t-251..t-21} e_t / (sd(e) · √231)           # « t-stat » du résidu sur 11 mois
  ```
- **Points proposés** (calibrage à tester par backtest ; la littérature raisonne en déciles ou terciles d'un univers, pas en seuils absolus) : RESMOM_IR ≥ +1,0 → **+2** ; de +0,3 à +1,0 → **+1** ; de −0,3 à +0,3 → **0** ; de −1,0 à −0,3 → **−1** ; ≤ −1,0 → **−2**. Repli plus simple sur RMOM : ≥ +20 % → +2 ; de +5 à +20 % → +1 ; de −5 à +5 % → 0 ; de −20 à −5 % → −1 ; ≤ −20 % → −2. Ordre de grandeur : une méga-cap a une volatilité résiduelle de 20 à 30 %/an, donc RESMOM_IR = 1 correspond à environ +19 à +29 % de surperformance résiduelle sur 11 mois (σ_e × √(11/12)).
- **Garde-fou anti-krach** (d'après Daniel & Moskowitz et Barroso & Santa-Clara, transposé à un titre seul) : si le rendement de `B` sur 24 mois est < 0 **et** que la volatilité réalisée de `B` sur 63 jours dépasse sa médiane sur 2 ans (ou 25 % annualisés), alors (a) les points négatifs du momentum sont plafonnés à −1 et le momentum seul ne peut pas déclencher « Vendre », car le krach vient justement du rebond des perdants ; (b) les points positifs sont divisés par 2.
- **Choix de l'indice** : NVIDIA, Apple, Microsoft… pèsent lourd dans le S&P 500 et le Nasdaq-100, si bien qu'un momentum relatif à ces indices est en partie autoréférent. Il vaut mieux comparer à l'alternative réelle de l'investisseur, par exemple son ETF MSCI World, ou à un S&P 500 équipondéré. Calculer le titre et l'indice dans la même devise : USD pour une action US.
- **Taille du gain attendu** : si la jambe longue fait environ la moitié d'un écart gagnants-perdants de l'ordre de 0,5 à 1 %/mois brut (ordre de grandeur historique, plus faible depuis la publication), la surperformance espérée d'un titre bien classé tient en quelques %/an. C'est face à une volatilité idiosyncratique de 20 à 35 %/an, soit un ratio d'information de l'ordre de 0,1 à 0,2 par titre. La note doit donc rester modeste : « Garder » par défaut, et peu de changements, car chaque vente en CTO déclenche la flat tax.
- Un portefeuille concentré en méga-caps tech aura des signaux de momentum très corrélés : les notes bougeront en bloc. Il faut le signaler au niveau du portefeuille plutôt que titre par titre.

### Gaps
- Aucun chiffre vérifié pour le facteur momentum sur l'année 2024 complète, ni pour les décrochages de 2020 (annonce du vaccin) ou de début 2025.
- Pas de mesure vérifiée de l'ampleur du momentum limitée aux méga-caps (S&P 100) : on n'a que la contradiction entre Israel & Moskowitz (pas de lien fiable avec la taille) et Fama & French 2012 (l'effet diminue avec la taille).
- Ni le taux de réplication exact de JKP ni le t-stat de R11-1 en pondération par capitalisation chez HXZ n'ont été vérifiés.
- Pas de chiffre vérifié sur le momentum européen après 2010.

## 2. Momentum en série temporelle (Moskowitz, Ooi & Pedersen 2012) et règle de la moyenne mobile 200 jours (Faber 2007 ; Brock, Lakonishok & LeBaron 1992 ; critiques)

### Takeaway
Les règles de tendance ont leurs meilleures preuves au niveau des **indices et classes d'actifs** (58 contrats à terme, plus d'un siècle de trend-following, moyennes mobiles sur le Dow Jones depuis 1897, prévision de la prime de risque du S&P 500). Elles y servent surtout à **réduire les drawdowns**. Leur avantage statistique est fragile une fois corrigés le data-mining et les coûts, et il s'est érodé avec le temps. Sur les actions individuelles, on a des preuves pour le momentum en série temporelle (Lim, Wang & Yao) et pour l'écart entre moyennes mobiles en coupe transversale (MAD 21/200, alpha d'environ 9 %/an pondéré par la capitalisation). La tendance 200 jours peut donc servir de signal à poids modeste et de filtre de risque, pas de source principale d'alpha.

### Cited Findings
- [M] Momentum en série temporelle significatif dans **chacun** des 58 contrats à terme liquides étudiés (indices actions, devises, matières premières, obligations). Les rendements persistent de 1 à 12 mois puis se retournent en partie à plus long terme. Un portefeuille diversifié dégage de forts rendements anormaux, peu exposés aux facteurs standard, et fait mieux dans les marchés extrêmes. La taille de position est fixée par la volatilité : signe du rendement 12 mois × 40 % / σ ex-ante, avec σ estimée par une moyenne exponentielle des carrés des rendements quotidiens (centre de masse 60 jours). — [Moskowitz, Ooi & Pedersen 2012, JFE](https://doi.org/10.1016/j.jfineco.2011.11.003)
- [M] Le trend-following, construit en pondérant à parts égales des signaux à 1, 3 et 12 mois, a été positif à chaque décennie depuis plus d'un siècle, avec une faible corrélation aux classes d'actifs traditionnelles. — [Hurst, Ooi & Pedersen 2017, AQR](https://www.aqr.com/Insights/Research/Journal-Article/A-Century-of-Evidence-on-Trend-Following-Investing)
- [M] **Critique** : actif par actif, les preuves du momentum en série temporelle sont faibles. La régression groupée surestime la significativité, et une stratégie qui n'exploite aucune prévisibilité obtient des profits comparables. — [Huang, Li, Wang & Zhou 2020, JFE, « Time series momentum: Is it there? »](https://econpapers.repec.org/RePEc:eee:jfinec:v:135:y:2020:i:3:p:774-794)
- [M] (ancien, affaibli) Les règles de moyenne mobile et de sortie de range sur le Dow Jones (1897-1986), testées par bootstrap, donnent après un signal d'achat des rendements plus élevés et moins volatils qu'après un signal de vente, et les signaux de vente sont suivis de rendements négatifs. Les règles testées incluent le cours contre sa moyenne 200 jours, avec et sans bande de 1 %. — [Brock, Lakonishok & LeBaron 1992, JF](https://doi.org/10.1111/j.1540-6261.1992.tb04681.x)
- [M] Le « Reality Check » de White appliqué à environ 7 800 règles montre que la meilleure bat l'achat-conservation sur 1897-1986 même après correction du data-snooping, mais **pas** sur la période hors échantillon 1987-1996. — [Sullivan, Timmermann & White 1999, JF](https://doi.org/10.1111/0022-1082.00163)
- [V] Sur le Dow Jones, avec un contrôle du taux de fausses découvertes : un investisseur n'aurait jamais pu choisir à l'avance les meilleures règles futures, et même dans l'échantillon, de **faibles coûts de transaction** annulent la performance. Les auteurs remettent en cause la valeur économique de l'analyse technique rapportée pour les périodes anciennes. — [Bajgrowicz & Scaillet 2012, JFE](https://econpapers.repec.org/RePEc:eee:jfinec:v:106:y:2012:i:3:p:473-491) ; [PDF](https://bashtage.github.io/kevinsheppard.com/files/teaching/mfe/advanced-econometrics/Bajgrowicz_Scaillet.pdf)
- [M] La règle de Faber : investi si la clôture mensuelle est au-dessus de la moyenne mobile 10 mois, sinon liquidités. Testée depuis 1900 sur les actions US et depuis 1973 sur EAFE, GSCI, NAREIT et obligations à 10 ans, elle améliore le rendement ajusté du risque. En allocation tactique, elle donne « des rendements d'actions avec la volatilité et le drawdown d'obligations ». — [Faber 2007, SSRN 962461](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=962461)
- [V] **Critiques de Zakamulin** : sur 1860-2014, les règles de timing ont un Sharpe 7 à 14 % supérieur au marché sur la seconde sous-période, mais aucune n'est statistiquement supérieure. La performance se dégrade avec le temps (selon un résumé, pas de surperformance statistique après 1932). Les règles sont moins risquées surtout parce qu'elles restent en liquidités environ un tiers du temps. Son article « Fooled by Data-Mining » juge les résultats de type Faber entachés d'un biais de data-mining important, qui ignore les frictions. Testés hors échantillon avec des coûts réalistes, ils sont « fortement surestimés ». — [Zakamulin, SSRN 2677212](https://papers.ssrn.com/abstract=2677212) ; [CXO, très long terme](https://www.cxoadvisory.com/technical-trading/market-timing-with-moving-averages-over-the-very-long-run) ; [CXO, comparaison des moyennes mobiles](https://www.cxoadvisory.com/technical-trading/long-run-moving-average-horse-race-for-timing-the-u-s-stock-market)
- [M] Les indicateurs techniques (moyennes mobiles, momentum, volume) prévoient la prime de risque du S&P 500 de façon significative, dans et hors échantillon, aussi bien ou mieux que les variables macroéconomiques. — [Neely, Rapach, Tu & Zhou 2014, Management Science](https://doi.org/10.1287/mnsc.2013.1838)
- [M] Des règles techniques optimisées par algorithme génétique sur le S&P 500 ne battent pas l'achat-conservation de façon régulière hors échantillon après coûts. En revanche, elles repèrent les périodes de rendements positifs et de **faible volatilité**. — [Allen & Karjalainen 1999, JFE](https://doi.org/10.1016/S0304-405X(98)00052-X)
- [V] Sur 1928-2015, passer à **2× le S&P 500** quand l'indice est au-dessus de sa moyenne 200 jours, et aux T-bills en dessous, donne un Sharpe brut de 0,51 contre 0,30 pour l'achat-conservation, avec un coût de levier supposé de 1 %/an. La règle fait environ 5 allers-retours par an. Au-dessus de la moyenne, la volatilité baisse ; en dessous, elle monte. — [Gayed & Bilello 2016 (CXO)](https://www.cxoadvisory.com/volatility-effects/leveraging-the-u-s-stock-market-based-on-sma-rules/) ; [Bilello](https://www.hvst.com/posts/leverage-for-the-long-run-XWaT5kmZ)
- [V] **Actions individuelles, coupe transversale** : MAD = moyenne mobile 21 jours / moyenne mobile 200 jours. Le titre est classé long si MAD dépasse 1 d'au moins un écart-type de l'univers, court de façon symétrique. Sur les actions US (1977-2018), l'alpha annualisé pondéré par la capitalisation est d'environ 9 %. Il va au-delà du momentum, du plus haut 52 semaines et de la rentabilité, survit à des coûts réalistes pour un institutionnel et vient surtout de la jambe longue. Explication avancée : l'ancrage sur la moyenne longue. — [Avramov, Kaplanski & Subrahmanyam 2021, Review of Financial Economics](https://ideas.repec.org/a/wly/revfec/v39y2021i2p127-145.html) ; [Alpha Architect](https://alphaarchitect.com/moving-average-distance/) ; [CXO](https://cxoadvisory.com/technical-trading/distance-between-fast-and-slow-price-smas-and-stock-returns)
- [V] Le momentum en série temporelle fonctionne aussi sur les **actions individuelles** US (1927-2017, voir §1). — [Lim, Wang & Yao 2018](https://econpapers.repec.org/RePEc:eee:jbfina:v:97:y:2018:i:c:p:283-296)

### Inferences
- **Formules** :
  ```
  SMA_n(t)  = moyenne(P[t-n+1 .. t])
  TREND200  = P_t / SMA_200(t) - 1
  TSMOM12   = P_t / P[t-252] - 1 - rf_12m          # ou version 12-1
  MAD       = SMA_21(t) / SMA_200(t)
  ```
- **Points proposés** : TREND200 > +2 % → **+1** ; TREND200 < −2 % → **−1** ; entre les deux → **0**, ou état précédent conservé (hystérésis inspirée de la bande de 1 % de Brock, Lakonishok & LeBaron, élargie pour limiter les allers-retours). MAD ≥ 1,05 → +1 ; MAD ≤ 0,95 → −1 (calibrage ; l'article utilise ±1 écart-type de l'univers). Évaluer en clôture **hebdomadaire ou mensuelle** plutôt que chaque jour : Faber travaille au mois, et la règle quotidienne de Gayed & Bilello fait environ 5 allers-retours par an.
- **Ne pas compter deux fois** : TREND200, MAD, TSMOM12 et MOM 12-1 sont très corrélés. Pour une action, plafonner la famille « tendance » à ±1 en plus de la famille « momentum » (§1). Pour un ETF indiciel large, où la notion de classement relatif n'existe pas, la tendance devient le signal principal (±2).
- **Rôle** : d'après Zakamulin, Allen & Karjalainen et Gayed & Bilello, la valeur d'une règle de tendance vient surtout de ce qu'elle évite des marchés baissiers prolongés et à forte volatilité, pas d'un gain régulier. Pour une ligne de fond (ETF monde), cours sous la moyenne 200 jours et TSMOM12 < 0 doivent mener au plus à « Alléger », jamais à « Vendre » de façon automatique : coûts, fiscalité et allers-retours.

### Gaps
- Les chiffres exacts de Faber (rendement annuel, drawdown maximal de la règle 10 mois) n'ont pas été vérifiés.
- Pas d'ampleur chiffrée vérifiée (rendements mensuels, t-stats) pour Lim, Wang & Yao 2018.
- Pas de preuve vérifiée pour la règle 200 jours sur des actions européennes individuelles. Un suivi international de MAD existe (Abudy, Kaplanski & Mugerman 2024, cité sur IDEAS) mais n'a pas été consulté.
- Deux références non vérifiées méritent un contrôle : Goyal & Jegadeesh (2018, RFS) attribueraient l'avantage du momentum en série temporelle à une exposition nette longue variable dans le temps, et Kim, Tse & Wald (2016) à la mise à l'échelle par la volatilité.

## 3. Proximité du plus haut sur 52 semaines (George & Hwang 2004)

### Takeaway
PTH = cours / plus haut 52 semaines est un prédicteur fort aux États-Unis, sans retournement à long terme ; George & Hwang 2004 montrent qu'il domine les rendements passés du momentum classique. À l'international, il est profitable dans 18 marchés sur 20, mais significatif dans 10 seulement, et le plus souvent plus du tout après coûts. Il se calcule sur un titre seul, mais ses seuils viennent de terciles d'un univers. À intégrer **dans la famille momentum**, pas comme signal indépendant à poids plein.

### Cited Findings
- [V] La proximité du plus haut 52 semaines domine et améliore le pouvoir prédictif des rendements passés, individuels comme sectoriels. Elle prédit, que le titre ait eu ou non des rendements passés extrêmes, et ses prévisions **ne se retournent pas** à long terme. De juillet 1963 à décembre 2001, les stratégies de Jegadeesh-Titman, de momentum sectoriel (Moskowitz-Grinblatt) et du plus haut 52 semaines rapportent toutes environ 0,45 %/mois (chiffre tiré d'une copie secondaire). — [George & Hwang 2004, JF (PDF auteur)](https://www.bauer.uh.edu/tgeorge/papers/gh5-paper.pdf) ; [DOI](https://doi.org/10.1111/j.1540-6261.2004.00695.x) ; [Quantpedia](https://quantpedia.com/strategies/52-weeks-high-effect-in-stocks)
- [M, à vérifier] Construction : PTH = P(t−1) / plus haut des 12 mois précédents. Achat des 30 % les plus proches du plus haut, vente des 30 % les plus éloignés, détention 6 mois. — [George & Hwang 2004](https://www.bauer.uh.edu/tgeorge/papers/gh5-paper.pdf)
- [V] Sur 20 marchés, la stratégie est profitable dans 18 et significative dans 10. Elle existe indépendamment du momentum de Jegadeesh-Titman, et l'indice d'individualisme (proxy de la surconfiance) n'explique rien. Une fois les coûts de transaction déduits, les profits ne sont plus significatifs **dans la plupart des marchés**. — [Liu, Liu & Ma 2011, JIMF](https://econpapers.repec.org/RePEc:eee:jimfin:v:30:y:2011:i:1:p:180-204)
- [V] Le signal MAD 21/200 garde son pouvoir prédictif après contrôle du plus haut 52 semaines et du momentum. — [Avramov, Kaplanski & Subrahmanyam 2021](https://ideas.repec.org/a/wly/revfec/v39y2021i2p127-145.html)

### Inferences
- **Formule** : `PTH = P_t / max(P[t-251 .. t])`. Utiliser une série **ajustée des splits** (le split 10:1 de NVIDIA en 2024 casserait une série brute). L'ajustement des dividendes change peu le résultat.
- **Points proposés** (calibrage) : PTH ≥ 0,95 → **+1** ; de 0,80 à 0,95 → **0** ; PTH < 0,80 → **−1**. Chez les grandes valeurs, la distribution de PTH est décalée vers le haut, d'où des seuils hauts.
- **Interaction** : George & Hwang trouvent le plus haut 52 semaines meilleur que le rendement passé, Liu, Liu & Ma le trouvent indépendant. On peut donc combiner PTH et MOM, mais avec un plafond commun de ±3 pour la famille momentum.
- **Pas d'« achat sur repli »** : un titre loin de son plus haut (PTH bas) a des rendements futurs **plus faibles**. Une règle qui achète quand le cours a beaucoup baissé contredit donc la littérature. Si PTH < 0,70 et TREND200 < 0, interdire « Acheter » et « Renforcer ».

### Gaps
- Pas de distribution vérifiée de PTH chez les grandes valeurs, qui permettrait des seuils tirés des données.
- Pas de résultat européen isolé vérifié : la liste des 20 marchés de Liu, Liu & Ma n'a pas été consultée.

## 4. Retournement à court terme (1 mois ; Jegadeesh 1990, Lehmann 1990) : existe-t-il encore chez les grandes valeurs ?

### Takeaway
Le retournement mensuel classique (écart d'environ 2,49 %/mois entre déciles extrêmes sur 1934-1987) et le retournement hebdomadaire de Lehmann se concentrent aujourd'hui dans les titres **peu échangés et peu liquides**. Chez les grandes valeurs très échangées, les gagnants du dernier mois continuent de gagner : c'est le « short-term momentum » de Medhat & Schmeling 2022. Pour des méga-caps tech, le rendement à 1 mois doit avoir un **poids nul** (ni « acheter le repli », ni « vendre la hausse »), tout en gardant le saut du dernier mois dans le momentum 12-1 par cohérence avec la littérature.

### Cited Findings
- [M] (ancien, affaibli) Forte autocorrélation négative d'ordre 1 des rendements mensuels. Les déciles extrêmes diffèrent d'environ 2,49 %/mois sur 1934-1987. — [Jegadeesh 1990, JF](https://doi.org/10.1111/j.1540-6261.1990.tb05110.x)
- [M] (ancien, affaibli) Les gagnants et perdants d'une semaine connaissent de forts retournements la semaine suivante (profits contrariants). — [Lehmann 1990, QJE](https://doi.org/10.2307/2937816)
- [V] En triant sur le rendement du dernier mois et sur le taux de rotation des titres : **retournement** chez les titres à faible rotation, **momentum** chez les titres à forte rotation. Ce short-term momentum est aussi profitable et persistant que le momentum classique. Il survit aux coûts de transaction et il est le plus fort chez les valeurs **les plus grandes, les plus liquides et les plus suivies**. Échantillon : actions ordinaires non financières NYSE, AMEX et NASDAQ, de juillet 1963 à décembre 2018. Certains résumés précisent que les rendements publiés sont bruts. — [Medhat & Schmeling 2022, RFS (EconPapers)](https://econpapers.repec.org/RePEc:oup:rfinst:v:35:y:2022:i:3:p:1480-1526.) ; [manuscrit accepté, City Research Online](https://openaccess.city.ac.uk/id/eprint/31278/) ; [Alpha Architect](https://alphaarchitect.com/short-term-momentum/) ; [CEPR DP15857](https://repec.cepr.org/repec/cpr/ceprdp/DP15857.pdf)
- [M] Avec seuils NYSE et pondération par capitalisation, 96 % des anomalies de la catégorie « frictions de marché » échouent au seuil |t| ≥ 1,96. Cette catégorie regroupe des variables de volatilité, de bêta, de rotation et de liquidité. — [Hou, Xue & Zhang 2020, RFS](https://doi.org/10.1093/rfs/hhy131)

### Inferences
- **Poids 0** pour le rendement à 1 mois dans la note. On peut l'afficher (« variation 1 mois ») à titre purement informatif.
- Garder le saut de 21 séances dans MOM (§1) : c'est la convention de JT, de HXZ et de MSCI. Medhat & Schmeling suggèrent qu'inclure le dernier mois ne nuirait pas pour des méga-caps, mais cela s'éloignerait de la base de preuves.
- Si l'univers s'étend un jour à des petites valeurs européennes peu échangées, le retournement redevient plausible pour elles. Il n'est pas pertinent pour ce portefeuille.

### Gaps
- Aucune preuve vérifiée sur le partage retournement / short-term momentum en Europe.
- Pas de rendements nets de coûts vérifiés pour Medhat & Schmeling.
- L'appartenance exacte de la variable de retournement court terme à la catégorie « frictions de marché » de HXZ n'a pas été vérifiée.

## 5. RSI, MACD, croisement doré ou mortel (moyennes 50/200 jours) : valeur des preuves

### Takeaway
Les études anciennes sont souvent positives. Mais les tests rigoureux contre le data-snooping (Sullivan, Timmermann & White 1999 ; Bajgrowicz & Scaillet 2012) montrent que la performance des règles ne persiste pas hors échantillon et disparaît avec de faibles coûts. La revue de Park & Irwin compte 56 études positives sur 95, mais avec des défauts de méthode répandus. Aucune étude rigoureuse sur RSI/MACD appliqués aux méga-caps US n'a été trouvée. Le croisement 50/200 n'est qu'une variante lente de « cours contre moyenne 200 jours » et de MAD, donc redondant. Recommandation : **poids 0** (affichage descriptif au plus), et surtout ne jamais contredire le momentum : un RSI « suracheté » est en général un gagnant du momentum.

### Cited Findings
- [M] Sur 95 études modernes, 56 trouvent des résultats positifs pour les stratégies techniques, 20 négatifs et 19 mixtes. La plupart souffrent de problèmes de test : data-snooping, sélection a posteriori des règles, estimation difficile du risque et des coûts. — [Park & Irwin 2007, Journal of Economic Surveys](https://doi.org/10.1111/j.1467-6419.2007.00519.x)
- [M] Une fois l'univers complet de règles pris en compte, la meilleure ne surperforme pas hors échantillon sur 1987-1996. — [Sullivan, Timmermann & White 1999](https://doi.org/10.1111/0022-1082.00163)
- [V] Les meilleures règles futures ne peuvent pas être choisies à l'avance, et de faibles coûts de transaction effacent la performance, même dans l'échantillon. — [Bajgrowicz & Scaillet 2012](https://econpapers.repec.org/RePEc:eee:jfinec:v:106:y:2012:i:3:p:473-491)
- [V] (ancien) MACD et RSI appliqués à l'indice FT30 de Londres, en données **mensuelles** de juillet 1935 à janvier 1994, auraient battu l'achat-conservation. Rapporté par des revues de littérature trouvées en recherche ; l'étude primaire, Chong & Ng (2008, Applied Economics Letters), n'a pas été consultée. — [revue MPRA 54149](https://mpra.ub.uni-muenchen.de/54149/1/MPRA_paper_54149.pdf) ; [SpringerPlus 2015](https://link.springer.com/content/pdf/10.1186/s40064-015-1334-7.pdf)
- [M] Règles optimisées sur le S&P 500 : pas d'excès régulier hors échantillon après coûts. — [Allen & Karjalainen 1999](https://doi.org/10.1016/S0304-405X(98)00052-X)
- [M] Les règles de moyenne mobile de Brock, Lakonishok & LeBaron comparent des moyennes courtes (1, 2 ou 5 jours) à des moyennes longues (50, 150 ou 200 jours), et non une moyenne 50 jours à une moyenne 200 jours. Le « golden cross » 50/200 tel que pratiqué n'a donc pas été testé directement dans cette étude de référence. — [Brock, Lakonishok & LeBaron 1992](https://doi.org/10.1111/j.1540-6261.1992.tb04681.x)

### Inferences
- **Poids 0** pour RSI, MACD et croisement 50/200. S'ils sont affichés, le libellé doit dire qu'il s'agit d'un indicateur descriptif sans valeur prédictive démontrée. Formules pour l'affichage : RSI14 = 100 − 100 / (1 + RS), où RS = moyenne lissée (Wilder, 14 jours) des hausses / des baisses ; MACD = EMA12 − EMA26, signal = EMA9(MACD) ; croisement doré : SMA50 passe au-dessus de SMA200.
- **Piège** : une règle « RSI > 70 → Alléger » vendrait systématiquement les gagnants du momentum et les titres proches de leur plus haut 52 semaines, à l'opposé des preuves des §1 et §3.
- Le croisement 50/200 n'apporte rien de plus que TREND200 et MAD, qui reposent sur des preuves plus solides. Pas de points séparés.

### Gaps
- Aucune étude rigoureuse, corrigée du data-snooping, sur RSI/MACD appliqués aux grandes valeurs US ou aux actions européennes en données quotidiennes.
- Aucun test rigoureux du croisement doré 50/200 avec coûts.
- L'étude australienne MACD/RSI (Mohd Nor & Wickremasinghe 2014) est apparue dans les résultats, mais ses conclusions n'ont pas pu être lues.

## 6. Anomalie de faible volatilité / faible bêta, volatilité idiosyncratique, effet MAX, drawdown : les utiliser comme pénalité de risque

### Takeaway
Les titres très volatils, à bêta élevé, à forte volatilité idiosyncratique (IVOL) ou à fort MAX ont historiquement eu de faibles rendements ajustés du risque, aux États-Unis et à l'international (Europe et G7 compris). Mais l'alpha se concentre dans les petites valeurs peu liquides, se réduit nettement en pondération par capitalisation et après coûts (HXZ ; Novy-Marx & Velikov sur le BAB), et l'effet MAX est plus faible en Europe. Pour des méga-caps : utiliser volatilité réalisée, bêta et drawdown comme **pénalité de risque** et outil de dimensionnement (bloquer « Acheter » en cas de volatilité extrême), pas comme source d'alpha. MAX et IVOL : poids 0, ou intégrés à la volatilité.

### Cited Findings
- [M] Les titres à forte volatilité idiosyncratique, mesurée par rapport au modèle Fama-French 3 facteurs sur les rendements quotidiens du **mois précédent**, ont des rendements moyens « abyssalement faibles ». — [Ang, Hodrick, Xing & Zhang 2006, JF](https://doi.org/10.1111/j.1540-6261.2006.00836.x)
- [M] Sur 23 marchés développés, l'écart entre quintiles extrêmes d'IVOL est d'environ −1,31 %/mois, après contrôle du marché mondial, de la taille et de la value. L'effet est significatif individuellement dans **chaque pays du G7** : France, Allemagne, Italie, Royaume-Uni, États-Unis, Japon, Canada. — [Ang, Hodrick, Xing & Zhang 2009, JFE](https://doi.org/10.1016/j.jfineco.2007.12.005)
- [M] MAX = plus forte hausse quotidienne du mois précédent. Les écarts de rendement, bruts et ajustés du risque, entre les déciles de MAX le plus bas et le plus haut dépassent **1 %/mois**. Le résultat tient après contrôle de la taille, du book-to-market, du momentum, du retournement court terme, de la liquidité et de l'asymétrie. Ajouter MAX inverse la relation négative entre IVOL et rendement. — [Bali, Cakici & Whitelaw 2011, JFE](https://doi.org/10.1016/j.jfineco.2010.08.014)
- [V] **Europe** : sur 11 pays de l'UE, relation négative significative entre MAX passé et rendement futur, plus forte chez les entreprises à flux de trésorerie volatils et plus faible chez les très rentables. Annaert et al. (2013, 13 marchés européens) confirment l'effet, mais faible en tris univariés, un peu plus faible qu'aux États-Unis et concentré dans les petites valeurs. Il n'est pas significatif en Norvège. — [Walkshäusl 2014, JBF (IDEAS)](https://ideas.repec.org/a/eee/jbfina/v42y2014icp1-10.html) ; [« Maxing out », Trier](https://www.uni-trier.de/fileadmin/fb4/prof/BWL/FIN/Files/Maxing_out.pdf) ; [revue Springer](https://link.springer.com/article/10.1007/s11301-019-00176-3)
- [M] Un bêta élevé va avec un alpha faible : actions US, **20 marchés actions internationaux**, obligations d'État, obligations d'entreprise, contrats à terme. Construction du bêta : β_TS = ρ̂ · σ̂_i / σ̂_m, où σ vient de l'écart-type des rendements log **quotidiens sur 1 an** (au moins 120 jours) et ρ de rendements log **sur 3 jours glissants, sur 5 ans** (au moins 750 jours). Le bêta est ensuite rétréci : β = 0,6·β_TS + 0,4·1. — [Frazzini & Pedersen 2014, JFE](https://doi.org/10.1016/j.jfineco.2013.10.005)
- [M, à vérifier] Le facteur BAB sur actions US (1926-2012) dégage environ 0,70 %/mois d'excès (t ≈ 7), pour un Sharpe d'environ 0,78. — [Frazzini & Pedersen 2014](https://doi.org/10.1016/j.jfineco.2013.10.005)
- [V] **Critique du BAB** : sa performance vient de choix de construction non standard qui équipondèrent les titres de fait. Pour 1 $ investi, le BAB place en moyenne 1,05 $ dans le 1 % de titres à la plus petite capitalisation. L'estimation du bêta de Frazzini & Pedersen introduit des biais prévisibles. Selon un résumé, sur 1968-2017, le BAB pondéré par la capitalisation rapporte environ 0,56 %/mois contre 1,08 % pour la version publiée, et son alpha à 5 facteurs n'est pas significatif. Les coûts de transaction réduisent la rentabilité d'environ 60 %, chiffre contesté par Alpha Architect, qui note qu'un BAB pondéré par la capitalisation reste positif. — [Novy-Marx & Velikov 2022, JFE (PDF)](https://mysimon.rochester.edu/novy-marx/research/BABAB.pdf) ; [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:143:y:2022:i:1:p:80-106) ; [Alpha Architect](https://alphaarchitect.com/betting-against-beta-new-insights/)
- [M] Sur 41 ans de données US (1968-2008, les **1 000 plus grandes capitalisations**), les titres à forte volatilité et à bêta élevé ont nettement sous-performé ; les contraintes de benchmark limitent l'arbitrage. — [Baker, Bradley & Wurgler 2011, FAJ](https://doi.org/10.2469/faj.v67.n1.4)
- [M, à vérifier] Dans la même étude, 1 $ placé en 1968 dans le quintile le moins volatil devient environ 59,55 $ fin 2008, contre environ 0,58 $ pour le plus volatil (volatilité mesurée sur 60 mois). — [Baker, Bradley & Wurgler 2011](https://doi.org/10.2469/faj.v67.n1.4)
- [M, à vérifier] L'effet de faible volatilité (volatilité mesurée sur 3 ans) existe parmi les grandes valeurs mondiales, américaines, **européennes** et japonaises. — [Blitz & van Vliet 2007, « The Volatility Effect », SSRN 980865](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=980865)
- [M] La performance des stratégies défensives s'explique par leurs expositions à la rentabilité, à la taille et à la value. Les titres très volatils qui sous-performent sont surtout de petites entreprises de croissance non rentables. — [Novy-Marx 2014, « Understanding Defensive Equity », NBER w20591](https://www.nber.org/papers/w20591)
- [M] 96 % de la catégorie « frictions de marché » de HXZ (volatilité, bêta, etc.) échoue en pondération par capitalisation. — [Hou, Xue & Zhang 2020](https://doi.org/10.1093/rfs/hhy131)

### Inferences
- **Formules** :
  ```
  sigma_n   = sd(r[t-n+1..t]) · √252                 # n = 63 (régime) et 252 (niveau)
  beta_FP   = 0.6 · (rho_5a_3j · sigma_i_1a / sigma_B_1a) + 0.4
  IVOL_21   = sd(r_i - beta·r_B sur 21 j) · √252
  MAX_21    = max(P_s/P_{s-1} - 1, s ∈ [t-20, t])
  DD_now    = P_t / max(P[fenêtre]) - 1               # = PTH - 1 sur 252 j
  MDD_N     = min_s ( P_s / max_{u≤s} P_u - 1 ), s dans les N dernières séances
  ```
- **Points proposés** (pénalité seulement ; calibrage pour des méga-caps, dont la volatilité annuelle se situe souvent entre 25 et 45 %) : σ_252 > 45 % → **−1** ; σ_252 > 65 % → **−2** ; β_FP > 1,5 → **−1**. Ne pas additionner volatilité et bêta, prendre la pénalité la plus forte. **Pas de bonus** pour faible volatilité : l'alpha des grandes valeurs peu volatiles est faible en pondération par capitalisation (HXZ, Novy-Marx & Velikov). Ce bloc sert à freiner, pas à pousser.
- **Dimensionnement**, plus utile que la note : afficher une taille de ligne indicative proportionnelle à 1/σ, ou la contribution de chaque ligne au risque du portefeuille. Une méga-cap à 50 % de volatilité pèse deux fois plus dans le risque qu'un titre à 25 %.
- **MAX / IVOL** : poids 0 pour des méga-caps. Les effets sont concentrés dans les petites valeurs, plus faibles en Europe et fragiles en pondération par capitalisation. Si l'univers inclut un jour des petites valeurs : MAX_21 > 10 % → −1.
- **Drawdown** : information de risque, pas signal d'achat (voir §3 : être loin du plus haut prédit des rendements plus faibles). DD_now < −35 % et TREND200 < 0 → drapeau « Alléger ».
- **Biais du portefeuille** : comme les lignes sont surtout de la tech, une pénalité de volatilité trop basse toucherait tout le portefeuille en permanence. Il faut garder des seuils hauts, pour ne pénaliser que les cas extrêmes.

### Gaps
- Pas de performance vérifiée de l'anomalie de faible volatilité chez les grandes valeurs US depuis 2015, ni de MSCI Europe Minimum Volatility contre son indice parent.
- La méthode MSCI Minimum Volatility n'a pas été consultée ; elle repose sur un optimiseur Barra, impossible à reproduire sur téléphone.
- Aucune étude trouvée montrant que le drawdown maximal prédit les rendements.

## 7. Règles propres aux ETF : quoi noter pour un ETF indiciel, et ETF à levier (érosion par la volatilité, quand les détenir)

### Takeaway
Pour un ETF indiciel large, seuls les signaux **absolus** (en série temporelle) ont un sens : tendance (cours contre moyenne 200 jours, TSMOM 12 mois), volatilité réalisée, drawdown. Les critères de qualité (frais courants, écart de suivi, concentration) ne sont pas calculables avec les seuls cours et demandent des données de l'émetteur ou de l'indice. Pour un ETF 2× rééquilibré chaque jour, la grandeur clé calculable est l'**érosion par la volatilité** : ln(V_T/V_0) ≈ 2·ln(S_T/S_0) − σ²·T − (financement + frais)·T, d'après la formule exacte d'Avellaneda & Zhang avec le terme (β − β²)/2 · ∫σ². LQQ (frais courants 0,60 %, indicateur de risque 6/7, durée de détention de référence 1 jour) ne se défend qu'avec une **petite taille de ligne**, une tendance positive du **sous-jacent** et une volatilité réalisée modérée. FINRA, la SEC et l'AMF le jugent inadapté à la détention longue par des particuliers.

### Cited Findings
- [V] Formule exacte reliant le rendement d'un ETF à levier à son levier fois le rendement du sous-jacent, corrigée de la variance réalisée. Testée sur 56 ETF à levier à horizon trimestriel, elle colle « excellemment » aux données. Le porteur est exposé à la volatilité réalisée, et la sous-performance est plus forte quand la volatilité est élevée. La forme du terme d'érosion, (k − k²)/2 · ∫σ² dt, est confirmée par un blog, donc par une source secondaire. — [Avellaneda & Zhang 2010, SIAM J. Financial Math.](https://epubs.siam.org/doi/pdf/10.1137/090760805) ; [préprint NYU](https://math.nyu.edu/~avellane/LeveragedETF20090515.pdf) ; [dailyspeculations](https://dailyspeculations.com/wordpress/?p=10679)
- [M] Forme complète de la formule : `L_t/L_0 = (S_t/S_0)^β · exp{ [(1−β)·r − f]·t + ((β−β²)/2)·∫_0^t σ_s² ds }`, où r = taux de financement et f = frais. — [Avellaneda & Zhang 2010](https://epubs.siam.org/doi/pdf/10.1137/090760805)
- [V] Cheng & Madhavan (2009) et Avellaneda & Zhang ont tous deux montré que le rééquilibrage quotidien mène à une formule explicite. La dépendance au chemin peut éroder la valeur avec le temps. — [arXiv 1404.6792](https://arxiv.org/pdf/1404.6792) ; [Leung & Sircar](https://sircar.princeton.edu/Public/ARTICLES/LETFs_2014_revised_submitted)
- [V] Amundi Nasdaq-100 Daily (2x) Leveraged UCITS ETF (LQQ, ISIN FR0010342592) : frais totaux 0,60 % (plusieurs sources). ExtraETF le classe en risque 6 sur l'échelle SRI, la deuxième classe la plus élevée, sans date. La fiche Amundi du 31/12/2025 indique que l'indicateur de risque suppose une **détention de 1 jour** et qu'il n'est pas garanti. — [ExtraETF](https://extraetf.com/fr/etf-profile/FR0010342592) ; [fiche Amundi 31/12/2025 (copie analizy.pl)](https://dokumenty.analizy.pl/pobierz/etf/E_MUF017_A_EUR/KA/2025-12-31) ; [StockAnalysis](https://stockanalysis.com/quote/epa/LQQ)
- [V] L'AMF classe les ETF à effet de levier parmi les plus complexes et risqués : ils multiplient les tendances de l'indice à la hausse comme à la baisse, et l'on peut perdre tout ou partie du capital. — [AMF, « Ce qu'il faut savoir sur les ETF (trackers) avant d'investir »](https://www.amf-france.org/sites/institutionnel/files/pdf/59268/fr/Ce_qu%27il_faut_savoir_sur_les_ETF_%28trackers%29_avant_d%27investir.pdf?1765462849) ; [AMF, page trackers](https://www.amf-france.org/fr/espace-epargnants/comprendre-les-produits-financiers/placements-collectifs/trackers-etf)
- [V] Selon MoneyVox, l'AMF et d'autres observateurs réservent ces produits aux investisseurs expérimentés et les jugent inadaptés à la détention longue. Le document d'informations clés mentionne une durée recommandée de 1 jour, alors que la durée de détention médiane dépasse deux mois. — [MoneyVox](https://www.moneyvox.fr/bourse/actualites/102157/placement-faut-il-fuir-les-etf-a-effet-de-levier)
- [M] Les ETF à levier ou inverses réinitialisés chaque jour sont en général **inadaptés** aux particuliers qui comptent les garder plus d'une séance, surtout dans des marchés volatils. — [FINRA Regulatory Notice 09-31](https://www.finra.org/rules-guidance/notices/09-31)
- [M, à vérifier] Au-delà d'un jour, la performance peut s'écarter fortement du multiple affiché. Exemple de l'alerte : du 1er décembre 2008 au 30 avril 2009, un indice gagne environ 2 % tandis que l'ETF 2× correspondant perd environ 6 %. — [SEC, « Leveraged and Inverse ETFs: Specialized Products with Extra Risks for Buy-and-Hold Investors »](https://www.sec.gov/investor/pubs/leveragedetfs-alert.htm)
- [V] Le 2× piloté par la moyenne 200 jours sur 1928-2015 (Sharpe 0,51 contre 0,30) repose sur le constat qu'au-dessus de la moyenne, la volatilité baisse, ce qui favorise le levier. — [CXO, Gayed & Bilello](https://www.cxoadvisory.com/volatility-effects/leveraging-the-u-s-stock-market-based-on-sma-rules/)
- [M] Momentum sur indices pays : voir Asness, Moskowitz & Pedersen 2013 (value et momentum « partout »), utile pour comparer entre eux des ETF pays ou sectoriels. — [AMP 2013](https://doi.org/10.1111/jofi.12021)

### Inferences
- **Érosion du 2× (calcul tiré de la formule)** : en logarithme, `ln(V_T/V_0) ≈ 2·ln(S_T/S_0) − σ²·T − r·T − f·T`, où σ est la volatilité annualisée du **sous-jacent dans la devise de l'indice suivi**. L'érosion due à la seule volatilité vaut environ σ² par an : 15 % → 2,25 %/an ; 20 % → 4,0 % ; 25 % → 6,25 % ; 30 % → 9,0 % ; 35 % → 12,25 % ; 40 % → 16 %. Il faut y ajouter 0,60 % de frais et un coût de financement implicite d'environ (L − 1) × taux court, à vérifier dans la méthodologie de l'indice. Exemples sur un an avec σ = 25 %, hors frais et financement : sous-jacent à 0 % → 2× ≈ −6,1 % ; sous-jacent à +20 % → 2× ≈ +35 % (et non +40 %) ; sous-jacent à −20 % → 2× ≈ −40 %. Si la volatilité est faible (σ = 10 %) et le sous-jacent à +20 %, le 2× fait environ +42,6 %, donc **plus** que 2 × 20 % : la dépendance au chemin joue en faveur du porteur dans une tendance calme.
- **Seuil de rentabilité du 2× face au 1×** (modèle à volatilité constante, avec μ = rendement arithmétique espéré du sous-jacent) : il faut μ − r > 1,5·σ² + écart de frais, soit environ 6 % de prime au-dessus du taux de financement à σ = 20 %, 9,4 % à σ = 25 %, 13,5 % à σ = 30 %. Le levier optimal de Kelly vaut L* = (μ − r)/σ² ; avec μ − r = 8 %, cela donne 1,28 à σ = 25 % et environ 2,5 à σ = 18 %. Un 2× n'est donc proche de l'optimum qu'en régime **calme et haussier**, ce qui rejoint le constat de Gayed & Bilello.
- **Règles proposées pour LQQ** (calcul sur le Nasdaq-100 ou un ETF 1×, **pas** sur le cours de LQQ, dont la moyenne mobile intègre l'érosion) : sous-jacent au-dessus de SMA200 (+2 %) **et** σ_63 < 25 % → « Garder », voire « Renforcer » tant que la ligne est sous son plafond. Sous-jacent sous SMA200 (−2 %) **ou** σ_63 > 30 % → « Alléger » au maximum. Sous-jacent sous SMA200 **et** σ_63 > 35 % → « Vendre ». Plafond de ligne suggéré : 10 à 15 % de la poche actions, à rééquilibrer si le poids dépasse 1,5 fois la cible. Afficher l'érosion estimée σ_63² + 0,60 % + financement.
- **Mécanique du rééquilibrage** (algèbre) : avec un actif net V et une exposition 2V, après un rendement r du sous-jacent l'exposition vaut 2V(1 + r) et l'actif net V(1 + 2r). La cible devient 2V(1 + 2r), il faut donc acheter 2V·r : le fonds achète après une hausse et vend après une baisse, ce qui produit l'érosion en marché sans tendance.
- **Double exposition** : LQQ porte les mêmes méga-caps que les actions détenues en direct. Un contrôle par transparence des lignes (exposition totale à NVIDIA, Apple, Microsoft…) est plus utile qu'une note de plus.
- **ETF indiciel large** (MSCI World, S&P 500) : pas de momentum relatif. Tendance ±2 (TREND200, TSMOM12), drapeaux de risque pour la volatilité et le drawdown, jamais « Vendre » automatique (voir §2). ETF sectoriel ou pays : on peut ajouter un momentum relatif à MSCI World (±1).
- **Qualité hors cours**, à saisir à la main ou à importer : frais courants ; écart de suivi = rendement 1 an de l'ETF − rendement 1 an de l'indice net dividendes réinvestis (il faut la série de l'indice) ; concentration = poids des 10 premières lignes ou somme des carrés des poids (il faut la composition).

### Gaps
- Non vérifié : LQQ applique-t-il le levier à l'indice en USD ou converti en EUR ? Cela change la σ à utiliser, car la volatilité de change s'ajoute dans le second cas. Le coût de financement inclus dans l'indice n'a pas été vérifié non plus.
- Non consultés : les orientations de l'ESMA sur les ETF à levier UCITS, une mise en garde AMF portant explicitement sur l'effet de capitalisation, et les règles de plafonnement du Nasdaq-100.
- Aucune donnée d'écart de suivi trouvée pour les ETF détenus.
- Le chiffre de l'exemple SEC est à vérifier.

## 8. Profondeur d'historique nécessaire (1 an, 2 ans ou 5 ans de cours quotidiens) pour un calcul robuste

### Takeaway
Environ **13 mois** de clôtures (≈ 275 séances) suffisent pour le momentum 12-1, le plus haut 52 semaines, SMA200/MAD et la volatilité sur 1 an. **2 ans** sont nécessaires pour l'indicateur d'état de krach (rendement du marché sur 24 mois) et la comparaison de régimes de volatilité. La littérature utilise **3 à 5 ans** pour le dénominateur du momentum ajusté du risque (MSCI : volatilité hebdomadaire sur 3 ans), les régressions du momentum résiduel (36 mois), les corrélations du bêta (Frazzini & Pedersen : 5 ans, au moins 750 jours) et les tris de volatilité de long terme (60 mois). Il faut stocker 5 ans par instrument **et** par indice, imposer des nombres minimaux de cours et répondre « données insuffisantes » en dessous.

### Cited Findings
- [M] Bêta de Frazzini & Pedersen : volatilité sur 1 an de rendements quotidiens (au moins 120 jours), corrélation sur 5 ans de rendements sur 3 jours glissants (au moins 750 jours). — [Frazzini & Pedersen 2014](https://doi.org/10.1016/j.jfineco.2013.10.005)
- [V] MSCI : horizons de 6 et 12 mois hors dernier mois ; volatilité tirée des rendements hebdomadaires sur 3 ans. — [MSCI 2014](https://www.msci.com/eqb/methodology/meth_docs/MSCI_Momentum_Indexes_Methodology_Sep2014.pdf)
- [V] Indicateur de marché baissier = rendement du marché négatif sur les 24 derniers mois (selon un résumé). — [Alpha Architect, Daniel & Moskowitz](https://alphaarchitect.com/avoiding-momentum-crashes/)
- [M] Mise à l'échelle par la variance réalisée sur 6 mois (126 jours). — [Barroso & Santa-Clara 2015](https://doi.org/10.1016/j.jfineco.2014.11.010)
- [M] IVOL et MAX : rendements quotidiens du mois précédent (environ 21 jours). — [Ang et al. 2006](https://doi.org/10.1111/j.1540-6261.2006.00836.x) ; [Bali, Cakici & Whitelaw 2011](https://doi.org/10.1016/j.jfineco.2010.08.014)
- [M, à vérifier] Momentum résiduel : régressions sur fenêtre glissante de 36 mois de rendements mensuels. — [Blitz, Huij & Martens 2011](https://doi.org/10.1016/j.jempfin.2011.01.003)
- [V] Plus haut 52 semaines ; MAD 21/200 ; moyenne 200 jours (Gayed & Bilello). — [George & Hwang 2004](https://www.bauer.uh.edu/tgeorge/papers/gh5-paper.pdf) ; [Avramov et al. 2021](https://ideas.repec.org/a/wly/revfec/v39y2021i2p127-145.html) ; [CXO, Gayed & Bilello](https://www.cxoadvisory.com/volatility-effects/leveraging-the-u-s-stock-market-based-on-sma-rules/)
- [M] Moyenne mobile 10 mois (≈ 200 séances) chez Faber. — [Faber 2007](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=962461)
- [M, à vérifier] Volatilité mesurée sur 60 mois chez Baker, Bradley & Wurgler. — [BBW 2011](https://doi.org/10.2469/faj.v67.n1.4)

### Inferences
**Nombre minimal de clôtures par signal (proposition)**

| Signal | Minimum | Recommandé | En dessous du minimum |
|---|---|---|---|
| MOM 12-1, RMOM, PTH | 253 | 275 | 0 point, « données insuffisantes » |
| TREND200, MAD | 200 | 260 (pour la pente et l'hystérésis) | 0 point |
| σ_63 / σ_252 | 60 / 120 | 252 | σ_63 seule |
| β (Frazzini & Pedersen), résidus de RESMOM | 252 (bêta simple) | 756 à 1 260 | β sur 1 an, rétréci vers 1 |
| État de krach (indice) | 504 | 504 + 2 ans pour la médiane de volatilité | garde-fou inactif |
| MDD, statistiques d'érosion d'un ETF à levier | 252 | 1 260 (5 ans, un cycle) | afficher la fenêtre réelle |

- Les nouvelles cotations (introductions en bourse, ETF récents) n'ont pas assez d'historique : la note retombe sur « Garder » avec la mention, plutôt qu'un score partiel trompeur.
- Les cours Yahoo (source non officielle) doivent être ajustés des splits. Il faut détecter les sauts de plus de 40 % en un jour sans annonce, car ce peut être un split mal ajusté, et vérifier qu'aucune séance ne manque avant de calculer SMA200 et 252 séances.

#### Grille d'assemblage proposée (inférence, à tester par backtest avant usage)
- **Familles et bornes, pour une action** : Momentum (RESMOM ou RMOM ±2, PTH ±1) **plafonné à ±3** ; Tendance (TREND200 ou MAD) **±1** ; Risque (volatilité ou bêta) **de 0 à −2** ; RSI, MACD, croisements, rendement 1 mois, MAX, IVOL = **0**. Score S entre −6 et +4.
- **Pour un ETF indiciel** : Tendance (TREND200 ±1, TSMOM12 ±1) ±2 ; momentum relatif à MSCI World ±1 (ETF sectoriels ou pays seulement) ; Risque de 0 à −2.
- **Correspondance avec la note** : S ≥ +3 → **Acheter** ; S = +2 → **Renforcer** ; de −1 à +1 → **Garder** ; de −3 à −2 → **Alléger** ; S ≤ −4 → **Vendre**.
- **Exceptions** : (1) en état de krach (indice à 24 mois < 0 et volatilité élevée), pas de « Vendre » tiré des seuls signaux de prix ; (2) ETF à levier : règles du §7, qui priment ; (3) PTH < 0,70 et TREND200 < 0 → ni « Acheter » ni « Renforcer » ; (4) historique insuffisant → « Garder » avec la mention.
- **Stabilité** : recalculer en clôture hebdomadaire. Ne changer la note que si le nouveau score dépasse le seuil d'au moins 1 point, ou s'il se maintient 2 semaines de suite. Afficher la contribution de chaque composante pour garder la note transparente.
- **Humilité** : les effets publiés sont des moyennes sur des milliers de titres. Sur une dizaine de lignes, le taux de bonnes notes sera à peine supérieur à 50 %. La note doit être présentée comme une aide, avec le coût fiscal d'une vente en CTO affiché à côté de « Alléger » et « Vendre ».

### Gaps
- Aucune étude trouvée sur la sensibilité de la fiabilité des signaux par titre à la longueur d'historique, à l'échelle d'un petit portefeuille.
- La qualité des cours ajustés Yahoo pour les ETF UCITS (distributions, changements de place de cotation) n'a pas été vérifiée.
- Les seuils proposés ci-dessus (±20 % de RMOM, 0,95 / 0,80 de PTH, 45 % / 65 % de volatilité, ±2 % autour de la moyenne 200 jours) sont des calibrages du chercheur, pas des valeurs publiées : ils demandent un backtest sur l'univers réel (méga-caps US + ETF UCITS), sur au moins 10 ans.
