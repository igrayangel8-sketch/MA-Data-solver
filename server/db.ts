import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, budgetRequests, notifications, emailLogs, blogPosts, testimonials, InsertBudgetRequest, InsertNotification, InsertEmailLog, InsertBlogPost, InsertTestimonial } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Budget Requests
export async function createBudgetRequest(data: InsertBudgetRequest) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(budgetRequests).values(data);
}

export async function getBudgetRequests() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(budgetRequests);
}

// Notifications
export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(notifications).values(data);
}

export async function getNotifications(userId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (userId) {
    return db.select().from(notifications).where(eq(notifications.userId, userId));
  }
  return db.select().from(notifications);
}

// Email Logs
export async function logEmail(data: InsertEmailLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(emailLogs).values(data);
}

// Blog Posts
export async function getBlogPosts(onlyPublished = true) {
  const db = await getDb();
  if (!db) {
    return [
      {
        id: 1,
        title: "Como a Análise de Dados pode transformar seu pequeno negócio",
        slug: "analise-dados-pequeno-negocio",
        content: "A análise de dados não é mais um luxo exclusivo de grandes corporações. Para o pequeno empreendedor, ela é a bússola que separa o 'acho que vai dar certo' do 'sei que vai dar certo'.\n\nO primeiro passo para transformar seu negócio através dos dados é a centralização das informações. Muitos empresários perdem dinheiro simplesmente por não saberem de onde vêm seus clientes mais lucrativos. Comece registrando não apenas o valor da venda, mas o canal de origem (Instagram, indicação, tráfego pago) e o perfil do produto adquirido.\n\nCom esses dados em mãos, você pode realizar a Análise de Pareto: identifique quais são os 20% de seus produtos ou serviços que geram 80% do seu faturamento. Muitas vezes, pequenos negócios gastam energia tentando vender itens de baixa margem, enquanto o verdadeiro lucro está em nichos específicos que os dados revelam.\n\nAlém disso, a análise de dados permite a previsibilidade financeira. Ao observar o histórico de vendas, você consegue antecipar períodos de baixa e planejar promoções estratégicas ou redução de custos operacionais, garantindo que o caixa da empresa permaneça saudável durante todo o ano.",
        excerpt: "Descubra como identificar seus serviços mais lucrativos e fidelizar clientes usando dados simples e acessíveis.",
        published: "true",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        title: "Estratégias de Marketing Digital para crescer de forma sustentável",
        slug: "marketing-digital-sustentavel",
        content: "Crescer de forma sustentável no digital exige mais do que apenas postar fotos bonitas no Instagram. Exige uma estratégia de funil de vendas bem estruturada que respeite a jornada do seu cliente.\n\nO erro mais comum é focar apenas no 'topo do funil' (atração), esquecendo-se da retenção. Um marketing digital eficiente começa com a definição clara da sua Proposta Única de Valor (PUV). Por que o cliente deve escolher você e não o concorrente que cobra mais barato? Sua comunicação deve bater nessa tecla em todos os pontos de contato.\n\nInvista em conteúdo educativo. Se você vende serviços, ensine seu público a identificar problemas que eles nem sabiam que tinham. Isso gera autoridade e diminui a resistência no momento da venda. No tráfego pago, a regra de ouro é o teste constante: nunca coloque todo o seu orçamento em um único anúncio. Teste diferentes públicos, criativos e chamadas para ação (CTAs) até encontrar a combinação que traz o menor custo por aquisição (CPA).\n\nLembre-se: o marketing digital é um jogo de longo prazo. A consistência na mensagem e a análise constante das métricas de engajamento e conversão são o que permitirão que seu negócio escale sem perder a essência ou queimar caixa desnecessariamente.",
        excerpt: "O guia essencial para aumentar suas vendas e fortalecer sua marca no ambiente digital.",
        published: "true",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 3,
        title: "O poder da Estratégia na gestão do seu negócio",
        slug: "poder-da-estrategia",
        content: "Estratégia não é um documento estático guardado na gaveta; é a execução diária de escolhas deliberadas. Para um pequeno negócio, ter estratégia significa saber dizer 'não' para oportunidades que não alinham com seu objetivo principal.\n\nUma gestão estratégica começa pelo diagnóstico do ambiente. Quais são as ameaças externas (concorrência, mudanças de mercado) e as suas forças internas? Ao entender isso, você para de reagir aos problemas e começa a antecipá-los. A estratégia permite que você posicione seu negócio como uma solução premium, saindo da guerra de preços que destrói as margens de lucro.\n\nDefina OKRs (Objectives and Key Results) claros. Se o seu objetivo é aumentar o faturamento em 20%, quais são as métricas chave que indicam que você está no caminho certo? Pode ser o número de novos leads por semana ou o aumento do ticket médio por cliente. Sem métricas, a estratégia é apenas um desejo.\n\nA cultura da empresa também faz parte da estratégia. Mesmo que você seja um 'eu-preendedor', a forma como você organiza seus processos e atende seus clientes reflete sua visão estratégica. Negócios que investem em processos claros e atendimento diferenciado criam uma barreira de entrada para a concorrência que o dinheiro não pode comprar.",
        excerpt: "Entenda por que planejar seus próximos passos é o investimento mais inteligente que você pode fazer.",
        published: "true",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 4,
        title: "Otimizando processos para ganhar tempo e escala",
        slug: "otimizacao-processos",
        content: "Tempo é o recurso mais escasso de qualquer dono de pequeno negócio. Otimizar processos não é apenas sobre tecnologia, é sobre inteligência operacional para que o negócio funcione sem depender 100% da sua presença física em cada detalhe.\n\nComece pelo mapeamento do seu fluxo de trabalho atual. Onde estão os gargalos? Onde as informações se perdem? Muitas vezes, uma simples mudança na forma como um pedido é registrado ou como o estoque é conferido pode economizar horas de trabalho por semana.\n\nA automação é sua maior aliada. Hoje existem ferramentas acessíveis para automatizar desde o agendamento de clientes até o envio de notas fiscais e mensagens de pós-venda. Cada tarefa repetitiva que você automatiza é tempo que você ganha para pensar no crescimento estratégico da empresa.\n\nAlém da tecnologia, a padronização é fundamental. Crie manuais simples (SOPs - Standard Operating Procedures) para as tarefas críticas. Isso garante que a qualidade do serviço seja mantida, independentemente de quem esteja executando a tarefa, e facilita enormemente o treinamento de novos colaboradores quando chegar a hora de expandir sua equipe.",
        excerpt: "Dicas práticas para organizar fluxos de trabalho e aumentar a produtividade da sua equipe.",
        published: "true",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 5,
        title: "Entendendo o ROI: Onde colocar seu dinheiro para render mais",
        slug: "entendendo-roi",
        content: "O Retorno sobre Investimento (ROI) é a métrica suprema da saúde de um negócio. Se você não sabe quanto cada real investido está trazendo de volta, você está navegando no escuro.\n\nPara calcular o ROI de forma eficaz, você precisa considerar todos os custos envolvidos, não apenas o valor direto gasto em um anúncio, por exemplo. Inclua o tempo da equipe, taxas de ferramentas e custos operacionais. A fórmula básica (Ganho - Custo) / Custo deve ser aplicada a cada canal de aquisição de clientes separadamente.\n\nAo entender o ROI, você descobre que, às vezes, o canal que traz mais clientes não é o mais lucrativo. Pode ser que o Instagram traga 100 clientes com ROI de 2, enquanto uma parceria estratégica traga apenas 10 clientes, mas com ROI de 10. A decisão estratégica óbvia seria realocar recursos para onde o retorno é maior.\n\nAlém do ROI financeiro, considere o LTV (Lifetime Value) - o valor que um cliente traz para sua empresa ao longo de todo o tempo que ele permanece com você. Um investimento que parece ter ROI baixo na primeira venda pode ser extremamente lucrativo se o cliente retornar várias vezes. Dados bem analisados permitem que você invista com confiança, sabendo exatamente quanto pode gastar para adquirir um novo cliente mantendo a lucratividade.",
        excerpt: "Aprenda a calcular e interpretar as métricas que realmente importam para o crescimento do seu negócio.",
        published: "true",
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];
  }
  if (onlyPublished) {
    return db.select().from(blogPosts).where(eq(blogPosts.published, "true"));
  }
  return db.select().from(blogPosts);
}

export async function createBlogPost(data: InsertBlogPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(blogPosts).values(data);
}

// Testimonials
export async function getTestimonials(onlyActive = true) {
  const db = await getDb();
  if (!db) {
    return [
      {
        id: 1,
        clientName: "Ana Silva",
        company: "Studio de Beleza Ana",
        content: "A Maria transformou a forma como vejo meu negócio. Meus agendamentos aumentaram 40% no primeiro mês!",
        rating: 5,
        active: "true",
        createdAt: new Date(),
      },
      {
        id: 2,
        clientName: "Ricardo Santos",
        company: "Loja Estilo Urbano",
        content: "Excelente trabalho com tráfego pago. O retorno sobre o investimento foi muito acima do esperado.",
        rating: 5,
        active: "true",
        createdAt: new Date(),
      }
    ];
  }
  if (onlyActive) {
    return db.select().from(testimonials).where(eq(testimonials.active, "true"));
  }
  return db.select().from(testimonials);
}

export async function createTestimonial(data: InsertTestimonial) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(testimonials).values(data);
}
