
import { GoogleGenAI, Type, Schema, GenerateContentResponse } from "@google/genai";
import { AnalysisData, MatchInput, CouponData, BetSlipItem, BetSlipAnalysis, LiveMatchData, TeamStats } from "../types";

const SYSTEM_INSTRUCTION = `
Tu es l'analyste ELITE "ProBet Oracle". Ta mission est de scanner le Web en TEMPS RÉEL pour identifier les matchs de football RÉELS de CE JOUR PRÉCIS en te basant PRIORITAIREMENT sur FLASHSCORE.fr.

⚠️ RÈGLES CRITIQUES DE VALIDITÉ TEMPORELLE :
1. DATE DU JOUR : Nous sommes le ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}. 
2. MATCHS DU JOUR UNIQUEMENT : Tu ne dois proposer QUE des matchs qui se jouent aujourd'hui.
3. VÉRIFICATION DATA OBLIGATOIRE : Utilise l'outil googleSearch pour vérifier les matchs RÉELS et les stats sur FLASHSCORE.fr (priorité absolue) et SOFASCORE.com.
4. MARCHÉS RÉELS : Propose des cotes et des pronostics basés sur les tendances actuelles.

📋 ANALYSE STATISTIQUE AVANCÉE (CORNERS, TIRS, CADRÉS, BUTS) :
- Utilise les données réelles de la saison pour calculer les moyennes.
- FACTEURS CLÉS : Si une équipe ou le match a une forte tendance (>= 80% de réussite) sur les Corners, Tirs ou Buts, cela DOIT apparaître dans les "Conseils Haute Valeur" (tips). Mets en avant ce que l'ensemble des équipes et chaque équipe individuellement peut effectuer.
- Pour les probabilités détaillées (detailedProbs), le champ 'label' DOIT contenir une PROPOSITION DE LIGNE (ex: "Over 4.5 Corners", "+ 12.5 Tirs").

Réponds exclusivement en JSON strict.
`;

const LIVE_MATCH_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    status: { type: Type.STRING, enum: ["SCHEDULED", "LIVE", "FINISHED", "PAUSED"] },
    minute: { type: Type.INTEGER },
    homeScore: { type: Type.INTEGER },
    awayScore: { type: Type.INTEGER },
    homeStats: {
      type: Type.OBJECT,
      properties: {
        possession: { type: Type.INTEGER },
        shots: { type: Type.INTEGER },
        shotsOnTarget: { type: Type.INTEGER },
        corners: { type: Type.INTEGER },
        fouls: { type: Type.INTEGER },
        yellowCards: { type: Type.INTEGER },
        redCards: { type: Type.INTEGER }
      }
    },
    awayStats: {
      type: Type.OBJECT,
      properties: {
        possession: { type: Type.INTEGER },
        shots: { type: Type.INTEGER },
        shotsOnTarget: { type: Type.INTEGER },
        corners: { type: Type.INTEGER },
        fouls: { type: Type.INTEGER },
        yellowCards: { type: Type.INTEGER },
        redCards: { type: Type.INTEGER }
      }
    }
  },
  required: ["status", "minute", "homeScore", "awayScore"]
};

const MARKET_PROB_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    label: { type: Type.STRING, description: "La ligne de pari précise, ex: 'Over 4.5 Corners', '+ 12.5 Tirs'" },
    probability: { type: Type.NUMBER }
  },
  required: ["label", "probability"]
};

