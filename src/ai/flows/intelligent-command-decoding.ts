'use server';
/**
 * @fileOverview Intelligent command decoding flow using AANIC and CNB processors with LLM reasoning.
 *
 * - intelligentCommandDecoding - A function that decodes brain thought commands and selects the most appropriate output.
 * - IntelligentCommandDecodingInput - The input type for the intelligentCommandDecoding function.
 * - IntelligentCommandDecodingOutput - The return type for the intelligentCommandDecoding function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IntelligentCommandDecodingInputSchema = z.object({
  thoughtInput: z
    .string()
    .describe('The raw brain thought command input from the user.'),
  aanicOutput: z.string().optional().describe('The AANIC processor output.'),
  cnbOutput: z.string().optional().describe('The CNB processor output.'),
});
export type IntelligentCommandDecodingInput = z.infer<
  typeof IntelligentCommandDecodingInputSchema
>;

const IntelligentCommandDecodingOutputSchema = z.object({
  action: z
    .string()
    .describe(
      'The selected action to execute based on the decoded command (e.g., make_call, send_message).' + 
      'Must be one of: make_call, send_message, open_camera, open_music, open_calculator, webrtc_call, webrtc_chat, power_on, enter_pin, dial, `call`, open_messages, compose_message, type_message, send_message_action, open_camera_action, take_selfie, music, play, stop, calculator, voice_rec, return_nav, power_off'
    ),
  parameters: z
    .record(z.any())
    .describe(
      'A JSON object containing the parameters for the selected action (e.g., {contactName: "Dominika"})'
    ),
  impulse: z.number().describe('The neural impulse value.'),
  actionPotential: z.number().describe('The action potential in millivolts.'),
  neuralSync: z.number().describe('The neural synchronization percentage.'),
});
export type IntelligentCommandDecodingOutput = z.infer<
  typeof IntelligentCommandDecodingOutputSchema
>;

export async function intelligentCommandDecoding(
  input: IntelligentCommandDecodingInput
): Promise<IntelligentCommandDecodingOutput> {
  const llmResponse = await llmCall(input);
  return llmResponse;
}

const llmCall = ai.defineFlow(
  {
    name: 'intelligentCommandDecodingFlow',
    inputSchema: IntelligentCommandDecodingInputSchema,
    outputSchema: IntelligentCommandDecodingOutputSchema,
  },
  async input => {
    const prompt = `You are a sophisticated neural interface command decoder. Your task is to analyze the user's thought input and, if available, the outputs from AANIC and CNB processors. Your goal is to determine the most likely user intent and translate it into a structured action with parameters.

Thought Input: "${input.thoughtInput}"
${input.aanicOutput ? `AANIC Output: "${input.aanicOutput}"` : ''}
${input.cnbOutput ? `CNB Output: "${input.cnbOutput}"` : ''}

Based on this, determine the action and its parameters. Also, generate realistic but simulated neural activity metrics (impulse, actionPotential, neuralSync).

Actions must be one of: make_call, send_message, open_camera, open_music, open_calculator, webrtc_call, webrtc_chat, power_on, enter_pin, dial, 'call', open_messages, compose_message, type_message, send_message_action, open_camera_action, take_selfie, music, play, stop, calculator, voice_rec, return_nav, power_off.

Example for "call Dominika":
{
  "action": "make_call",
  "parameters": { "contactName": "Dominika" },
  "impulse": 78.4,
  "actionPotential": 85.2,
  "neuralSync": 92.1
}

Example for "send message to dad 'hello there'":
{
    "action": "send_message",
    "parameters": { "contactName": "dad", "message": "hello there" },
    "impulse": 65.1,
    "actionPotential": 77.9,
    "neuralSync": 88.5
}
`;

    const {output} = await ai.generate({
      prompt,
      model: ai.getModel(),
      output: { schema: IntelligentCommandDecodingOutputSchema },
    });

    return output!;
  }
);
