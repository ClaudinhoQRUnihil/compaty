import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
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

  console.log("🌱 Seeding basic questionnaire (Level 1.1)...");

  try {
    // Create questionnaire for Level 1.1
    const basicQuestionnaire = await db.insert(questionnaires).values({
      level: 1,
      subLevel: 1,
      category: "pessoal",
      subcategory: "Básico",
      title: "Questionário Básico - Dados Pessoais",
      description:
        "Perguntas fundamentais sobre dados pessoais e características físicas para compatibilidade",
    });

    const questionnaireId = basicQuestionnaire[0]?.insertId || basicQuestionnaire.insertId || 1;
    console.log(`✅ Created questionnaire with ID: ${questionnaireId}`);

    // Define the 20 basic questions with their answers
    const basicQuestions = [
      {
        number: 1,
        text: "Data de Nascimento",
        type: "date",
        answers: [],
      },
      {
        number: 2,
        text: "Sexo de Nascimento",
        type: "multiple_choice",
        answers: [
          { text: "Masculino", score: 1 },
          { text: "Feminino", score: 1 },
        ],
      },
      {
        number: 3,
        text: "Gênero",
        type: "multiple_choice",
        answers: [
          { text: "Masculino", score: 1 },
          { text: "Feminino", score: 1 },
          { text: "Não Binário", score: 1 },
        ],
      },
      {
        number: 4,
        text: "Preferência Sexual",
        type: "multiple_choice",
        answers: [
          { text: "Heterossexual", score: 1 },
          { text: "Homossexual", score: 1 },
          { text: "Bissexual", score: 1 },
          { text: "Assexual", score: 1 },
        ],
      },
      {
        number: 5,
        text: "Fez Cirurgia de Alteração de Sexo?",
        type: "multiple_choice",
        answers: [
          { text: "Não", score: 1 },
          { text: "Sim", score: 1 },
        ],
      },
      {
        number: 6,
        text: "Interesse Amoroso em Pessoas",
        type: "multiple_choice",
        answers: [
          { text: "Do Sexo Masculino", score: 1 },
          { text: "Do Sexo Feminino", score: 1 },
          { text: "Do Gênero Masculino", score: 1 },
          { text: "Do Gênero Feminino", score: 1 },
          { text: "Não Binárias", score: 1 },
          { text: "Não tenho interesse amoroso", score: 1 },
        ],
      },
      {
        number: 7,
        text: "Estado Civil",
        type: "multiple_choice",
        answers: [
          { text: "Solteiro", score: 1 },
          { text: "Casado", score: 1 },
          { text: "União Estável", score: 1 },
          { text: "Viúvo", score: 1 },
          { text: "Separado", score: 1 },
        ],
      },
      {
        number: 8,
        text: "País de Nascimento",
        type: "text",
        answers: [{ text: "Resposta aberta", score: 1 }],
      },
      {
        number: 9,
        text: "Estado de Nascimento",
        type: "text",
        answers: [{ text: "Resposta aberta", score: 1 }],
      },
      {
        number: 10,
        text: "Município de Nascimento",
        type: "text",
        answers: [{ text: "Resposta aberta", score: 1 }],
      },
      {
        number: 11,
        text: "Bairro de Nascimento",
        type: "text",
        answers: [{ text: "Resposta aberta", score: 1 }],
      },
      {
        number: 12,
        text: "Altura (em cm)",
        type: "text",
        answers: Array.from({ length: 100 }, (_, i) => ({
          text: String(140 + i),
          score: 1,
        })),
      },
      {
        number: 13,
        text: "Peso (em kg)",
        type: "text",
        answers: Array.from({ length: 200 }, (_, i) => ({
          text: String(40 + i),
          score: 1,
        })),
      },
      {
        number: 14,
        text: "Composição Corporal Atual",
        type: "multiple_choice",
        answers: [
          {
            text: "Muito Magro (falta de gordura e massa muscular)",
            score: 1,
          },
          { text: "Magro (pouca gordura e pouca massa muscular)", score: 1 },
          {
            text: "Neutro (pouca/média gordura e pouca/média massa muscular)",
            score: 1,
          },
          {
            text: "Gordo Moderado (média gordura em todo corpo)",
            score: 1,
          },
          { text: "Gordo (excesso de gordura em todo corpo)", score: 1 },
          {
            text: "Gordo Misto (excesso de gordura localizada com braços finos)",
            score: 1,
          },
          { text: "Obeso (extremo excesso de gordura)", score: 1 },
          {
            text: "Atlético (pouca gordura e média massa muscular definida)",
            score: 1,
          },
          {
            text: "Musculoso (pouca gordura e muita massa muscular definida)",
            score: 1,
          },
          {
            text: "Musculoso Grande (muita massa muscular com retenção)",
            score: 1,
          },
        ],
      },
      {
        number: 15,
        text: "Etnia",
        type: "multiple_choice",
        answers: [
          {
            text: "Europeia (Branca/Caucasiana): Indivíduos com origens em qualquer um dos povos originais da Europa",
            score: 1,
          },
          {
            text: "Africana (Preta/Afrodescendente): Indivíduos com origens em grupos da África Subsaariana",
            score: 1,
          },
          {
            text: "Asiática: Origens no Extremo Oriente, Sudeste Asiático ou subcontinente indiano",
            score: 1,
          },
          {
            text: "Hispânica ou Latina: Pessoas de cultura ou origem espanhola ou latino-americana",
            score: 1,
          },
          {
            text: "Oriente Médio ou Norte da África (MENA): Origens egípcia, libanesa, iraniana, marroquina e síria",
            score: 1,
          },
          {
            text: "Indígena ou Nativa: Povos originários das Américas, Oceania ou outras regiões nativas",
            score: 1,
          },
          {
            text: "Nativo do Havaí ou Ilhas do Pacífico: Origens nos povos da Polinésia, Micronésia ou Melanésia",
            score: 1,
          },
        ],
      },
      {
        number: 16,
        text: "Cor de Pele (Escala de Fitzpatrick)",
        type: "multiple_choice",
        answers: [
          {
            text: "Tipo I (Pele muito clara): Sempre queima, nunca bronzeia",
            score: 1,
          },
          {
            text: "Tipo II (Pele clara): Queima facilmente e bronzeia muito pouco",
            score: 1,
          },
          {
            text: "Tipo III (Pele clara a morena): Queima moderadamente e bronzeia gradualmente",
            score: 1,
          },
          {
            text: "Tipo IV (Pele morena moderada): Queima pouco e bronzeia com facilidade",
            score: 1,
          },
          {
            text: "Tipo V (Pele morena escura): Raramente queima e bronzeia-se profundamente",
            score: 1,
          },
          {
            text: "Tipo VI (Pele retinta/escura): Nunca queima, possui pigmentação profunda",
            score: 1,
          },
        ],
      },
      {
        number: 17,
        text: "Cor dos Olhos",
        type: "multiple_choice",
        answers: [
          { text: "Castanho / Marrom", score: 1 },
          { text: "Azul", score: 1 },
          { text: "Verde", score: 1 },
          { text: "Avelã", score: 1 },
          { text: "Cinza", score: 1 },
        ],
      },
      {
        number: 18,
        text: "Cor de Cabelo Atual",
        type: "multiple_choice",
        answers: [
          { text: "Preto", score: 1 },
          { text: "Castanho", score: 1 },
          { text: "Loiro", score: 1 },
          { text: "Ruivo", score: 1 },
          { text: "Branco", score: 1 },
          { text: "Grisalho", score: 1 },
          { text: "Azul", score: 1 },
          { text: "Rosa", score: 1 },
          { text: "Outro", score: 1 },
        ],
      },
      {
        number: 19,
        text: "Cor de Cabelo de Nascimento",
        type: "multiple_choice",
        answers: [
          { text: "Preto", score: 1 },
          { text: "Castanho", score: 1 },
          { text: "Loiro", score: 1 },
          { text: "Ruivo", score: 1 },
        ],
      },
      {
        number: 20,
        text: "Tipo de Cabelo Atual",
        type: "multiple_choice",
        answers: [
          { text: "Liso", score: 1 },
          { text: "Ondulado", score: 1 },
          { text: "Cacheado", score: 1 },
          { text: "Crespo", score: 1 },
        ],
      },
    ];

    // Insert questions and answers
    for (const q of basicQuestions) {
      const questionResult = await db.insert(questions).values({
        questionnaireId,
        questionNumber: q.number,
        text: q.text,
        questionType: q.type,
      });

      const questionId = questionResult[0]?.insertId || questionResult.insertId || q.number;

      // Insert answers for this question
      for (let i = 0; i < q.answers.length; i++) {
        const ans = q.answers[i];
        await db.insert(answers).values({
          questionId,
          text: ans.text,
          score: ans.score,
          order: i,
        });
      }

      console.log(`✅ Question ${q.number}: ${q.text}`);
    }

    console.log(
      "✨ Successfully seeded basic questionnaire with 20 questions!"
    );
  } catch (error) {
    console.error("Error seeding questionnaire:", error);
    throw error;
  } finally {
    await connection.end();
  }
}

seed();
