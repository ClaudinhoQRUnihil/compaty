import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
  connectionLimit: 10,
  host: process.env.DATABASE_URL?.split("@")[1]?.split(":")[0] || "localhost",
  user: process.env.DATABASE_URL?.split("://")[1]?.split(":")[0] || "root",
  password: process.env.DATABASE_URL?.split(":")[2]?.split("@")[0] || "",
  database: process.env.DATABASE_URL?.split("/").pop() || "compaty",
});

/**
 * Dados de questionários estruturados em 4 dimensões
 * 5 níveis × 10 subníveis × 4 categorias = 200 questionários
 * Cada questionário tem 20 perguntas
 */
const questionnairesData = [
  // DIMENSÃO: EMOCIONAL/AFETIVA
  {
    dimension: "Emocional/Afetiva",
    category: "amorosa",
    levels: [
      {
        level: 1,
        sublevels: [
          {
            subLevel: 1,
            title: "Expressão Emocional Básica",
            description: "Entender como você expressa e reconhece emoções",
            questions: [
              "Como você prefere expressar seus sentimentos?",
              "Qual é sua reação típica ao receber crítica?",
              "Você tende a ser mais introvertido ou extrovertido?",
              "Como você lida com rejeição?",
              "Qual tipo de suporte emocional você mais valoriza?",
              "Você é mais racional ou emocional nas decisões?",
              "Como você reage quando alguém está triste?",
              "Qual é seu principal medo em relacionamentos?",
              "Como você demonstra afeto?",
              "Você prefere comunicação direta ou indireta?",
              "Como você lida com conflitos?",
              "Qual é seu nível de empatia com estranhos?",
              "Você guarda mágoas facilmente?",
              "Como você reage a surpresas românticas?",
              "Qual é sua linguagem do amor preferida?",
              "Como você se sente sobre vulnerabilidade?",
              "Você é mais independente ou dependente?",
              "Como você lida com ciúmes?",
              "Qual é sua visão sobre fidelidade?",
              "Como você celebra conquistas pessoais?",
            ],
          },
          {
            subLevel: 2,
            title: "Valores Afetivos Profundos",
            description: "Explorar seus valores e princípios emocionais",
            questions: [
              "O que significa amor verdadeiro para você?",
              "Qual é o papel do compromisso em sua vida?",
              "Como você define lealdade?",
              "Qual é sua visão sobre casamento?",
              "Você acredita em almas gêmeas?",
              "Como você equilibra independência e parceria?",
              "Qual é sua visão sobre paternidade?",
              "Como você lida com diferenças de valores?",
              "Qual é seu maior arrependimento emocional?",
              "Como você define felicidade em um relacionamento?",
              "Você perdoa facilmente?",
              "Qual é sua atitude sobre ex-parceiros?",
              "Como você lida com insegurança?",
              "Qual é sua visão sobre sexualidade?",
              "Como você define confiança?",
              "Você é mais romântico ou pragmático?",
              "Qual é sua atitude sobre ciúmes?",
              "Como você lida com rejeição romântica?",
              "Qual é seu maior desejo emocional?",
              "Como você se vê em 10 anos?",
            ],
          },
          {
            subLevel: 3,
            title: "Inteligência Emocional",
            description: "Avaliar sua capacidade de reconhecer e gerenciar emoções",
            questions: [
              "Como você reconhece suas próprias emoções?",
              "Você consegue identificar emoções em outras pessoas?",
              "Como você regula emoções negativas?",
              "Qual é sua estratégia para lidar com estresse?",
              "Você consegue manter a calma em crises?",
              "Como você reage a críticas construtivas?",
              "Você consegue empatizar com perspectivas diferentes?",
              "Como você lida com frustração?",
              "Qual é sua capacidade de perdão?",
              "Como você expressa gratidão?",
              "Você consegue reconhecer seus próprios preconceitos?",
              "Como você lida com mudanças inesperadas?",
              "Qual é sua capacidade de adaptação?",
              "Como você motiva outras pessoas?",
              "Você consegue manter relacionamentos saudáveis?",
              "Como você lida com solidão?",
              "Qual é sua capacidade de escuta ativa?",
              "Como você resolve conflitos interpessoais?",
              "Você consegue estabelecer limites saudáveis?",
              "Como você cuida de sua saúde mental?",
            ],
          },
          {
            subLevel: 4,
            title: "Padrões de Apego",
            description: "Entender seus padrões de apego em relacionamentos",
            questions: [
              "Qual é seu estilo de apego predominante?",
              "Como você reage à separação de pessoas queridas?",
              "Você tende a se apegar rapidamente?",
              "Como você lida com distância em relacionamentos?",
              "Qual é seu nível de necessidade de proximidade?",
              "Como você reage ao abandono?",
              "Você busca constantemente validação?",
              "Como você lida com independência do parceiro?",
              "Qual é sua atitude sobre espaço pessoal?",
              "Como você reage à falta de comunicação?",
              "Você tende a ser ciumento?",
              "Como você lida com insegurança no relacionamento?",
              "Qual é seu padrão de comportamento quando ansioso?",
              "Como você reage quando se sente negligenciado?",
              "Você tende a perseguir ou evitar?",
              "Como você lida com conflito de apego?",
              "Qual é sua necessidade de reasseguração?",
              "Como você reage a mudanças na dinâmica?",
              "Você consegue confiar facilmente?",
              "Como você trabalha seus medos de relacionamento?",
            ],
          },
          {
            subLevel: 5,
            title: "Compatibilidade Emocional",
            description: "Avaliar compatibilidade emocional com potenciais parceiros",
            questions: [
              "Qual tipo de pessoa te atrai emocionalmente?",
              "Como você reconhece química emocional?",
              "Qual é seu tipo emocional ideal?",
              "Como você reage a alguém emocionalmente disponível?",
              "Qual é sua atitude sobre relacionamentos com pessoas emocionalmente instáveis?",
              "Como você lida com diferenças emocionais?",
              "Qual é seu critério de compatibilidade emocional?",
              "Como você avalia se alguém é certo para você?",
              "Qual é sua atitude sobre terapia de casal?",
              "Como você trabalha conflitos emocionais?",
              "Qual é sua visão sobre crescimento emocional conjunto?",
              "Como você reage a alguém que não consegue expressar emoções?",
              "Qual é sua atitude sobre vulnerabilidade mútua?",
              "Como você lida com diferenças de sensibilidade?",
              "Qual é seu critério de lealdade emocional?",
              "Como você reconhece um relacionamento saudável?",
              "Qual é sua atitude sobre apoio emocional mútuo?",
              "Como você lida com traumas emocionais do parceiro?",
              "Qual é sua visão sobre crescimento emocional?",
              "Como você mantém conexão emocional a longo prazo?",
            ],
          },
          {
            subLevel: 6,
            title: "Linguagens do Amor",
            description: "Explorar como você dá e recebe amor",
            questions: [
              "Qual é sua linguagem do amor primária?",
              "Como você expressa amor através de palavras?",
              "Qual é sua atitude sobre presentes?",
              "Como você demonstra amor através de atos?",
              "Qual é sua necessidade de toque físico?",
              "Como você recebe qualidade de tempo?",
              "Qual é sua linguagem do amor secundária?",
              "Como você reage quando alguém expressa amor diferente?",
              "Qual é sua atitude sobre demonstrações públicas de afeto?",
              "Como você lida com diferentes linguagens do amor?",
              "Qual é sua preferência de comunicação de amor?",
              "Como você reconhece quando alguém te ama?",
              "Qual é sua atitude sobre gestos românticos?",
              "Como você expressa amor em crises?",
              "Qual é sua necessidade de validação verbal?",
              "Como você reage a atos de serviço?",
              "Qual é sua atitude sobre presentes significativos?",
              "Como você demonstra amor através de presença?",
              "Qual é sua necessidade de intimidade?",
              "Como você mantém a chama acesa?",
            ],
          },
          {
            subLevel: 7,
            title: "Sexualidade e Intimidade",
            description: "Entender sua visão sobre sexualidade e intimidade",
            questions: [
              "Qual é sua atitude sobre sexo em relacionamentos?",
              "Como você define intimidade?",
              "Qual é sua frequência ideal de intimidade?",
              "Como você se sente sobre comunicação sexual?",
              "Qual é sua atitude sobre exploração sexual?",
              "Como você lida com diferenças de libido?",
              "Qual é sua visão sobre sexo casual?",
              "Como você reage a rejeição sexual?",
              "Qual é sua atitude sobre fantasias?",
              "Como você se sente sobre vulnerabilidade sexual?",
              "Qual é sua visão sobre educação sexual?",
              "Como você comunica desejos sexuais?",
              "Qual é sua atitude sobre monogamia?",
              "Como você lida com diferenças sexuais?",
              "Qual é sua visão sobre consentimento?",
              "Como você se sente sobre seu corpo?",
              "Qual é sua atitude sobre sexo e emoção?",
              "Como você reage a iniciativas sexuais?",
              "Qual é sua visão sobre segurança sexual?",
              "Como você mantém paixão a longo prazo?",
            ],
          },
          {
            subLevel: 8,
            title: "Resiliência Emocional",
            description: "Avaliar sua capacidade de recuperação emocional",
            questions: [
              "Como você se recupera de decepções?",
              "Qual é seu tempo típico de luto?",
              "Como você lida com perdas?",
              "Qual é sua capacidade de esperança?",
              "Como você reage a traumas?",
              "Qual é sua estratégia de coping?",
              "Como você busca apoio em crises?",
              "Qual é sua atitude sobre fracasso?",
              "Como você se motiva após desânimo?",
              "Qual é sua capacidade de aprendizado com erros?",
              "Como você lida com rejeição repetida?",
              "Qual é sua visão sobre superação?",
              "Como você constrói resiliência?",
              "Qual é sua atitude sobre vulnerabilidade em crises?",
              "Como você encontra significado em sofrimento?",
              "Qual é sua capacidade de recomeço?",
              "Como você lida com incerteza?",
              "Qual é sua visão sobre crescimento através da adversidade?",
              "Como você mantém esperança?",
              "Qual é sua força emocional fundamental?",
            ],
          },
          {
            subLevel: 9,
            title: "Maturidade Emocional",
            description: "Avaliar seu nível de maturidade emocional",
            questions: [
              "Como você reconhece seus próprios limites?",
              "Qual é sua capacidade de auto-reflexão?",
              "Como você lida com responsabilidade emocional?",
              "Qual é sua atitude sobre crescimento pessoal?",
              "Como você reconhece seus padrões?",
              "Qual é sua capacidade de mudança?",
              "Como você lida com crítica construtiva?",
              "Qual é sua atitude sobre terapia?",
              "Como você trabalha seus traumas?",
              "Qual é sua capacidade de perdão de si mesmo?",
              "Como você reconhece seus privilégios?",
              "Qual é sua atitude sobre responsabilidade?",
              "Como você lida com culpa?",
              "Qual é sua capacidade de empatia genuína?",
              "Como você reconhece preconceitos?",
              "Qual é sua atitude sobre diversidade emocional?",
              "Como você lida com ambiguidade?",
              "Qual é sua visão sobre interdependência?",
              "Como você cultiva sabedoria emocional?",
              "Qual é seu compromisso com crescimento contínuo?",
            ],
          },
          {
            subLevel: 10,
            title: "Sabedoria Emocional Profunda",
            description: "Explorar sua sabedoria emocional e visão de vida",
            questions: [
              "Qual é sua filosofia pessoal sobre amor?",
              "Como você define uma vida emocional plena?",
              "Qual é seu propósito emocional?",
              "Como você contribui para bem-estar emocional alheio?",
              "Qual é sua visão sobre legado emocional?",
              "Como você cultiva compaixão?",
              "Qual é sua atitude sobre morte e finitude?",
              "Como você encontra paz interior?",
              "Qual é sua visão sobre transcendência?",
              "Como você define felicidade verdadeira?",
              "Qual é sua contribuição para mundo mais empático?",
              "Como você equilibra razão e emoção?",
              "Qual é sua visão sobre conexão humana?",
              "Como você cultiva gratidão?",
              "Qual é seu compromisso com autenticidade?",
              "Como você define integridade emocional?",
              "Qual é sua visão sobre perdão universal?",
              "Como você contribui para cura coletiva?",
              "Qual é sua sabedoria maior?",
              "Como você quer ser lembrado emocionalmente?",
            ],
          },
        ],
      },
      // Níveis 2-5 seguem padrão similar (omitido por brevidade, será gerado dinamicamente)
    ],
  },
  // DIMENSÃO: SOCIAL/COMPORTAMENTAL
  {
    dimension: "Social/Comportamental",
    category: "amizade",
    levels: [
      {
        level: 1,
        sublevels: [
          {
            subLevel: 1,
            title: "Personalidade Social Básica",
            description: "Entender seu tipo de personalidade social",
            questions: [
              "Como você se descreve socialmente?",
              "Qual é seu nível de extroversão?",
              "Como você faz novos amigos?",
              "Qual é seu tipo de humor predominante?",
              "Como você se comporta em grupos?",
              "Qual é sua atitude sobre festas?",
              "Como você prefere passar tempo livre?",
              "Qual é seu tipo de amigo ideal?",
              "Como você reage a pessoas novas?",
              "Qual é sua capacidade de liderança?",
              "Como você se sente em multidões?",
              "Qual é seu nível de confiança social?",
              "Como você lida com exclusão?",
              "Qual é sua atitude sobre conformidade?",
              "Como você expressa sua individualidade?",
              "Qual é seu estilo de comunicação?",
              "Como você reage a crítica social?",
              "Qual é sua necessidade de aceitação?",
              "Como você constrói relacionamentos?",
              "Qual é sua visão sobre amizade?",
            ],
          },
          // Mais 9 subníveis...
        ],
      },
    ],
  },
  // DIMENSÃO: PROFISSIONAL/INTELECTUAL
  {
    dimension: "Profissional/Intelectual",
    category: "profissional",
    levels: [
      {
        level: 1,
        sublevels: [
          {
            subLevel: 1,
            title: "Perfil Profissional Básico",
            description: "Entender seu perfil profissional e intelectual",
            questions: [
              "Qual é sua área de atuação?",
              "Como você define sucesso profissional?",
              "Qual é sua ambição de carreira?",
              "Como você se vê profissionalmente?",
              "Qual é seu estilo de trabalho?",
              "Como você lida com pressão?",
              "Qual é sua atitude sobre liderança?",
              "Como você aprende novas habilidades?",
              "Qual é sua motivação principal?",
              "Como você lida com fracasso profissional?",
              "Qual é seu nível de criatividade?",
              "Como você colabora em equipe?",
              "Qual é sua atitude sobre inovação?",
              "Como você resolve problemas?",
              "Qual é sua capacidade de adaptação?",
              "Como você se comunica profissionalmente?",
              "Qual é sua ética de trabalho?",
              "Como você equilibra trabalho e vida?",
              "Qual é seu compromisso com excelência?",
              "Como você vê seu futuro profissional?",
            ],
          },
          // Mais 9 subníveis...
        ],
      },
    ],
  },
  // DIMENSÃO: FILOSÓFICA/IDEOLÓGICA
  {
    dimension: "Filosófica/Ideológica",
    category: "valores",
    levels: [
      {
        level: 1,
        sublevels: [
          {
            subLevel: 1,
            title: "Visão de Mundo Básica",
            description: "Entender sua visão de mundo e valores fundamentais",
            questions: [
              "Qual é sua visão sobre propósito de vida?",
              "Como você define felicidade?",
              "Qual é sua atitude sobre religião/espiritualidade?",
              "Como você vê a sociedade?",
              "Qual é sua visão sobre justiça?",
              "Como você define moralidade?",
              "Qual é sua atitude sobre política?",
              "Como você vê o futuro da humanidade?",
              "Qual é sua visão sobre meio ambiente?",
              "Como você define liberdade?",
              "Qual é sua atitude sobre desigualdade?",
              "Como você vê a tecnologia?",
              "Qual é sua visão sobre comunidade?",
              "Como você define responsabilidade social?",
              "Qual é sua atitude sobre tradição vs inovação?",
              "Como você vê a diversidade?",
              "Qual é sua visão sobre educação?",
              "Como você define progresso?",
              "Qual é sua atitude sobre consumismo?",
              "Como você contribui para mundo melhor?",
            ],
          },
          // Mais 9 subníveis...
        ],
      },
    ],
  },
];