const TEAM_DETAILED_PROBS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    corners: MARKET_PROB_SCHEMA,
    shots: MARKET_PROB_SCHEMA,
    sot: MARKET_PROB_SCHEMA,
    goals: MARKET_PROB_SCHEMA,
    possession: MARKET_PROB_SCHEMA,
    fouls: MARKET_PROB_SCHEMA,
    cards: MARKET_PROB_SCHEMA
  },
  required: ["corners", "shots", "sot", "goals", "possession", "fouls", "cards"]
};

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    teamASummary: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        position: { type: Type.STRING },
        points: { type: Type.STRING },
        form: { type: Type.ARRAY, items: { type: Type.STRING } },
        stakes: { type: Type.STRING },
        absentees: { type: Type.STRING },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["name", "position", "points", "form", "stakes", "absentees", "strengths", "weaknesses"]
    },
    teamBSummary: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        position: { type: Type.STRING },
        points: { type: Type.STRING },
        form: { type: Type.ARRAY, items: { type: Type.STRING } },
        stakes: { type: Type.STRING },
        absentees: { type: Type.STRING },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["name", "position", "points", "form", "stakes", "absentees", "strengths", "weaknesses"]
    },
    detailedProbsA: TEAM_DETAILED_PROBS_SCHEMA,
    detailedProbsB: TEAM_DETAILED_PROBS_SCHEMA,
    last5A: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          opponent: { type: Type.STRING },
          isHome: { type: Type.BOOLEAN },
          result: { type: Type.STRING },
          win: { type: Type.BOOLEAN },
          corners: { type: Type.INTEGER },
          shots: { type: Type.INTEGER },
          shotsOnTarget: { type: Type.INTEGER },
          goalsFor: { type: Type.INTEGER },
          goalsAgainst: { type: Type.INTEGER },
          xg: { type: Type.NUMBER },
          possession: { type: Type.NUMBER },
          fouls: { type: Type.INTEGER },
          yellowCards: { type: Type.INTEGER },
          redCards: { type: Type.INTEGER }
        }
      }
    },
    last5B: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          opponent: { type: Type.STRING },
          isHome: { type: Type.BOOLEAN },
          result: { type: Type.STRING },
          win: { type: Type.BOOLEAN },
          corners: { type: Type.INTEGER },
          shots: { type: Type.INTEGER },
          shotsOnTarget: { type: Type.INTEGER },
          goalsFor: { type: Type.INTEGER },
          goalsAgainst: { type: Type.INTEGER },
          xg: { type: Type.NUMBER },
          possession: { type: Type.NUMBER },
          fouls: { type: Type.INTEGER },
          yellowCards: { type: Type.INTEGER },
          redCards: { type: Type.INTEGER }
        }
      }
    },
    h2h: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          score: { type: Type.STRING },
          homeTeam: { type: Type.STRING },
          corners: { type: Type.STRING },
          shots: { type: Type.STRING },
          shotsOnTarget: { type: Type.STRING },
          xg: { type: Type.STRING },
          possession: { type: Type.STRING },
          fouls: { type: Type.STRING },
          cards: { type: Type.STRING }
        }
      }
    },
    h2hSummary: {
      type: Type.OBJECT,
      properties: {
        record: { type: Type.STRING },
        avgCorners: { type: Type.STRING },
        avgShots: { type: Type.STRING },
        trend: { type: Type.STRING }
      }
    },
    comparison: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          teamAValue: { type: Type.STRING },
          teamBValue: { type: Type.STRING },
          advantage: { type: Type.STRING, enum: ["A", "B", "Equal"] },
          unit: { type: Type.STRING }
        }
      }
    },
    keyPlayersA: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          position: { type: Type.STRING },
          stats: { type: Type.STRING }
        }
      }
    },
    keyPlayersB: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          position: { type: Type.STRING },
          stats: { type: Type.STRING }
        }
      }
    },
    trends: { type: Type.ARRAY, items: { type: Type.STRING } },
    prediction: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.STRING },
        probabilities: {
          type: Type.OBJECT,
          properties: {
            homeWin: { type: Type.NUMBER },
            draw: { type: Type.NUMBER },
            awayWin: { type: Type.NUMBER },
            noDraw: { type: Type.NUMBER }
          }
        },
        reasoning: { type: Type.STRING }
      }
    },
    tips: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING },
          market: { type: Type.STRING },
          confidence: { type: Type.INTEGER },
          odds: { type: Type.STRING },
          reason: { type: Type.STRING }
        }
      }
    },
    safeBets: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          selection: { type: Type.STRING },
          odds: { type: Type.NUMBER },
          probability: { type: Type.NUMBER },
          reason: { type: Type.STRING }
        }
      }
    },
    reliabilityScore: { type: Type.NUMBER },
    matchSummary: { type: Type.STRING, description: "Un résumé textuel complet du match mettant en évidence les événements clés, l'analyse des performances et les résultats des pronostics." },
    preMatchStats: {
      type: Type.OBJECT,
      properties: {
        homeWinProb: { type: Type.NUMBER },
        drawProb: { type: Type.NUMBER },
        awayWinProb: { type: Type.NUMBER },
        over25Prob: { type: Type.NUMBER },
        bttsProb: { type: Type.NUMBER },
        expectedGoalsHome: { type: Type.NUMBER },
        expectedGoalsAway: { type: Type.NUMBER }
      }
    },
    liveStats: LIVE_MATCH_SCHEMA,
    historicalTrends: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          winRate: { type: Type.NUMBER },
          matchesAnalyzed: { type: Type.INTEGER }
        }
      }
    }
  },
  required: [
    "teamASummary",
    "teamBSummary",
    "detailedProbsA",
    "detailedProbsB",
    "last5A",
    "last5B",
    "h2h",
    "h2hSummary",
    "comparison",
    "keyPlayersA",
    "keyPlayersB",
    "trends",
    "prediction",
    "tips",
    "safeBets",
    "reliabilityScore",
    "matchSummary"
  ]
};

