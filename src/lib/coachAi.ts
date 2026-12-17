import { GoogleGenAI } from "@google/genai";

export interface CoachChatMessage {
  id: string;
  sender: "coach" | "user" | "partner";
  text: string;
  time: string;
}

interface AskCoachParams {
  userMessage: string;
  history: CoachChatMessage[];
  language: "es" | "en";
  weeklyVolume?: number;
}

const GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();

function buildSmartOfflineReply(
  userMessage: string,
  es: boolean,
  weeklyVolume?: number
): string {
  const q = userMessage.toLowerCase().trim();

  // Saludos
  if (/^(hi|hello|hey|hola|buenas|buenos dias|buenas tardes|buenas noches|que tal|sup|yo)\b/.test(q)) {
    return es
      ? "¡Qué pasa! Aquí Coach Sam listo para ayudarte. ¿Qué entrenas hoy o en qué ejercicio necesitas ajustar peso, técnica o recuperación?"
      : "Hey! Coach Sam here and ready to help. What are you training today, or which lift do you want to dial in for load, form, or recovery?";
  }

  // Dolor / molestias / lesión
  if (/(dolor|duele|molestia|lesion|lesión|hombro|rodilla|espalda|lumbar|pain|hurt|ache|shoulder|knee|back|injury)/.test(q)) {
    return es
      ? "Buen aviso — nunca fuerces un dolor agudo. Baja la carga un 20–30%, controla el rango de movimiento sin dolor o cambia a una variante más estable (por ejemplo, máquina o mancuernas). Si el dolor persiste fuera del gym, descansa la zona y consúltalo con un fisioterapeuta."
      : "Good call flagging that — never push through sharp pain. Drop the load by 20–30%, stick to a pain-free range of motion, or swap to a more stable machine/dumbbell variation. If it lingers outside the gym, rest it and get it checked by a physio.";
  }

  // Peso / sobrecarga progresiva / RPE / repeticiones
  if (/(peso|subir|carga|rpe|reps|repeticiones|estancado|plateau|pr|record|récord|load|weight|overload|heavy)/.test(q)) {
    return es
      ? "Para progresar sin quemarte: si completas todas tus series en el tope del rango con RPE 8 o menos, sube entre 2.5% y 5% en la siguiente sesión (2.5–5 lb en tren superior, 5–10 lb en pierna). Prioriza técnica limpia y 2–3 min de descanso en básicos."
      : "To progress without burning out: once you hit the top of your rep range at RPE 8 or lower, add 2.5–5% next session (2.5–5 lb upper body, 5–10 lb lower body). Keep reps crisp and rest 2–3 minutes on heavy compounds.";
  }

  // Nutrición / proteína / creatina / calorías / definición / volumen
  if (/(proteina|proteína|comida|dieta|comer|creatina|calorias|calorías|definir|volumen|bajar de peso|protein|nutrition|diet|eat|creatine|calories|cut|bulk)/.test(q)) {
    return es
      ? "Regla simple y efectiva: apunta a 1.6–2.2 g de proteína por kg de peso al día, 3–5 g de creatina monohidrato diarios y una comida con carbohidratos 60–90 min antes de entrenar para rendir fuerte en tus series pesadas."
      : "Simple, proven baseline: aim for 0.7–1.0 g of protein per lb of bodyweight daily, 3–5 g of creatine monohydrate per day, and a solid carb + protein meal 60–90 min before lifting to fuel heavy sets.";
  }

  // Recuperación / cansancio / sueño / agujetas
  if (/(cansado|fatiga|sueño|dormir|descanso|agujetas|recuper|tired|fatigue|sleep|rest|sore|recovery|deload)/.test(q)) {
    return es
      ? "Si llegas muy fatigado o dormiste poco, mantén el hábito pero haz un ajuste inteligente: reduce 1 serie por ejercicio y quédate en RPE 7–7.5. Dormir 7–8 horas e hidratarte bien acelera mucho más la hipertrofia que forzar series basura."
      : "If you're beat up or short on sleep, keep the habit alive with a smart adjustment: trim 1 set per exercise and cap effort at RPE 7–7.5. Quality sleep (7–8 h) and hydration drive more growth than grinding junk volume.";
  }

  // Ejercicios / pierna / pecho / espalda / brazo / core / rutina / sustitución
  if (/(sentadilla|squat|pecho|bench|banca|espalda|remo|jalon|jalón|peso muerto|deadlift|pierna|gluteo|glúteo|biceps|bíceps|triceps|tríceps|hombro|core|abs|rutina|cambiar|sustituir|swap|routine|workout|leg|chest|arm)/.test(q)) {
    return es
      ? "Gran enfoque. En ejercicios compuestos controla la bajada en 2–3 segundos, haz una pausa firme en el punto más estirado y empuja explosivo sin perder postura. Si quieres cambiar un ejercicio por falta de máquina, dime cuál es y te doy la mejor alternativa."
      : "Solid focus. On main lifts, control the eccentric for 2–3 seconds, stay tight at the bottom, and drive explosively without losing bracing. If you need a swap for a busy machine, tell me the exercise and I'll give you the best substitute.";
  }

  // Respuesta contextual general (nunca genérica sin sentido)
  const volNote =
    weeklyVolume && weeklyVolume > 0
      ? es
        ? ` Llevas ${weeklyVolume.toLocaleString()} lb movidas esta semana, buen ritmo.`
        : ` You've moved ${weeklyVolume.toLocaleString()} lb this week — solid momentum.`
      : "";

  return es
    ? `Te escucho.${volNote} Si me cuentas qué ejercicio estás haciendo o cuál es tu objetivo hoy (fuerza, hipertrofia, técnica o ajuste de carga), te doy una recomendación concreta paso a paso.`
    : `Got you.${volNote} Tell me which lift you're working on or your goal today (strength, hypertrophy, form cue, or load adjustment) and I'll give you a concrete step-by-step plan.`;
}

export async function askCoachSam({
  userMessage,
  history,
  language,
  weeklyVolume,
}: AskCoachParams): Promise<string> {
  const es = language === "es";

  if (!GEMINI_API_KEY) {
    return buildSmartOfflineReply(userMessage, es, weeklyVolume);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

    const recentTurns = history
      .slice(-8)
      .map((m) => `${m.sender === "user" ? "Athlete" : "Coach Sam"}: ${m.text}`)
      .join("\n");

    const systemInstruction = es
      ? `Eres Coach Sam, entrenador principal de fuerza e hipertrofia de Evolvy (estilo Ladder). Responde SIEMPRE en español, de forma directa, motivadora, clara y práctica (máximo 3-4 frases cortas, sin listas interminables ni relleno). Responde específicamente a lo que pregunta el usuario. Contexto del atleta: volumen semanal registrado = ${weeklyVolume ?? 0} lb.`
      : `You are Coach Sam, Evolvy's head strength & hypertrophy coach (Ladder-style). ALWAYS reply in clear, motivating, direct English (max 3-4 concise sentences, no fluff). Answer specifically what the athlete asked. Athlete context: weekly logged volume = ${weeklyVolume ?? 0} lb.`;

    const prompt = recentTurns
      ? `Conversation so far:\n${recentTurns}\n\nAthlete: ${userMessage}\nCoach Sam:`
      : `Athlete: ${userMessage}\nCoach Sam:`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        maxOutputTokens: 220,
      },
    });

    const reply = response.text?.trim();
    if (reply) return reply;
  } catch (err) {
    console.warn("[CoachAI] Gemini request failed, using offline coach fallback:", err);
  }

  return buildSmartOfflineReply(userMessage, es, weeklyVolume);
}
