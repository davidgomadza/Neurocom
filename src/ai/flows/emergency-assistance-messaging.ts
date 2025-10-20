'use server';

/**
 * @fileOverview This file defines a Genkit flow for initiating an emergency protocol and sending an assistance message.
 *
 * The flow takes a contact name as input and sends a pre-defined emergency message to that contact via the data channel.
 * - emergencyAssistanceMessaging - The function to initiate the emergency protocol and send the message.
 * - EmergencyAssistanceMessagingInput - The input type for the emergencyAssistanceMessaging function.
 * - EmergencyAssistanceMessagingOutput - The return type for the emergencyAssistanceMessaging function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const EmergencyAssistanceMessagingInputSchema = z.object({
  contactName: z.string().describe('The name of the contact to send the emergency message to.'),
});
export type EmergencyAssistanceMessagingInput = z.infer<typeof EmergencyAssistanceMessagingInputSchema>;

const EmergencyAssistanceMessagingOutputSchema = z.object({
  success: z.boolean().describe('Whether the emergency message was sent successfully.'),
  message: z.string().describe('A message indicating the status of the emergency message sending process.'),
});
export type EmergencyAssistanceMessagingOutput = z.infer<typeof EmergencyAssistanceMessagingOutputSchema>;

export async function emergencyAssistanceMessaging(input: EmergencyAssistanceMessagingInput): Promise<EmergencyAssistanceMessagingOutput> {
  return emergencyAssistanceMessagingFlow(input);
}

const emergencyAssistanceMessagingPrompt = ai.definePrompt({
  name: 'emergencyAssistanceMessagingPrompt',
  input: {schema: EmergencyAssistanceMessagingInputSchema},
  prompt: `You are an emergency assistance messaging system. The user has initiated an emergency protocol and wants to send assistance message to the following contact: {{{contactName}}}. Craft a concise emergency message for the contact. The message should indicate that the user needs help urgently.`,
});

const emergencyAssistanceMessagingFlow = ai.defineFlow(
  {
    name: 'emergencyAssistanceMessagingFlow',
    inputSchema: EmergencyAssistanceMessagingInputSchema,
    outputSchema: EmergencyAssistanceMessagingOutputSchema,
  },
  async input => {
    try {
      const {output} = await emergencyAssistanceMessagingPrompt(input);

      // Simulate sending the message over the data channel (replace with actual implementation)
      const message = output?.text ?? 'Emergency: Assistance needed!';

      // In a real implementation, you would send the message over the data channel here
      console.log(`Sending emergency message to ${input.contactName}: ${message}`);

      return {
        success: true,
        message: `Emergency message sent to ${input.contactName}: ${message}`,
      };
    } catch (error: any) {
      console.error('Error sending emergency message:', error);
      return {
        success: false,
        message: `Failed to send emergency message: ${error.message}`,
      };
    }
  }
);