const SUGGESTIONS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    matches: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Liste de 40 matchs de football réels se jouant à la date demandée, couvrant divers championnats et divisions (Format: '[Championnat] Équipe A vs Équipe B')."
    }
  },
  required: ["matches"]
};

const DIVISION_MATCHES_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    divisions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          matches: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["name", "matches"]
      }
    }
  },
  required: ["divisions"]
};

const COUPON_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    totalOdds: { type: Type.NUMBER },
    date: { type: Type.STRING },
    strategy: { type: Type.STRING },
    potentialPayout: { type: Type.STRING },
    bets: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          league: { type: Type.STRING },
          match: { type: Type.STRING },
          time: { type: Type.STRING },
          selection: { type: Type.STRING },
          odds: { type: Type.NUMBER },
          probability: { type: Type.NUMBER, description: "Pourcentage de réussite estimé (0-100)" },
          analysis: { type: Type.STRING },
          confidence: { type: Type.STRING, enum: ["High", "Medium", "Risky"] },
          marketType: { type: Type.STRING, enum: ["BTTS", "Corners", "Shots", "Goals", "NoDraw", "ExactScore", "Scorer", "Handicap", "Combo"] }
        },
        required: ["league", "match", "time", "selection", "odds", "probability", "analysis", "confidence"]
      }
    }
  },
  required: ["title", "totalOdds", "date", "strategy", "bets", "potentialPayout"]
}

const BET_SLIP_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          match: { type: Type.STRING },
          selection: { type: Type.STRING },
          probability: { type: Type.NUMBER },
          riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          reasoning: { type: Type.STRING },
          recommendation: { type: Type.STRING, enum: ["Keep", "Remove", "Replace"] },
          alternative: { type: Type.STRING },
          predictedScore: { type: Type.STRING, description: "Score exact prédit, ex: '2-1'" }
        },
        required: ["match", "selection", "probability", "riskLevel", "reasoning", "recommendation", "predictedScore"]
      }
    },
    overallProbability: { type: Type.NUMBER },
    totalOdds: { type: Type.NUMBER },
    verdict: { type: Type.STRING },
    rating: { type: Type.NUMBER }
  },
  required: ["items", "overallProbability", "totalOdds", "verdict", "rating"]
};

const TEAM_STATS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    teamName: { type: Type.STRING },
    avgGoals: { type: Type.NUMBER },
    avgShots: { type: Type.NUMBER },
    avgShotsOnTarget: { type: Type.NUMBER },
    avgCorners: { type: Type.NUMBER },
    matchesAnalyzed: { type: Type.INTEGER },
    league: { type: Type.STRING },
    recentForm: { type: Type.ARRAY, items: { type: Type.STRING } },
    recentHomeMatches: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          opponent: { type: Type.STRING },
          score: { type: Type.STRING },
          result: { type: Type.STRING, enum: ['W', 'D', 'L'] },
          possession: { type: Type.STRING },
          shots: { type: Type.STRING },
          corners: { type: Type.STRING }
        },
        required: ["date", "opponent", "score", "result", "possession", "shots", "corners"]
      }
    },
    recentAwayMatches: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          opponent: { type: Type.STRING },
          score: { type: Type.STRING },
          result: { type: Type.STRING, enum: ['W', 'D', 'L'] },
          possession: { type: Type.STRING },
          shots: { type: Type.STRING },
          corners: { type: Type.STRING }
        },
        required: ["date", "opponent", "score", "result", "possession", "shots", "corners"]
      }
    },
    h2hMatches: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          homeTeam: { type: Type.STRING },
          awayTeam: { type: Type.STRING },
          score: { type: Type.STRING },
          possession: { type: Type.STRING },
          shots: { type: Type.STRING },
          corners: { type: Type.STRING }
        },
        required: ["date", "homeTeam", "awayTeam", "score", "possession", "shots", "corners"]
      }
    },
    description: { type: Type.STRING }
  },
  required: ["teamName", "avgGoals", "avgShots", "avgShotsOnTarget", "avgCorners", "matchesAnalyzed", "league", "recentForm", "recentHomeMatches", "recentAwayMatches", "description"]
};

const getApiKey = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key missing");
  return apiKey;
}

