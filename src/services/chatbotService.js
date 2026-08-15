import apiClient from './apiClient';
import { mockChatbotResponses } from '../mock/chatbotMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const sendMessage = async (message, conversationId) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(1000);
    const lowerMsg = message.toLowerCase();
    let reply = mockChatbotResponses.default;
    if (lowerMsg.includes('hi') || lowerMsg.includes('hello')) reply = mockChatbotResponses.greeting;
    if (lowerMsg.includes('weather')) reply = mockChatbotResponses.weather;
    return { text: reply, sender: 'bot' };
  }
  // BACKEND INTEGRATION: POST /api/chatbot/message
  const response = await apiClient('/chatbot/message', {
    method: 'POST',
    body: JSON.stringify({ message, conversationId })
  });
  return response.data || { text: '', sender: 'bot' };
};
