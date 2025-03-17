/**
 * Ultravox API Services
 */

// Interface for Voice data
export interface Voice {
  id: string;
  name: string;
  display_name: string;
  language: string;
  category?: string;
}

// Voice API response interfaces
interface UltravoxVoiceResponse {
  voiceId: string;
  name: string;
  description: string;
  previewUrl: string;
  ownership: string;
}

interface UltravoxVoicesListResponse {
  next: string | null;
  previous: string | null;
  results: UltravoxVoiceResponse[];
  total: number;
}

/**
 * Fetches available voices from Ultravox API through a proxy endpoint
 */
export const fetchVoices = async (): Promise<Voice[]> => {
  console.log('Fetching voices from Ultravox API...');
  
  // Set timeout to avoid hanging requests
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  
  try {
    // Use local API route instead of direct API call to avoid CORS issues
    const response = await fetch('/api/ultravox/voices', {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      },
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error(`API error: ${response.status}`);
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data || !data.voices || !Array.isArray(data.voices)) {
      throw new Error('Invalid API response structure');
    }
    
    // Map the API response to our Voice interface
    const voices: Voice[] = data.voices.map((voice: any) => ({
      id: voice.id || voice.voiceId,
      name: voice.name,
      display_name: voice.display_name || voice.name,
      language: voice.language || 'en', // Default to English if language not provided
      category: voice.ownership === 'public' ? 'Standard' : 'Custom'
    }));
    
    console.log(`Fetched ${voices.length} voices from API`);
    return voices;
  } catch (error) {
    console.error('Failed to fetch voices:', error);
    throw error; // No fallback, just propagate the error
  }
};

/**
 * Groups voices by category
 */
export const groupVoicesByCategory = (voices: Voice[]): Record<string, Voice[]> => {
  return voices.reduce((acc, voice) => {
    const category = voice.category || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(voice);
    return acc;
  }, {} as Record<string, Voice[]>);
}; 