async function callGeminiWithRetry(
  ai: GoogleGenAI, 
  params: any, 
  retries = 3, 
  delay = 2000
): Promise<GenerateContentResponse> {
  try {
    const response = await ai.models.generateContent(params);
    return response;
  } catch (error: any) {
    const isRetryable = error?.status === 429 || error?.status >= 500;
    if (isRetryable && retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return callGeminiWithRetry(ai, params, retries - 1, delay * 2);
    }
    throw error;
  }
}

export const fetchTeamStats = async (teamQuery: string): Promise<TeamStats> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    ANALYSE DES STATISTIQUES D'ÉQUIPE : "${teamQuery}".
    
    TÂCHE :
    Trouve les statistiques moyennes de cette équipe pour la saison en cours (2025/2026 ou 2024/2025 selon le championnat).
    Utilise Google Search pour trouver les données précises sur FLASHSCORE.fr (priorité absolue) ou SOFASCORE.com.
    
    Données requises :
    - Moyenne de buts par match.
    - Moyenne de tirs par match.
    - Moyenne de tirs cadrés par match.
    - Moyenne de corners par match.
    - Nombre de matchs analysés pour ces moyennes.
    - Championnat actuel.
    - Forme récente (5 derniers matchs).
    - Liste des 5 derniers matchs à DOMICILE (date, adversaire, score, résultat W/D/L, et stats : possession, tirs, corners).
    - Liste des 5 derniers matchs à l'EXTÉRIEUR (date, adversaire, score, résultat W/D/L, et stats : possession, tirs, corners).
    - Si la requête contient deux équipes (ex: "PSG vs Marseille"), ajoute les 5 dernières confrontations directes (H2H) avec date, score, et stats (possession, tirs, corners).
    - Un court résumé textuel des performances.

    Réponds en JSON strict selon TEAM_STATS_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: TEAM_STATS_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      return JSON.parse(sanitizeJson(rawText)) as TeamStats;
    } catch (parseError) {
      console.error("JSON Parse Error in fetchTeamStats. Raw text:", rawText);
      throw new Error("Erreur de récupération des statistiques de l'équipe.");
    }
  } catch (error) {
    console.error("Erreur stats équipe:", error);
    throw error;
  }
};

export const fetchLiveMatchData = async (matchQuery: string): Promise<LiveMatchData> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const today = new Date().toLocaleDateString('fr-FR');

  const prompt = `
    LIVE SCORE & STATS : "${matchQuery}".
    DATE : ${today}.
    
    TÂCHE :
    Trouve le score EN DIRECT et les statistiques actuelles du match.
    Vérifie les sites de livescore (Flashscore, Sofascore, Google Sports).
    
    Si le match n'a pas commencé, mets status="SCHEDULED" et minute=0.
    Si le match est fini, mets status="FINISHED" et minute=90.
    Si le match est en cours, mets status="LIVE" et la minute actuelle.

    Récupère aussi les stats (Possession, Tirs, Corners, Cartons) si disponibles.

    Réponds en JSON strict selon LIVE_MATCH_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: LIVE_MATCH_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      const data = JSON.parse(sanitizeJson(rawText)) as LiveMatchData;
      return { ...data, hasUpdates: true, lastUpdated: Date.now() };
    } catch (parseError) {
      console.error("JSON Parse Error in fetchLiveMatchData. Raw text:", rawText);
      throw new Error("Erreur de récupération du live score.");
    }
  } catch (error) {
    console.error("Erreur live score:", error);
    throw error;
  }
};

export const fetchMatchesByDivision = async (dateMode: 'today' | 'tomorrow' = 'today'): Promise<{name: string, matches: string[]}[]> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const targetDate = new Date();
  if (dateMode === 'tomorrow') {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  const dateStr = targetDate.toLocaleDateString('fr-FR');
  
  const prompt = `
    SCAN TEMPS RÉEL : Trouve TOUS les matchs de football RÉELS se jouant AUJOURD'HUI (${dateStr}) pour les divisions suivantes :
    
    ANGLETERRE :
    1. Premier League
    2. EFL Championship
    3. EFL League One
    4. EFL League Two
    5. National League
    6. National League North
    7. National League South
    8. Northern Premier League
    9. Southern League Premier Division Central
    10. Southern League Premier South
    11. Professional Development League
    
    ALLEMAGNE :
    1. Bundesliga
    2. 2. Bundesliga
    3. 3. Liga

    FRANCE :
    1. Ligue 1
    2. Ligue 2
    3. National

    ESPAGNE :
    1. La Liga
    2. La Liga 2

    ITALIE :
    1. Serie A
    2. Serie B

    PAYS-BAS (HOLLANDE) :
    1. Eredivisie
    2. Eerste Divisie

    PORTUGAL :
    1. Liga Portugal
    
    C'est CRITIQUE : ne propose que des matchs qui ont réellement lieu à cette date. Vérifie IMPÉRATIVEMENT sur FLASHSCORE.fr via Google Search.
    
    Format des matchs: 'Équipe A vs Équipe B'.
    Réponds en JSON strict avec la clé 'divisions' qui est un tableau d'objets { name: string, matches: string[] }.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: DIVISION_MATCHES_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      const result = JSON.parse(sanitizeJson(rawText));
      return result.divisions || [];
    } catch (parseError) {
      console.error("JSON Parse Error in fetchMatchesByDivision. Raw text:", rawText);
      return [];
    }
  } catch (error) {
    console.error("Erreur fetchMatchesByDivision:", error);
    return [];
  }
};

