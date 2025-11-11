/**
 * Rabisc4dor Bot — Venom (versão adaptada para o seu número como ADMIN)
 * Autor: Adaptado para +5511957889233
 *
 * Como usar:
 * - npm install
 * - npm start
 *
 * Atenção: escaneie o QR quando solicitado.
 */

const venom = require('venom-bot');

// === CONFIGURAÇÕES ===
const ADMIN_NUMBER = '5511957889233@c.us'; // seu número para notificações internas (formato do venom)
// Observação: o venom usa o formato "<numero>@c.us" para contatos individuais

// ---------- Configuração de horário ----------
function dentroDoHorario(now = new Date()) {
  const dia = now.getDay(); // 0 domingo ... 6 sábado
  const h = now.getHours();
  const m = now.getMinutes();

  // Segunda a sexta: 08:00 - 18:00
  if (dia >= 1 && dia <= 5) {
    if ((h > 8 && h < 18) || (h === 8 && m >= 0) || (h === 18 && m === 0)) return true;
    return false;
  }

  // Sábado: 09:00 - 15:00
  if (dia === 6) {
    if ((h > 9 && h < 15) || (h === 9 && m >= 0) || (h === 15 && m === 0)) return true;
    return false;
  }

  // Domingo fechado
  return false;
}

// ---------- Estado da conversa ----------
const stateStore = {};
function ensureState(number) {
  if (!stateStore[number]) {
    stateStore[number] = {
      name: null,
      step: "await_name",
      segment: null,
      description: null,
      deadline: null,
      outOfHoursPending: false,
      notifiedOnOpen: false,
      lastInteraction: Date.now(),
    };
  } else {
    stateStore[number].lastInteraction = Date.now();
  }
  return stateStore[number];
}

// ---------- Mensagens ----------
const MESSAGES = {
  welcomeAskName: "👋 Oi! Tudo bem? Aqui é o José Roberto — Rabisc4dor Studio 🎨\\n\\nQue bom ter você por aqui! Antes de começarmos, posso saber seu nome?",
  askSegment: (name) => `Prazer, ${name}! 😄\\nEm qual área posso te ajudar hoje?\\n\\n1️⃣ Design Gráfico (logos, identidade visual, social media)\\n2️⃣ Ilustração (retratos, concept art, digital art)\\n3️⃣ Personalizados (camisetas, canecas, adesivos, quadros)\\n\\nResponda com o número da opção.`,
  askDescriptionDesigner: "✍️ Ótimo — Design Gráfico! Me conta um pouco sobre o projeto (logo, identidade, posts, capa etc). Você pode enviar referências também.",
  askDescriptionIllustration: "🎨 Perfeito — Ilustração! Me descreva a ideia: retrato, produto, conceitual? Envie links ou imagens de referência se tiver.",
  askDescriptionPersonalized: "🛍️ Legal — Personalizados! Qual produto você quer (camisa, caneca, sticker, quadro)? Envie a ideia ou referência da arte.",
  askDeadline: (name) => `⏱️ Obrigado, ${name}! Antes de eu preparar a proposta, você tem algum prazo específico pra esse projeto? (ex.: "em uma semana", "até o fim do mês" ou "sem pressa")`,
  confirmSummary: (s) => `Aqui está o resumo do seu pedido:\\n\\n• Serviço: ${s.segmentLabel}\\n• Descrição: ${s.description}\\n• Prazo desejado: ${s.deadline}\\n\\nQuer que eu envie o orçamento com valores e prazos? Responda "sim" para eu prosseguir ou "não" para ajustar.`,
  outsideHours: (name) => `🕓 Olá ${name || "amigo(a)"}!\\nNo momento estamos fora do horário de atendimento. Mas fique tranquilo(a) — assim que voltarmos, retomarei seu atendimento.\\n\\n📅 Horários:\\nSegunda a Sexta — 08:00 às 18:00\\nSábado — 09:00 às 15:00\\nDomingo — Fechado 🖤`,
  reopenedGreeting: (name) => `👋 Bom dia, ${name || "amigo(a)"}! Voltamos ao atendimento — quer retomar seu pedido agora?`,
  followUp: (name) => `Oi ${name || ""}! 👋 Só passando pra ver se ainda quer seguir com o projeto.`,
};

function segmentLabel(key) {
  if (key === "designer") return "Design Gráfico";
  if (key === "illustration") return "Ilustração";
  if (key === "personalized") return "Personalizados";
  return "Outro";
}

// ---------- Bot principal ----------
venom
  .create({
    session: "rabisc4dor-session",
    multidevice: true,
    // você pode adicionar outras opções do venom aqui se quiser
  })
  .then((client) => start(client))
  .catch((err) => console.error('Erro ao iniciar venom:', err));

