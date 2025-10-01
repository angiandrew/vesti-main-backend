import { promisify } from 'util';
import { Readable } from 'stream';
import heicConvert from 'heic-convert';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', ['POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    try {
        const buffers = [];
        for await (const chunk of req) {
            buffers.push(chunk);
        }
        const inputBuffer = Buffer.concat(buffers);
        const outputBuffer = await heicConvert({
            buffer: inputBuffer,
            format: 'PNG',
            quality: 1
        });
        res.setHeader('Content-Type', 'image/png');
        res.status(200).send(outputBuffer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