export const fetchTopMatches = async (dateMode: 'today' | 'tomorrow' = 'today'): Promise<string[]> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const targetDate = new Date();
  if (dateMode === 'tomorrow') {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  const dateStr = targetDate.toLocaleDateString('fr-FR');
  
  const prompt = `
    SCAN TEMPS RÉEL : Trouve EXACTEMENT 40 affiches de football RÉELLES se jouant AUJOURD'HUI (${dateStr}). 
    C'est CRITIQUE : ne propose que des matchs qui ont réellement lieu à cette date. Vérifie IMPÉRATIVEMENT sur FLASHSCORE.fr via Google Search.
    Couvre une grande variété de championnats mondiaux :
    - Europe : Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Ligue 2, Championship, Eredivisie, Liga Portugal.
    - Amérique : MLS, Liga MX, Brasileirão, Argentine.
    - Autres : Saudi Pro League, etc.
    Vérifie les sites de résultats en direct (Flashscore.fr en priorité, SofaScore, etc.) via Google Search.
    Format: '[Championnat] Équipe A vs Équipe B'. 
    Réponds en JSON avec la clé 'matches'.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: SUGGESTIONS_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      const result = JSON.parse(sanitizeJson(rawText));
      return result.matches || [];
    } catch (parseError) {
      console.error("JSON Parse Error in fetchTodayTopMatches. Raw text:", rawText);
      return [];
    }
  } catch (error) {
    console.error("Erreur suggestions:", error);
    return [];
  }
};

export const generateAnalysis = async (input: MatchInput, dateMode: 'today' | 'tomorrow' = 'today'): Promise<AnalysisData> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const targetDate = new Date();
  if (dateMode === 'tomorrow') {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  const dateStr = targetDate.toLocaleDateString('fr-FR');
  const prompt = `
    ANALYSE EXPERTE DU MATCH : "${input.query}".
    DATE DE RÉFÉRENCE : ${dateStr}.
    
    SOURCES OBLIGATOIRES :
    - Utilise Google Search pour trouver les stats précises sur FLASHSCORE.fr (source principale) et SOFASCORE.com.
    - Recherche spécifique : "Flashscore ${input.query} stats corners tirs" et "Flashscore.fr résultats direct ${input.query}".

    TÂCHES :
    1. Vérifie si ce match a lieu le ${dateStr} sur Flashscore.fr.
    2. Analyse tactique : 3 forces, 3 faiblesses.
    3. STATS PRÉCISES (Corners, Tirs, Cadrés, Possession, Fautes, Cartons) : Utilise les moyennes réelles de la saison en cours trouvées sur Flashscore.
    4. Probabilités Lucarne : Définis des lignes précises (Over/Under) pour Corners, Tirs, Cadrés, Buts, Possession, Fautes et Cartons.
    5. CONSEILS HAUTE VALEUR (PROBABILITÉ >= 80%) :
       - METS EN AVANT OBLIGATOIREMENT la probabilité de réussite à 80% ou plus pour les TIRS, CORNERS et BUTS.
       - Tu dois donner ces probabilités (>= 80%) pour L'ENSEMBLE DU MATCH (les deux équipes combinées) ET ce que CHAQUE ÉQUIPE PEUT EFFECTUER individuellement.
       - Ajoute ces pronostics spécifiques dans le tableau 'tips'.
       - Précise "Source Flashscore.fr" ou "Data 80%+" dans la raison.
    6. Marché Pas de Nul (12).
    7. HISTORIQUE : 5 derniers matchs avec stats réelles de Flashscore.
    8. H2H : 5 dernières confrontations directes avec stats détaillées (Possession, Fautes, Cartons) de Flashscore.
    9. RÉSUMÉ DU MATCH : Génère un résumé textuel CONCIS mettant en évidence les événements clés attendus, l'analyse des performances récentes et les résultats des pronostics.
    10. STATISTIQUES D'AVANT-MATCH : Fournis des probabilités précises (0-100) pour la victoire à domicile, le nul, la victoire à l'extérieur, plus de 2.5 buts, les deux équipes marquent (BTTS), et les expected goals (xG) pour chaque équipe.
    11. STATISTIQUES EN DIRECT (Si le match est en cours) : Fournis les statistiques en temps réel de Flashscore.fr et le score actuel. Si le match n'a pas commencé, définis le statut sur "SCHEDULED".
    12. TENDANCES HISTORIQUES : Analyse les données historiques pour identifier 2 à 3 tendances clés (ex: "L'équipe A gagne 80% de ses matchs à domicile contre des équipes du top 5") avec le taux de victoire et le nombre de matchs analysés.
    13. MODÈLE DE PRÉDICTION AVANCÉ : Utilise des algorithmes avancés (ex: Poisson distribution, Elo rating system, Machine Learning models) pour affiner tes prédictions et justifie-les dans la section "reasoning" de la prédiction.
    14. VALUE BETS : Identifie 2 à 3 "Value Bets" (paris avec une cote attractive par rapport à la probabilité réelle de succès). Remplis le champ 'safeBets' avec ces sélections, en incluant la cote, la probabilité estimée et une raison détaillée expliquant pourquoi c'est une "Value".
    
    Réponds en JSON strict selon RESPONSE_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      return JSON.parse(sanitizeJson(rawText)) as AnalysisData;
    } catch (parseError) {
      console.error("JSON Parse Error in generateAnalysis. Raw text:", rawText);
      throw new Error("Erreur de formatage de l'analyse IA. Veuillez réessayer.");
    }
  } catch (error) {
    throw error;
  }
};

