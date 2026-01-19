import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import {
  questionnaires,
  questions,
  answers,
} from "./drizzle/schema.ts";

import { config } from "dotenv";
config();

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

async function seed() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection);

  console.log("🌱 Seeding personal subcategories (Valores, Estilo de Vida, Hábitos)...");

  try {
    // Subcategory 1: Valores (Level 1.2)
    const valoresQuestionnaire = await db.insert(questionnaires).values({
      level: 1,
      subLevel: 2,
      category: "pessoal",
      subcategory: "Valores",
      title: "Questionário de Valores Pessoais",
      description: "Perguntas sobre seus valores, princípios e crenças fundamentais",
    });

    const valoresId = valoresQuestionnaire[0]?.insertId || valoresQuestionnaire.insertId || 1;
    console.log(`✅ Created Valores questionnaire with ID: ${valoresId}`);

    // Subcategory 2: Estilo de Vida (Level 1.3)
    const estiloQuestionnaire = await db.insert(questionnaires).values({
      level: 1,
      subLevel: 3,
      category: "pessoal",
      subcategory: "Estilo de Vida",
      title: "Questionário de Estilo de Vida",
      description: "Perguntas sobre seu estilo de vida, rotina e preferências diárias",
    });

    const estiloId = estiloQuestionnaire[0]?.insertId || estiloQuestionnaire.insertId || 1;
    console.log(`✅ Created Estilo de Vida questionnaire with ID: ${estiloId}`);

    // Subcategory 3: Hábitos (Level 1.4)
    const habitosQuestionnaire = await db.insert(questionnaires).values({
      level: 1,
      subLevel: 4,
      category: "pessoal",
      subcategory: "Hábitos",
      title: "Questionário de Hábitos Pessoais",
      description: "Perguntas sobre seus hábitos diários, saúde e bem-estar",
    });

    const habitosId = habitosQuestionnaire[0]?.insertId || habitosQuestionnaire.insertId || 1;
    console.log(`✅ Created Hábitos questionnaire with ID: ${habitosId}`);

    // Define questions for each subcategory
    const valoresQuestions = [
      {
        number: 1,
        text: "Qual é o valor mais importante para você?",
        type: "multiple_choice",
        answers: [
          { text: "Honestidade", score: 1 },
          { text: "Lealdade", score: 1 },
          { text: "Liberdade", score: 1 },
          { text: "Justiça", score: 1 },
          { text: "Amor", score: 1 },
        ],
      },
      {
        number: 2,
        text: "Você acredita em religião/espiritualidade?",
        type: "multiple_choice",
        answers: [
          { text: "Sim, muito importante", score: 1 },
          { text: "Sim, mas não é central", score: 1 },
          { text: "Não, sou ateu/agnóstico", score: 1 },
          { text: "Prefiro não responder", score: 1 },
        ],
      },
      {
        number: 3,
        text: "Qual é sua posição política?",
        type: "multiple_choice",
        answers: [
          { text: "Esquerda", score: 1 },
          { text: "Centro-esquerda", score: 1 },
          { text: "Centro", score: 1 },
          { text: "Centro-direita", score: 1 },
          { text: "Direita", score: 1 },
          { text: "Apolítico", score: 1 },
        ],
      },
      {
        number: 4,
        text: "Você valoriza a família?",
        type: "multiple_choice",
        answers: [
          { text: "Extremamente importante", score: 1 },
          { text: "Muito importante", score: 1 },
          { text: "Moderadamente importante", score: 1 },
          { text: "Pouco importante", score: 1 },
        ],
      },
      {
        number: 5,
        text: "Como você se sente sobre meio ambiente/sustentabilidade?",
        type: "multiple_choice",
        answers: [
          { text: "Muito preocupado/engajado", score: 1 },
          { text: "Preocupado", score: 1 },
          { text: "Neutro", score: 1 },
          { text: "Pouco preocupado", score: 1 },
        ],
      },
      {
        number: 6,
        text: "Você acredita em igualdade de gênero?",
        type: "multiple_choice",
        answers: [
          { text: "Sim, completamente", score: 1 },
          { text: "Sim, em geral", score: 1 },
          { text: "Parcialmente", score: 1 },
          { text: "Não", score: 1 },
        ],
      },
      {
        number: 7,
        text: "Qual é sua atitude sobre dinheiro/riqueza?",
        type: "multiple_choice",
        answers: [
          { text: "Muito importante", score: 1 },
          { text: "Importante", score: 1 },
          { text: "Moderadamente importante", score: 1 },
          { text: "Pouco importante", score: 1 },
        ],
      },
      {
        number: 8,
        text: "Você valoriza educação/aprendizado contínuo?",
        type: "multiple_choice",
        answers: [
          { text: "Extremamente", score: 1 },
          { text: "Muito", score: 1 },
          { text: "Moderadamente", score: 1 },
          { text: "Pouco", score: 1 },
        ],
      },
      {
        number: 9,
        text: "Como você se sente sobre viagens/exploração?",
        type: "multiple_choice",
        answers: [
          { text: "Adoro viajar", score: 1 },
          { text: "Gosto de viajar", score: 1 },
          { text: "Sou neutro", score: 1 },
          { text: "Prefiro ficar em casa", score: 1 },
        ],
      },
      {
        number: 10,
        text: "Qual é sua visão sobre casamento/compromisso?",
        type: "multiple_choice",
        answers: [
          { text: "Quero casar", score: 1 },
          { text: "Talvez no futuro", score: 1 },
          { text: "Não tenho certeza", score: 1 },
          { text: "Não quero casar", score: 1 },
        ],
      },
      {
        number: 11,
        text: "Você quer ter filhos?",
        type: "multiple_choice",
        answers: [
          { text: "Sim, definitivamente", score: 1 },
          { text: "Sim, talvez", score: 1 },
          { text: "Não tenho certeza", score: 1 },
          { text: "Não quero", score: 1 },
        ],
      },
      {
        number: 12,
        text: "Como você se sente sobre ética/moralidade?",
        type: "multiple_choice",
        answers: [
          { text: "Muito importante", score: 1 },
          { text: "Importante", score: 1 },
          { text: "Moderadamente importante", score: 1 },
          { text: "Pouco importante", score: 1 },
        ],
      },
      {
        number: 13,
        text: "Você valoriza privacidade/independência?",
        type: "multiple_choice",
        answers: [
          { text: "Extremamente", score: 1 },
          { text: "Muito", score: 1 },
          { text: "Moderadamente", score: 1 },
          { text: "Pouco", score: 1 },
        ],
      },
      {
        number: 14,
        text: "Como você se sente sobre arte/cultura?",
        type: "multiple_choice",
        answers: [
          { text: "Muito apaixonado", score: 1 },
          { text: "Gosto", score: 1 },
          { text: "Sou neutro", score: 1 },
          { text: "Não me interessa muito", score: 1 },
        ],
      },
      {
        number: 15,
        text: "Qual é sua atitude sobre risco/aventura?",
        type: "multiple_choice",
        answers: [
          { text: "Adoro riscos", score: 1 },
          { text: "Gosto de riscos moderados", score: 1 },
          { text: "Prefiro segurança", score: 1 },
          { text: "Evito riscos", score: 1 },
        ],
      },
      {
        number: 16,
        text: "Como você se sente sobre comunidade/sociedade?",
        type: "multiple_choice",
        answers: [
          { text: "Muito engajado", score: 1 },
          { text: "Engajado", score: 1 },
          { text: "Neutro", score: 1 },
          { text: "Prefiro isolamento", score: 1 },
        ],
      },
      {
        number: 17,
        text: "Você acredita em justiça social?",
        type: "multiple_choice",
        answers: [
          { text: "Sim, muito", score: 1 },
          { text: "Sim", score: 1 },
          { text: "Parcialmente", score: 1 },
          { text: "Não", score: 1 },
        ],
      },
      {
        number: 18,
        text: "Como você se sente sobre tecnologia?",
        type: "multiple_choice",
        answers: [
          { text: "Adoro tecnologia", score: 1 },
          { text: "Gosto", score: 1 },
          { text: "Sou neutro", score: 1 },
          { text: "Prefiro vida analógica", score: 1 },
        ],
      },
      {
        number: 19,
        text: "Qual é sua visão sobre trabalho/carreira?",
        type: "multiple_choice",
        answers: [
          { text: "Muito importante", score: 1 },
          { text: "Importante", score: 1 },
          { text: "Moderadamente importante", score: 1 },
          { text: "Pouco importante", score: 1 },
        ],
      },
      {
        number: 20,
        text: "Como você se sente sobre mudança/inovação?",
        type: "multiple_choice",
        answers: [
          { text: "Adoro mudança", score: 1 },
          { text: "Gosto de mudança", score: 1 },
          { text: "Prefiro estabilidade", score: 1 },
          { text: "Evito mudança", score: 1 },
        ],
      },
    ];

    const estiloQuestions = [
      {
        number: 1,
        text: "Qual é seu tipo de moradia ideal?",
        type: "multiple_choice",
        answers: [
          { text: "Apartamento urbano", score: 1 },
          { text: "Casa suburbana", score: 1 },
          { text: "Casa rural", score: 1 },
          { text: "Não tenho preferência", score: 1 },
        ],
      },
      {
        number: 2,
        text: "Você é matinal ou noturno?",
        type: "multiple_choice",
        answers: [
          { text: "Muito matinal", score: 1 },
          { text: "Matinal", score: 1 },
          { text: "Noturno", score: 1 },
          { text: "Muito noturno", score: 1 },
        ],
      },
      {
        number: 3,
        text: "Como você prefere passar o fim de semana?",
        type: "multiple_choice",
        answers: [
          { text: "Saindo/festas", score: 1 },
          { text: "Atividades ao ar livre", score: 1 },
          { text: "Em casa relaxando", score: 1 },
          { text: "Trabalhando/produzindo", score: 1 },
        ],
      },
      {
        number: 4,
        text: "Qual é sua relação com exercício/fitness?",
        type: "multiple_choice",
        answers: [
          { text: "Muito ativo", score: 1 },
          { text: "Ativo", score: 1 },
          { text: "Moderadamente ativo", score: 1 },
          { text: "Sedentário", score: 1 },
        ],
      },
      {
        number: 5,
        text: "Como você se sente sobre limpeza/organização?",
        type: "multiple_choice",
        answers: [
          { text: "Obsessivamente organizado", score: 1 },
          { text: "Organizado", score: 1 },
          { text: "Moderadamente organizado", score: 1 },
          { text: "Desorganizado", score: 1 },
        ],
      },
      {
        number: 6,
        text: "Qual é seu estilo de moda?",
        type: "multiple_choice",
        answers: [
          { text: "Casual", score: 1 },
          { text: "Elegante", score: 1 },
          { text: "Alternativo", score: 1 },
          { text: "Esportivo", score: 1 },
          { text: "Misto", score: 1 },
        ],
      },
      {
        number: 7,
        text: "Como você prefere se alimentar?",
        type: "multiple_choice",
        answers: [
          { text: "Cozinho em casa", score: 1 },
          { text: "Misto", score: 1 },
          { text: "Prefiro comer fora", score: 1 },
          { text: "Entrega/comida rápida", score: 1 },
        ],
      },
      {
        number: 8,
        text: "Qual é sua relação com álcool?",
        type: "multiple_choice",
        answers: [
          { text: "Não bebo", score: 1 },
          { text: "Bebo ocasionalmente", score: 1 },
          { text: "Bebo regularmente", score: 1 },
          { text: "Bebo frequentemente", score: 1 },
        ],
      },
      {
        number: 9,
        text: "Como você se sente sobre animais de estimação?",
        type: "multiple_choice",
        answers: [
          { text: "Adoro, tenho vários", score: 1 },
          { text: "Gosto, tenho alguns", score: 1 },
          { text: "Sou neutro", score: 1 },
          { text: "Não gosto", score: 1 },
        ],
      },
      {
        number: 10,
        text: "Qual é seu tipo de música favorita?",
        type: "multiple_choice",
        answers: [
          { text: "Pop/Mainstream", score: 1 },
          { text: "Rock/Metal", score: 1 },
          { text: "Hip-hop/Rap", score: 1 },
          { text: "Eletrônico/Dance", score: 1 },
          { text: "Clássico/Jazz", score: 1 },
          { text: "Variado", score: 1 },
        ],
      },
      {
        number: 11,
        text: "Como você prefere viajar?",
        type: "multiple_choice",
        answers: [
          { text: "Planejado/organizado", score: 1 },
          { text: "Misto", score: 1 },
          { text: "Espontâneo/aventureiro", score: 1 },
          { text: "Não viajo muito", score: 1 },
        ],
      },
      {
        number: 12,
        text: "Qual é sua relação com redes sociais?",
        type: "multiple_choice",
        answers: [
          { text: "Muito ativo", score: 1 },
          { text: "Ativo", score: 1 },
          { text: "Moderadamente ativo", score: 1 },
          { text: "Pouco ativo/não uso", score: 1 },
        ],
      },
      {
        number: 13,
        text: "Como você gasta seu tempo livre?",
        type: "multiple_choice",
        answers: [
          { text: "Hobbies/criatividade", score: 1 },
          { text: "Esportes/exercício", score: 1 },
          { text: "Leitura/aprendizado", score: 1 },
          { text: "Socialização", score: 1 },
          { text: "Relaxamento", score: 1 },
        ],
      },
      {
        number: 14,
        text: "Qual é seu tipo de filme/série favorito?",
        type: "multiple_choice",
        answers: [
          { text: "Ação/Aventura", score: 1 },
          { text: "Drama/Romance", score: 1 },
          { text: "Comédia", score: 1 },
          { text: "Ficção científica/Fantasia", score: 1 },
          { text: "Documentário", score: 1 },
          { text: "Variado", score: 1 },
        ],
      },
      {
        number: 15,
        text: "Como você se sente sobre cozinhar?",
        type: "multiple_choice",
        answers: [
          { text: "Adoro cozinhar", score: 1 },
          { text: "Gosto", score: 1 },
          { text: "É ok", score: 1 },
          { text: "Não gosto", score: 1 },
        ],
      },
      {
        number: 16,
        text: "Qual é seu tipo de livro favorito?",
        type: "multiple_choice",
        answers: [
          { text: "Ficção", score: 1 },
          { text: "Não-ficção", score: 1 },
          { text: "Mistério/Suspense", score: 1 },
          { text: "Desenvolvimento pessoal", score: 1 },
          { text: "Não leio muito", score: 1 },
        ],
      },
      {
        number: 17,
        text: "Como você prefere passar uma noite?",
        type: "multiple_choice",
        answers: [
          { text: "Saindo", score: 1 },
          { text: "Com amigos em casa", score: 1 },
          { text: "Com parceiro/a", score: 1 },
          { text: "Sozinho relaxando", score: 1 },
        ],
      },
      {
        number: 18,
        text: "Qual é sua relação com trabalho remoto?",
        type: "multiple_choice",
        answers: [
          { text: "Prefiro trabalhar de casa", score: 1 },
          { text: "Gosto de trabalhar de casa", score: 1 },
          { text: "Prefiro escritório", score: 1 },
          { text: "Misto é ideal", score: 1 },
        ],
      },
      {
        number: 19,
        text: "Como você se sente sobre compras/consumo?",
        type: "multiple_choice",
        answers: [
          { text: "Adoro comprar", score: 1 },
          { text: "Gosto de comprar", score: 1 },
          { text: "Compro o necessário", score: 1 },
          { text: "Evito comprar", score: 1 },
        ],
      },
      {
        number: 20,
        text: "Qual é seu tipo de férias ideal?",
        type: "multiple_choice",
        answers: [
          { text: "Praia/relaxamento", score: 1 },
          { text: "Montanha/natureza", score: 1 },
          { text: "Cidade/cultura", score: 1 },
          { text: "Aventura/ação", score: 1 },
        ],
      },
    ];

    const habitosQuestions = [
      {
        number: 1,
        text: "Quantas horas você dorme por noite?",
        type: "multiple_choice",
        answers: [
          { text: "Menos de 6 horas", score: 1 },
          { text: "6-7 horas", score: 1 },
          { text: "7-8 horas", score: 1 },
          { text: "Mais de 8 horas", score: 1 },
        ],
      },
      {
        number: 2,
        text: "Com que frequência você pratica exercício?",
        type: "multiple_choice",
        answers: [
          { text: "Diariamente", score: 1 },
          { text: "3-4 vezes por semana", score: 1 },
          { text: "1-2 vezes por semana", score: 1 },
          { text: "Raramente", score: 1 },
        ],
      },
      {
        number: 3,
        text: "Qual é sua relação com café/cafeína?",
        type: "multiple_choice",
        answers: [
          { text: "Bebo diariamente", score: 1 },
          { text: "Bebo frequentemente", score: 1 },
          { text: "Bebo ocasionalmente", score: 1 },
          { text: "Não bebo", score: 1 },
        ],
      },
      {
        number: 4,
        text: "Como você gerencia o estresse?",
        type: "multiple_choice",
        answers: [
          { text: "Exercício/esportes", score: 1 },
          { text: "Meditação/relaxamento", score: 1 },
          { text: "Socialização", score: 1 },
          { text: "Trabalho/produtividade", score: 1 },
          { text: "Não gerencio bem", score: 1 },
        ],
      },
      {
        number: 5,
        text: "Com que frequência você medita/faz yoga?",
        type: "multiple_choice",
        answers: [
          { text: "Diariamente", score: 1 },
          { text: "Várias vezes por semana", score: 1 },
          { text: "Ocasionalmente", score: 1 },
          { text: "Nunca", score: 1 },
        ],
      },
      {
        number: 6,
        text: "Qual é sua relação com fumo?",
        type: "multiple_choice",
        answers: [
          { text: "Não fumo", score: 1 },
          { text: "Fumo ocasionalmente", score: 1 },
          { text: "Fumo regularmente", score: 1 },
          { text: "Sou fumante pesado", score: 1 },
        ],
      },
      {
        number: 7,
        text: "Como você se sente sobre sua saúde?",
        type: "multiple_choice",
        answers: [
          { text: "Muito saudável", score: 1 },
          { text: "Saudável", score: 1 },
          { text: "Moderadamente saudável", score: 1 },
          { text: "Tenho problemas de saúde", score: 1 },
        ],
      },
      {
        number: 8,
        text: "Com que frequência você come saudável?",
        type: "multiple_choice",
        answers: [
          { text: "Sempre", score: 1 },
          { text: "Frequentemente", score: 1 },
          { text: "Às vezes", score: 1 },
          { text: "Raramente", score: 1 },
        ],
      },
      {
        number: 9,
        text: "Qual é sua relação com drogas?",
        type: "multiple_choice",
        answers: [
          { text: "Não uso", score: 1 },
          { text: "Uso ocasionalmente", score: 1 },
          { text: "Uso regularmente", score: 1 },
          { text: "Tenho problemas com uso", score: 1 },
        ],
      },
      {
        number: 10,
        text: "Com que frequência você sai com amigos?",
        type: "multiple_choice",
        answers: [
          { text: "Várias vezes por semana", score: 1 },
          { text: "1-2 vezes por semana", score: 1 },
          { text: "Algumas vezes por mês", score: 1 },
          { text: "Raramente", score: 1 },
        ],
      },
      {
        number: 11,
        text: "Quantas horas você fica em redes sociais/internet?",
        type: "multiple_choice",
        answers: [
          { text: "Menos de 1 hora", score: 1 },
          { text: "1-3 horas", score: 1 },
          { text: "3-5 horas", score: 1 },
          { text: "Mais de 5 horas", score: 1 },
        ],
      },
      {
        number: 12,
        text: "Como você cuida de sua higiene pessoal?",
        type: "multiple_choice",
        answers: [
          { text: "Muito cuidadoso", score: 1 },
          { text: "Cuidadoso", score: 1 },
          { text: "Básico", score: 1 },
          { text: "Descuidado", score: 1 },
        ],
      },
      {
        number: 13,
        text: "Com que frequência você vai ao médico?",
        type: "multiple_choice",
        answers: [
          { text: "Regularmente/preventivo", score: 1 },
          { text: "Quando necessário", score: 1 },
          { text: "Raramente", score: 1 },
          { text: "Nunca", score: 1 },
        ],
      },
      {
        number: 14,
        text: "Qual é seu hábito de leitura?",
        type: "multiple_choice",
        answers: [
          { text: "Leio diariamente", score: 1 },
          { text: "Leio várias vezes por semana", score: 1 },
          { text: "Leio ocasionalmente", score: 1 },
          { text: "Não leio", score: 1 },
        ],
      },
      {
        number: 15,
        text: "Como você gerencia seu tempo?",
        type: "multiple_choice",
        answers: [
          { text: "Muito organizado", score: 1 },
          { text: "Organizado", score: 1 },
          { text: "Moderadamente organizado", score: 1 },
          { text: "Desorganizado", score: 1 },
        ],
      },
      {
        number: 16,
        text: "Com que frequência você faz voluntariado?",
        type: "multiple_choice",
        answers: [
          { text: "Regularmente", score: 1 },
          { text: "Ocasionalmente", score: 1 },
          { text: "Raramente", score: 1 },
          { text: "Nunca", score: 1 },
        ],
      },
      {
        number: 17,
        text: "Qual é sua relação com videogames?",
        type: "multiple_choice",
        answers: [
          { text: "Jogo frequentemente", score: 1 },
          { text: "Jogo ocasionalmente", score: 1 },
          { text: "Jogo raramente", score: 1 },
          { text: "Não jogo", score: 1 },
        ],
      },
      {
        number: 18,
        text: "Como você se sente sobre sua produtividade?",
        type: "multiple_choice",
        answers: [
          { text: "Muito produtivo", score: 1 },
          { text: "Produtivo", score: 1 },
          { text: "Moderadamente produtivo", score: 1 },
          { text: "Pouco produtivo", score: 1 },
        ],
      },
      {
        number: 19,
        text: "Com que frequência você tira férias?",
        type: "multiple_choice",
        answers: [
          { text: "Várias vezes por ano", score: 1 },
          { text: "Uma vez por ano", score: 1 },
          { text: "Raramente", score: 1 },
          { text: "Nunca", score: 1 },
        ],
      },
      {
        number: 20,
        text: "Como você se sente sobre sua qualidade de vida?",
        type: "multiple_choice",
        answers: [
          { text: "Muito satisfeito", score: 1 },
          { text: "Satisfeito", score: 1 },
          { text: "Moderadamente satisfeito", score: 1 },
          { text: "Insatisfeito", score: 1 },
        ],
      },
    ];

    // Insert questions for Valores
    for (let i = 0; i < valoresQuestions.length; i++) {
      const q = valoresQuestions[i];
      const questionResult = await db.insert(questions).values({
        questionnaireId: valoresId,
        questionNumber: q.number,
        text: q.text,
        questionType: q.type,
      });

      const questionId = questionResult[0]?.insertId || questionResult.insertId || q.number;

      for (let j = 0; j < q.answers.length; j++) {
        const ans = q.answers[j];
        await db.insert(answers).values({
          questionId,
          text: ans.text,
          score: ans.score,
          order: j,
        });
      }
    }
    console.log("✅ Inserted 20 questions for Valores");

    // Insert questions for Estilo de Vida
    for (let i = 0; i < estiloQuestions.length; i++) {
      const q = estiloQuestions[i];
      const questionResult = await db.insert(questions).values({
        questionnaireId: estiloId,
        questionNumber: q.number,
        text: q.text,
        questionType: q.type,
      });

      const questionId = questionResult[0]?.insertId || questionResult.insertId || q.number;

      for (let j = 0; j < q.answers.length; j++) {
        const ans = q.answers[j];
        await db.insert(answers).values({
          questionId,
          text: ans.text,
          score: ans.score,
          order: j,
        });
      }
    }
    console.log("✅ Inserted 20 questions for Estilo de Vida");

    // Insert questions for Hábitos
    for (let i = 0; i < habitosQuestions.length; i++) {
      const q = habitosQuestions[i];
      const questionResult = await db.insert(questions).values({
        questionnaireId: habitosId,
        questionNumber: q.number,
        text: q.text,
        questionType: q.type,
      });

      const questionId = questionResult[0]?.insertId || questionResult.insertId || q.number;

      for (let j = 0; j < q.answers.length; j++) {
        const ans = q.answers[j];
        await db.insert(answers).values({
          questionId,
          text: ans.text,
          score: ans.score,
          order: j,
        });
      }
    }
    console.log("✅ Inserted 20 questions for Hábitos");

    console.log(
      "✨ Successfully seeded personal subcategories with 60 questions total!"
    );
  } catch (error) {
    console.error("Error seeding subcategories:", error);
    throw error;
  } finally {
    await connection.end();
  }
}

seed();
