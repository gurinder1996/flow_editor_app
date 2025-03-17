import { NextResponse } from 'next/server';

/**
 * API route handler to proxy requests to Ultravox API
 * This avoids CORS issues during local development
 */
export async function GET() {
  try {
    const apiKey = process.env.ULTRAVOX_API_KEY || process.env.NEXT_PUBLIC_ULTRAVOX_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is missing' },
        { status: 500 }
      );
    }
    
    console.log('Proxy: Forwarding request to Ultravox API for voices');
    
    // Try the /api/voices endpoint first (newer API)
    let response = await fetch('https://api.ultravox.ai/api/voices', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey
      }
    });
    
    // If that fails, try the /v1/voices endpoint with Bearer auth (older API)
    if (!response.ok && response.status === 404) {
      console.log('Proxy: Retrying with v1 API endpoint');
      response = await fetch('https://api.ultravox.ai/v1/voices', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        }
      });
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Proxy: Ultravox API returned error: ${response.status} ${errorText}`);
      
      return NextResponse.json(
        { error: `Ultravox API error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }
    
    const data = await response.json();
    
    // Normalize the response structure to ensure consistent output
    let voicesData;
    if (data.results && Array.isArray(data.results)) {
      // Format from /api/voices endpoint
      console.log(`Proxy: Successfully retrieved ${data.results.length} voices from Ultravox API`);
      voicesData = {
        voices: data.results.map(voice => ({
          id: voice.voiceId,
          name: voice.name,
          display_name: voice.name,
          language: 'en',
          ownership: voice.ownership
        }))
      };
    } else if (data.voices && Array.isArray(data.voices)) {
      // Format from /v1/voices endpoint
      console.log(`Proxy: Successfully retrieved ${data.voices.length} voices from Ultravox API`);
      voicesData = data;
    } else {
      // Unknown format, return as-is
      console.log('Proxy: Received data in unknown format, passing through');
      voicesData = { voices: [], rawData: data };
    }
    
    return NextResponse.json(voicesData);
  } catch (error) {
    console.error('Proxy: Error fetching from Ultravox API:', error);
    
    return NextResponse.json(
      { error: 'Failed to fetch voices from Ultravox API', details: String(error) },
      { status: 500 }
    );
  }
} 