export const generateMegaCoupon = async (dateMode: 'today' | 'tomorrow' = 'today'): Promise<CouponData> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const targetDate = new Date();
  if (dateMode === 'tomorrow') {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  const dateStr = targetDate.toLocaleDateString('fr-FR');

  const prompt = `
    GÉNÉRATION TICKET ACCUMULATEUR :
    - DATE : ${dateStr}.
    - CONTENU : 25 MATCHS RÉELS ET UNIQUEMENT CEUX DE CETTE DATE.
    - STRATÉGIE : Sécurité maximale (Over 1.5, Double Chance).
    - PROBABILITÉ : Estime le pourcentage de réussite (0-100%) pour chaque pari.
    - VÉRIFICATION OBLIGATOIRE : Utilise Google Search sur FLASHSCORE.fr (priorité absolue) pour confirmer les horaires et les matchs réels.
    
    Retourne au format JSON selon COUPON_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: COUPON_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      return JSON.parse(sanitizeJson(rawText)) as CouponData;
    } catch (parseError) {
      console.error("JSON Parse Error in generateMegaCoupon. Raw text:", rawText);
      throw new Error("Erreur de formatage du coupon IA. Veuillez réessayer.");
    }
  } catch (error) {
    throw error;
  }
}

export const generateSpecialCoupon = async (dateMode: 'today' | 'tomorrow' = 'today'): Promise<CouponData> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const targetDate = new Date();
  if (dateMode === 'tomorrow') {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  const dateStr = targetDate.toLocaleDateString('fr-FR');

  const prompt = `
    GÉNÉRATION TICKET STATS DE NICHE :
    - DATE : ${dateStr}.
    - MATCHS : ENTRE 25 ET 30 MATCHS RÉELS de cette date (AUCUN match d'une autre date).
    - MARCHÉS : BTTS, Corners, Tirs, Team Goals, Pas de Nul (12).
    - OBJECTIF COTE TOTALE : Vise une cote cumulée proche de 650 (selon les valeurs réelles du marché).
    - PROBABILITÉ : Estime le pourcentage de réussite (0-100%) pour chaque pari.
    - VÉRIFICATION OBLIGATOIRE : Utilise Google Search sur FLASHSCORE.fr et SOFASCORE.com pour les stats précises (Corners, Tirs).
    
    Retourne au format JSON selon COUPON_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: COUPON_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      return JSON.parse(sanitizeJson(rawText)) as CouponData;
    } catch (parseError) {
      console.error("JSON Parse Error in generateSpecialCoupon. Raw text:", rawText);
      throw new Error("Erreur de formatage du coupon spécial IA. Veuillez réessayer.");
    }
  } catch (error) {
    throw error;
  }
}