function start(client) {
  console.log("🚀 Rabisc4dor Bot iniciado (Venom)!");

  client.onMessage(async (message) => {
    try {
      if (message.isGroupMsg) return; // ignora grupos
      const from = message.from; // ex: '5511999999999@c.us'
      const body = (message.body || "").trim();
      const nmsg = body.toLowerCase();
      const state = ensureState(from);

      // Fora do horário: registra pendência e responde ausência
      if (!dentroDoHorario()) {
        state.outOfHoursPending = true;
        state.notifiedOnOpen = false;
        await client.sendText(from, MESSAGES.outsideHours(state.name));
        return;
      }

      // Se foi marcado pendente e não notificado, manda saudação de reabertura
      if (state.outOfHoursPending && !state.notifiedOnOpen) {
        await client.sendText(from, MESSAGES.reopenedGreeting(state.name));
        state.outOfHoursPending = false;
        state.notifiedOnOpen = true;
      }

      switch (state.step) {
        case "await_name":
          state.name = body || "amigo(a)";
          state.step = "await_segment";
          await client.sendText(from, MESSAGES.askSegment(state.name));
          break;

        case "await_segment":
          if (nmsg === "1" || nmsg.includes("design")) {
            state.segment = "designer";
            state.step = "await_description";
            await client.sendText(from, MESSAGES.askDescriptionDesigner);
          } else if (nmsg === "2" || nmsg.includes("ilustr")) {
            state.segment = "illustration";
            state.step = "await_description";
            await client.sendText(from, MESSAGES.askDescriptionIllustration);
          } else if (nmsg === "3" || nmsg.includes("personal")) {
            state.segment = "personalized";
            state.step = "await_description";
            await client.sendText(from, MESSAGES.askDescriptionPersonalized);
          } else {
            await client.sendText(from, 'Desculpe, não entendi. Responda com 1️⃣, 2️⃣ ou 3️⃣ (ou escreva a área).');
          }
          break;

        case "await_description":
          state.description = body;
          state.step = "await_deadline";
          await client.sendText(from, MESSAGES.askDeadline(state.name));
          break;

        case "await_deadline":
          state.deadline = body;
          state.step = "await_confirm";
          const summary = {
            segmentLabel: segmentLabel(state.segment),
            description: state.description,
            deadline: state.deadline,
          };
          await client.sendText(from, MESSAGES.confirmSummary(summary));
          break;

        case "await_confirm":
          if (["sim", "s"].includes(nmsg)) {
            state.step = "done";
            await client.sendText(from, `Perfeito, ${state.name}! Vou preparar o orçamento e te envio em breve. 💌`);

            // Notifica o ADMIN_NUMBER com o resumo do pedido
            const notifyText = `🔔 Novo pedido recebido!\\n\\n• Cliente: ${state.name}\\n• Número: ${from}\\n• Serviço: ${segmentLabel(state.segment)}\\n• Descrição: ${state.description}\\n• Prazo: ${state.deadline}`;
            try {
              await client.sendText(ADMIN_NUMBER, notifyText);
              console.log(`[NOTIF] Enviado para admin ${ADMIN_NUMBER}`);
            } catch (e) {
              console.error('[NOTIF] Falha ao notificar admin:', e);
            }

          } else if (["nao", "não", "n"].includes(nmsg)) {
            state.step = "await_description";
            await client.sendText(from, "Sem problemas — me diz o que você quer ajustar na descrição ou no serviço.");
          } else {
            await client.sendText(from, 'Responda "sim" para eu enviar o orçamento ou "não" para ajustar os detalhes. 😊');
          }
          break;

        case "done":
          if (nmsg.includes("novo projeto")) {
            state.step = "await_name";
            state.name = null;
            state.segment = null;
            state.description = null;
            state.deadline = null;
            await client.sendText(from, MESSAGES.welcomeAskName);
          } else {
            await client.sendText(from, "Se quiser iniciar um novo projeto, diga 'novo projeto' ou descreva o que deseja. 🙂");
          }
          break;

        default:
          state.step = "await_name";
          await client.sendText(from, MESSAGES.welcomeAskName);
          break;
      }
    } catch (err) {
      console.error('Erro no onMessage:', err);
    }
  });

  // Job para detectar abertura de horário e notificar pendentes
  let lastOpenState = dentroDoHorario();
  setInterval(async () => {
    const nowOpen = dentroDoHorario();
    if (!lastOpenState && nowOpen) {
      console.log("[SCHEDULER] Horário aberto — notificando pendentes...");
      for (const num of Object.keys(stateStore)) {
        const s = stateStore[num];
        if (s.outOfHoursPending && !s.notifiedOnOpen) {
          try {
            await client.sendText(num, MESSAGES.reopenedGreeting(s.name));
            s.outOfHoursPending = false;
            s.notifiedOnOpen = true;
          } catch (err) {
            console.error('Erro ao notificar pendente', num, err);
          }
        }
      }
    }
    lastOpenState = nowOpen;

    // limpeza ocasional de estados inativos (>30 dias)
    const THIRTY_DAYS = 1000 * 60 * 60 * 24 * 30;
    const now = Date.now();
    for (const num of Object.keys(stateStore)) {
      if (now - stateStore[num].lastInteraction > THIRTY_DAYS) {
        delete stateStore[num];
      }
    }
  }, 60 * 1000); // checa a cada 60s
}
