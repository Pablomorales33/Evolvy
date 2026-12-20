import { GoogleGenAI } from "@google/genai";

export interface CoachChatMessage {
  id: string;
  sender: "coach" | "user" | "partner";
  text: string;
  time: string;
}

export interface CoachAthleteContext {
  userName?: string;
  experienceLevel?: string;
  goal?: string;
  readinessScore?: number;
  streakDays?: number;
  weeklyCompleted?: number;
  weeklyTarget?: number;
  weeklyVolume?: number;
  unit?: string;
  activeWorkoutTitle?: string;
  activeExercises?: string[];
  primedMuscles?: string[];
  fatiguedMuscles?: string[];
}

interface AskCoachParams {
  userMessage: string;
  history: CoachChatMessage[];
  language: "es" | "en";
  weeklyVolume?: number;
  context?: CoachAthleteContext;
}

const GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();

function buildSmartOfflineReply(
  userMessage: string,
  es: boolean,
  weeklyVolume?: number,
  ctx?: CoachAthleteContext
): string {
  const q = userMessage.toLowerCase().trim();
  const name = ctx?.userName?.trim() ? ctx.userName.split(" ")[0] : "";
  const greetingName = name ? ` ${name}` : "";
  const primed = ctx?.primedMuscles?.slice(0, 3) || [];
  const fatigued = ctx?.fatiguedMuscles?.slice(0, 2) || [];
  const workoutTitle = ctx?.activeWorkoutTitle;
  const exercises = ctx?.activeExercises?.slice(0, 4) || [];
  const readiness = ctx?.readinessScore;

  // Saludos
  if (/^(hi|hello|hey|hola|buenas|buenos dias|buenos días|buenas tardes|buenas noches|que tal|qué tal|sup|yo)\b/.test(q)) {
    const workoutHint = workoutTitle
      ? es
        ? ` Hoy tienes en cola "${workoutTitle}".`
        : ` You have "${workoutTitle}" queued up today.`
      : "";
    return es
      ? `¡Qué pasa${greetingName}! Aquí Coach Sam listo para entrenar.${workoutHint} ¿Qué necesitas ajustar hoy: peso, técnica, rutina o recuperación?`
      : `Hey${greetingName}! Coach Sam here and ready to roll.${workoutHint} What do you want to dial in today: weight, form, routine, or recovery?`;
  }

  // Qué entrenar hoy / rutina / músculos / recuperación / readiness
  if (/(entrenar hoy|toca hoy|rutina|ejercicios|recuper|listo|readiness|musculo|músculo|train today|what should i train|workout today|ready|muscle|split)/.test(q)) {
    const parts: string[] = [];
    if (typeof readiness === "number") {
      parts.push(
        es
          ? `Tu nivel de recuperación (Readiness) está al ${readiness}%.`
          : `Your Readiness score is at ${readiness}%.`
      );
    }
    if (primed.length > 0) {
      parts.push(
        es
          ? `Tus grupos más frescos para apretar fuerte hoy son: ${primed.join(", ")}.`
          : `Your freshest muscle groups to push hard today are: ${primed.join(", ")}.`
      );
    }
    if (fatigued.length > 0) {
      parts.push(
        es
          ? `Dales margen a ${fatigued.join(" y ")} porque aún están fatigados.`
          : `Go lighter on ${fatigued.join(" and ")} since they're still fatigued.`
      );
    }
    if (workoutTitle && exercises.length > 0) {
      parts.push(
        es
          ? `En tu sesión "${workoutTitle}" arrancas con ${exercises.slice(0, 2).join(" y ")}.`
          : `In "${workoutTitle}", you're starting with ${exercises.slice(0, 2).join(" and ")}.`
      );
    }
    if (parts.length > 0) return parts.join(" ");
  }

  // Dolor / molestias / lesión
  if (/(dolor|duele|molestia|lesion|lesión|hombro|rodilla|espalda|lumbar|codo|muñeca|pain|hurt|ache|shoulder|knee|back|elbow|wrist|injury)/.test(q)) {
    return es
      ? "Buen aviso — nunca fuerces un dolor agudo. Baja la carga un 20–30%, controla el rango de movimiento sin dolor o cambia a una variante más estable (por ejemplo, máquina o mancuernas). Si el dolor persiste fuera del gym, descansa la zona y consúltalo con un fisioterapeuta."
      : "Good call flagging that — never push through sharp pain. Drop the load by 20–30%, stick to a pain-free range of motion, or swap to a more stable machine/dumbbell variation. If it lingers outside the gym, rest it and get it checked by a physio.";
  }

  // Peso / sobrecarga progresiva / RPE / repeticiones
  if (/(peso|subir|carga|rpe|reps|repeticiones|estancado|plateau|pr|record|récord|load|weight|overload|heavy|cuanto|cuánto)/.test(q)) {
    const unitLabel = (ctx?.unit || "LBS").toLowerCase();
    return es
      ? `Para progresar sin quemarte: si completas todas tus series en el tope del rango con RPE 8 o menos, sube entre 2.5% y 5% en la siguiente sesión (2.5–5 ${unitLabel} en tren superior, 5–10 ${unitLabel} en pierna). Prioriza técnica limpia y 2–3 min de descanso en básicos.`
      : `To progress without burning out: once you hit the top of your rep range at RPE 8 or lower, add 2.5–5% next session (2.5–5 ${unitLabel} upper body, 5–10 ${unitLabel} lower body). Keep reps crisp and rest 2–3 minutes on heavy compounds.`;
  }

  // Nutrición / proteína / creatina / calorías / definición / volumen
  if (/(proteina|proteína|comida|dieta|comer|creatina|calorias|calorías|definir|volumen|bajar de peso|grasa|protein|nutrition|diet|eat|creatine|calories|cut|bulk|fat)/.test(q)) {
    return es
      ? "Regla simple y efectiva: apunta a 1.6–2.2 g de proteína por kg de peso al día, 3–5 g de creatina monohidrato diarios y una comida con carbohidratos 60–90 min antes de entrenar para rendir fuerte en tus series pesadas."
      : "Simple, proven baseline: aim for 0.7–1.0 g of protein per lb of bodyweight daily, 3–5 g of creatine monohydrate per day, and a solid carb + protein meal 60–90 min before lifting to fuel heavy sets.";
  }

  // Recuperación / cansancio / sueño / agujetas
  if (/(cansado|fatiga|sueño|dormir|descanso|agujetas|tired|fatigue|sleep|rest|sore|deload)/.test(q)) {
    return es
      ? "Si llegas muy fatigado o dormiste poco, mantén el hábito pero haz un ajuste inteligente: reduce 1 serie por ejercicio y quédate en RPE 7–7.5. Dormir 7–8 horas e hidratarte bien acelera mucho más la hipertrofia que forzar series basura."
      : "If you're beat up or short on sleep, keep the habit alive with a smart adjustment: trim 1 set per exercise and cap effort at RPE 7–7.5. Quality sleep (7–8 h) and hydration drive more growth than grinding junk volume.";
  }

  // Ejercicios / pierna / pecho / espalda / brazo / core / sustitución
  if (/(sentadilla|squat|pecho|bench|banca|espalda|remo|jalon|jalón|peso muerto|deadlift|pierna|gluteo|glúteo|biceps|bíceps|triceps|tríceps|hombro|core|abs|cambiar|sustituir|swap|leg|chest|arm)/.test(q)) {
    return es
      ? "Buen enfoque. En ejercicios compuestos controla la bajada en 2–3 segundos, haz una pausa firme en el punto más estirado y empuja explosivo sin perder postura. Si quieres sustituir un ejercicio concreto porque está ocupada la máquina, dime cuál es y te doy la alternativa exacta."
      : "Solid focus. On main lifts, control the eccentric for 2–3 seconds, stay tight at the bottom, and drive explosively without losing bracing. If you need a swap for a busy machine, tell me the exact exercise and I'll give you the best substitute.";
  }

  const vol = ctx?.weeklyVolume ?? weeklyVolume ?? 0;
  const volNote =
    vol > 0
      ? es
        ? ` Llevas ${vol.toLocaleString()} ${ctx?.unit || "lb"} movidas esta semana`
        : ` You've moved ${vol.toLocaleString()} ${ctx?.unit || "lb"} this week`
      : "";

  return es
    ? `Te leo${greetingName}.${volNote ? volNote + "." : ""} Cuéntame qué ejercicio tienes delante o qué duda concreta tienes (peso, técnica, cambio de ejercicio o recuperación) y te doy la indicación exacta.`
    : `Got you${greetingName}.${volNote ? volNote + "." : ""} Tell me which exercise you're on or your specific question (weight, form, exercise swap, or recovery) and I'll give you exact coaching.`;
}

