import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured for transcription.' },
        { status: 503 },
      );
    }

    const formData = await req.formData();
    const audioFile = formData.get('audio');
    const lang = String(formData.get('lang') || 'ur-PK');

    if (!(audioFile instanceof File) || audioFile.size === 0) {
      return NextResponse.json({ error: 'Audio file is required.' }, { status: 400 });
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = audioFile.type || 'audio/webm';

    const prompt = `Transcribe this audio accurately into plain text. Language hint: ${lang}. Return ONLY the transcript with no extra commentary or markdown.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: base64Audio,
                  },
                },
              ],
            },
          ],
        }),
      },
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Transcription provider error: ${errText.slice(0, 300)}` },
        { status: 502 },
      );
    }

    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p?.text || '')
        .join(' ')
        .trim() || '';

    return NextResponse.json({ text });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to transcribe audio.' },
      { status: 500 },
    );
  }
}