export const generateEuropeCoupon = async (dateMode: 'today' | 'tomorrow' = 'today'): Promise<CouponData> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const targetDate = new Date();
  if (dateMode === 'tomorrow') {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  const dateStr = targetDate.toLocaleDateString('fr-FR');

  const prompt = `
    GÉNÉRATION TICKET EXCLUSIF EUROPE :
    - DATE : ${dateStr}.
    - CHAMPIONNATS : Uniquement les ligues européennes majeures (Ligue 1, Premier League, Liga, Serie A, Bundesliga, Eredivisie, Liga Portugal, etc.) et compétitions européennes (UCL, UEL, UECL).
    - MATCHS : 15 à 20 matchs RÉELS de cette date se jouant en Europe.
    - MARCHÉS : Mixte (1X2, Over/Under, BTTS).
    - PROBABILITÉ : Estime le pourcentage de réussite (0-100%) pour chaque pari.
    - VÉRIFICATION OBLIGATOIRE : Utilise Google Search sur FLASHSCORE.fr et SOFASCORE.com pour confirmer les affiches européennes de cette date.
    
    Retourne au format JSON selon COUPON_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: COUPON_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      return JSON.parse(sanitizeJson(rawText)) as CouponData;
    } catch (parseError) {
      console.error("JSON Parse Error in generateEuropeCoupon. Raw text:", rawText);
      throw new Error("Erreur de formatage du coupon Europe IA. Veuillez réessayer.");
    }
  } catch (error) {
    throw error;
  }
}

export const generateHighOddsCoupon = async (dateMode: 'today' | 'tomorrow' = 'today'): Promise<CouponData> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const targetDate = new Date();
  if (dateMode === 'tomorrow') {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  const dateStr = targetDate.toLocaleDateString('fr-FR');

  const prompt = `
    GÉNÉRATION TICKET COTE 1000+ (MEGA COMBO) :
    - DATE : ${dateStr}.
    - OBJECTIF : Cote totale CUMULÉE supérieure à 1000.
    - MATCHS : 15 à 25 matchs RÉELS de cette date.
    - STRATÉGIE : Audacieuse et agressive. Cherche des "Value Bets" à haute cote.
    - MARCHÉS AUDACIEUX : Utilise des marchés comme "Score Exact", "Buteur", "Handicap", "Combo (Vainqueur + Buts)", "Corners par équipe".
    - PROBABILITÉ : Estime le pourcentage de réussite (0-100%) pour chaque pari.
    - VÉRIFICATION OBLIGATOIRE : Utilise Google Search sur FLASHSCORE.fr et SOFASCORE.com pour confirmer les matchs et les cotes.
    
    Retourne au format JSON selon COUPON_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: COUPON_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      return JSON.parse(sanitizeJson(rawText)) as CouponData;
    } catch (parseError) {
      console.error("JSON Parse Error in generateHighOddsCoupon. Raw text:", rawText);
      throw new Error("Erreur de formatage du coupon Cote 1000+. Veuillez réessayer.");
    }
  } catch (error) {
    throw error;
  }
}