function formatContextBlock(ctx?: CoachAthleteContext, weeklyVolume?: number): string {
  if (!ctx) return `Weekly volume: ${weeklyVolume ?? 0} lb.`;
  return [
    `Athlete: ${ctx.userName || "Athlete"} (${ctx.experienceLevel || "Intermediate"}, goal: ${ctx.goal || "hypertrophy"}, unit: ${ctx.unit || "LBS"})`,
    `Readiness: ${ctx.readinessScore ?? "N/A"}% | Streak: ${ctx.streakDays ?? 0} days | Weekly workouts: ${ctx.weeklyCompleted ?? 0}/${ctx.weeklyTarget ?? 4} | Weekly volume: ${ctx.weeklyVolume ?? weeklyVolume ?? 0} ${ctx.unit || "lb"}`,
    ctx.activeWorkoutTitle ? `Active workout: ${ctx.activeWorkoutTitle}` : "",
    ctx.activeExercises?.length ? `Today's exercises: ${ctx.activeExercises.join(", ")}` : "",
    ctx.primedMuscles?.length ? `Recovered/primed muscles: ${ctx.primedMuscles.join(", ")}` : "",
    ctx.fatiguedMuscles?.length ? `Fatigued muscles: ${ctx.fatiguedMuscles.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function askCoachSam({
  userMessage,
  history,
  language,
  weeklyVolume,
  context,
}: AskCoachParams): Promise<string> {
  const es = language === "es";

  if (!GEMINI_API_KEY) {
    return buildSmartOfflineReply(userMessage, es, weeklyVolume, context);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

    const recentTurns = history
      .slice(-8)
      .map((m) => `${m.sender === "user" ? "Athlete" : "Coach Sam"}: ${m.text}`)
      .join("\n");

    const athleteContext = formatContextBlock(context, weeklyVolume);

    const systemInstruction = es
      ? `Eres Coach Sam, entrenador personal experto en fuerza, hipertrofia y recuperación de Evolvy. Responde SIEMPRE en español, de forma directa, natural, cercana y práctica (máximo 3-4 frases claras, sin relleno ni listas largas). Responde exactamente a lo que pregunta el usuario usando su contexto real si aporta valor:\n${athleteContext}`
      : `You are Coach Sam, Evolvy's expert strength, hypertrophy, and recovery coach. ALWAYS reply in clear, natural, practical English (max 3-4 concise sentences, no fluff). Answer specifically what the athlete asked, using their live training context when relevant:\n${athleteContext}`;

    const prompt = recentTurns
      ? `Conversation so far:\n${recentTurns}\n\nAthlete: ${userMessage}\nCoach Sam:`
      : `Athlete: ${userMessage}\nCoach Sam:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        maxOutputTokens: 260,
      },
    });

    const reply = response.text?.trim();
    if (reply) return reply;
  } catch (err) {
    console.warn("[CoachAI] Gemini request failed, using offline coach fallback:", err);
  }

  return buildSmartOfflineReply(userMessage, es, weeklyVolume, context);
}