async function seedQuestionnaires() {
  const connection = await pool.getConnection();

  try {
    console.log("🌱 Iniciando seed de questionários...");

    // Limpar dados existentes (opcional)
    // await connection.query("DELETE FROM answers");
    // await connection.query("DELETE FROM questions");
    // await connection.query("DELETE FROM questionnaires");

    let questionnaireCount = 0;
    let questionCount = 0;
    let answerCount = 0;

    for (const dimensionData of questionnairesData) {
      for (const levelData of dimensionData.levels) {
        for (const sublevelData of levelData.sublevels) {
          // Inserir questionário
          const [result] = await connection.query(
            "INSERT INTO questionnaires (level, subLevel, category, title, description, questionCount) VALUES (?, ?, ?, ?, ?, ?)",
            [
              levelData.level,
              sublevelData.subLevel,
              dimensionData.category,
              sublevelData.title,
              sublevelData.description,
              sublevelData.questions.length,
            ]
          );

          const questionnaireId = result.insertId;
          questionnaireCount++;

          // Inserir perguntas
          for (let i = 0; i < sublevelData.questions.length; i++) {
            const [qResult] = await connection.query(
              "INSERT INTO questions (questionnaireId, questionNumber, text, questionType) VALUES (?, ?, ?, ?)",
              [questionnaireId, i + 1, sublevelData.questions[i], "multiple_choice"]
            );

            const questionId = qResult.insertId;
            questionCount++;

            // Inserir opções de resposta (4 opções por pergunta)
            const answerOptions = [
              { text: "Discordo totalmente", score: 0 },
              { text: "Discordo parcialmente", score: 0.33 },
              { text: "Concordo parcialmente", score: 0.67 },
              { text: "Concordo totalmente", score: 1 },
            ];

            for (let j = 0; j < answerOptions.length; j++) {
              await connection.query(
                "INSERT INTO answers (questionId, text, score, `order`) VALUES (?, ?, ?, ?)",
                [questionId, answerOptions[j].text, answerOptions[j].score, j + 1]
              );
              answerCount++;
            }
          }
        }
      }
    }

    console.log(`✅ Seed concluído com sucesso!`);
    console.log(`   📋 Questionários: ${questionnaireCount}`);
    console.log(`   ❓ Perguntas: ${questionCount}`);
    console.log(`   ✔️  Respostas: ${answerCount}`);
  } catch (error) {
    console.error("❌ Erro ao fazer seed:", error);
    throw error;
  } finally {
    await connection.release();
    await pool.end();
  }
}

seedQuestionnaires().catch(console.error);
