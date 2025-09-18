#!/usr/bin/env node
import {GoogleGenAI} from '@google/genai';

const [, , apiKey, modelArg] = process.argv;

if (!apiKey) {
  console.error('Uso: node scripts/test-gemini-key.mjs <API_KEY> [modelo]');
  process.exit(1);
}

const model = modelArg ?? 'gemini-2.5-pro';

const ai = new GoogleGenAI({apiKey});

async function main() {
  try {
    const response = await ai.models.generateContent({
      model,
      contents: 'Teste rapido de conectividade AppFin.'
    });
    console.log('Requisicao ok!');
    console.log('Modelo:', model);
    console.log('Texto retornado:', response.text?.slice(0, 200) ?? '(sem texto)');
  } catch (err) {
    const status = err?.status ?? err?.code ?? 'erro';
    console.error('Falhou.', status);
    if (err?.message) {
      console.error(err.message);
    }
    if (err?.response?.data) {
      console.error(JSON.stringify(err.response.data, null, 2));
    }
    process.exitCode = 1;
  }
}

main();