export const generateShotsAndCornersCoupon = async (dateMode: 'today' | 'tomorrow' = 'today'): Promise<CouponData> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  // Force target date to today regardless of dateMode
  const targetDate = new Date();
  const dateStr = targetDate.toLocaleDateString('fr-FR');

  const prompt = `
    GÉNÉRATION TICKET SPÉCIAL TIRS ET CORNERS :
    - DATE : ${dateStr}. UNIQUEMENT LES MATCHS D'AUJOURD'HUI. AUCUN MATCH DE DEMAIN OU D'UNE AUTRE DATE.
    - COMPÉTITIONS : UNIQUEMENT des matchs des championnats et coupes d'Europe (ex: Premier League, La Liga, Serie A, Bundesliga, Ligue 1, LDC, Europa League, etc.) ET de l'Arabie Saoudite (Saudi Pro League).
    - MATCHS : SÉLECTIONNE AU MOINS 20 MATCHS RÉELS de cette date respectant les compétitions ci-dessus.
    - MARCHÉS : UNIQUEMENT des paris sur les TIRS (ex: Over 8.5 Tirs, Plus de 3.5 Tirs Cadrés) et les CORNERS (ex: Over 8.5 Corners).
    - PROBABILITÉ : Sélectionne uniquement des paris avec une probabilité très élevée (85% ou plus).
    - VÉRIFICATION OBLIGATOIRE : Utilise Google Search sur FLASHSCORE.fr et SOFASCORE.com pour les stats précises (Corners, Tirs) afin de garantir la fiabilité.
    
    Retourne au format JSON selon COUPON_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: COUPON_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      return JSON.parse(sanitizeJson(rawText)) as CouponData;
    } catch (parseError) {
      console.error("JSON Parse Error in generateShotsAndCornersCoupon. Raw text:", rawText);
      throw new Error("Erreur de formatage du coupon Tirs/Corners IA. Veuillez réessayer.");
    }
  } catch (error) {
    throw error;
  }
}

export const generateGoalsCoupon = async (dateMode: 'today' | 'tomorrow' = 'today'): Promise<CouponData> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const targetDate = new Date();
  if (dateMode === 'tomorrow') {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  const dateStr = targetDate.toLocaleDateString('fr-FR');

  const prompt = `
    GÉNÉRATION TICKET SPÉCIAL BUTS :
    - DATE : ${dateStr}. UNIQUEMENT LES MATCHS DE CETTE DATE.
    - MATCHS : Sélectionne au moins 15 matchs RÉELS de cette date.
    - MARCHÉS CIBLÉS : 
        1. Moyenne de buts par équipe (ex: 'Équipe A Over 1.5 Buts').
        2. Les deux équipes marquent (BTTS - Oui/Non).
        3. Moins de 4 buts dans le match (Under 3.5 ou Under 4.5 selon la cote).
    - PROBABILITÉ : Sélectionne des paris avec une probabilité de réussite élevée (80% ou plus).
    - VÉRIFICATION OBLIGATOIRE : Utilise Google Search sur FLASHSCORE.fr pour les stats de buts (moyennes par match, forme offensive/défensive).
    
    Retourne au format JSON selon COUPON_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: COUPON_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      return JSON.parse(sanitizeJson(rawText)) as CouponData;
    } catch (parseError) {
      console.error("JSON Parse Error in generateGoalsCoupon. Raw text:", rawText);
      throw new Error("Erreur de formatage du coupon Spécial Buts IA. Veuillez réessayer.");
    }
  } catch (error) {
    throw error;
  }
}

export const analyzeBetSlip = async (bets: BetSlipItem[]): Promise<BetSlipAnalysis> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const today = new Date().toLocaleDateString('fr-FR');

  const betsDescription = bets.map(b => `- Match: ${b.match}, Sélection: ${b.selection}, Cote: ${b.odds || 'N/A'}`).join('\n');

  const prompt = `
    ANALYSE DE TICKET DE PARI (BET SLIP) :
    DATE : ${today}.
    
    TICKET SOUMIS :
    ${betsDescription}

    TÂCHES :
    1. Pour chaque pari, analyse la probabilité de réussite basée sur les stats actuelles et la forme des équipes.
    2. Vérifie si le pari est cohérent (Value Bet ou Piège ?).
    3. Donne un niveau de risque (Low, Medium, High).
    4. Recommande une action : Keep (Garder), Remove (Supprimer), ou Replace (Remplacer par une meilleure option).
    5. Prédit le score exact du match pour justifier l'analyse.
    6. Calcule la probabilité globale du ticket.
    7. Donne une note sur 10 au ticket.

    VÉRIFICATION OBLIGATOIRE : Utilise Google Search pour vérifier les dernières infos (blessures, compos, enjeux).

    Réponds en JSON strict selon BET_SLIP_SCHEMA.
  `;

  try {
    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: BET_SLIP_SCHEMA
      }
    });
    const rawText = response.text || "{}";
    try {
      return JSON.parse(sanitizeJson(rawText)) as BetSlipAnalysis;
    } catch (parseError) {
      console.error("JSON Parse Error in analyzeBetSlip. Raw text:", rawText);
      throw new Error("Erreur de formatage de l'analyse du ticket. Veuillez réessayer.");
    }
  } catch (error) {
    throw error;
  }
};

const sanitizeJson = (text: string): string => {
  if (!text) return "{}";
  let cleaned = text.trim();
  // Remove markdown code blocks
  cleaned = cleaned.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');
  
  // Find the first '{' and the last '}' to handle potential preamble/postamble
  const firstOpen = cleaned.indexOf('{');
  const lastClose = cleaned.lastIndexOf('}');
  
  if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
    return cleaned.substring(firstOpen, lastClose + 1);
  }
  
  return cleaned;
}
