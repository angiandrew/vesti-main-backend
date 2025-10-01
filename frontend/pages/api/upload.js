import AWS from 'aws-sdk';
import multer from 'multer';
import path from 'path';
import heicConvert from 'heic-convert';

// Multer setup to store files in memory
const storage = multer.memoryStorage();
const upload = multer({ storage });

// AWS S3 client configuration
const s3 = new AWS.S3({
  region: process.env.NEXT_PUBLIC_S3_REGION,
  accessKeyId: process.env.NEXT_PUBLIC_S3_ACCESS_KEY,
  secretAccessKey: process.env.NEXT_PUBLIC_S3_SECRET_KEY,
  signatureVersion: 'v4',
});

const BUCKET_NAME = process.env.NEXT_PUBLIC_S3_BUCKET;

export const config = {
  api: {
    bodyParser: false, // Disables Next.js default body parser to use multer
  },
};

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      // Parse the uploaded file
      const multerMiddleware = upload.single('image');
      multerMiddleware(req, {}, async (err) => {
        if (err) {
          return res.status(500).json({ error: 'File upload failed', details: err.message });
        }

        const file = req.file;
        if (!file) {
          return res.status(400).json({ error: 'No file provided' });
        }

        const fileName = `${Date.now()}-${path.basename(file.originalname)}`;

        let uploadBuffer = file.buffer;
        let uploadMime = file.mimetype;
        let uploadFileName = fileName;

        // If HEIC, convert to PNG
        if (file.mimetype === 'image/heic' || file.originalname.toLowerCase().endsWith('.heic')) {
          try {
            const pngBuffer = await heicConvert({
              buffer: file.buffer,
              format: 'PNG',
              quality: 1
            });
            uploadBuffer = pngBuffer;
            uploadMime = 'image/png';
            uploadFileName = fileName.replace(/\.heic$/i, '.png');
          } catch (convErr) {
            return res.status(500).json({ error: 'HEIC to PNG conversion failed', details: convErr.message });
          }
        }

        // Upload to S3
        const params = {
          Bucket: BUCKET_NAME,
          Key: uploadFileName,
          Body: uploadBuffer,
          ContentType: uploadMime,
        };

        const data = await s3.upload(params).promise();
        res.status(200).json({ message: 'Upload successful', url: data.Location });
      });
    } catch (error) {
      res.status(500).json({ error: 'Upload failed', details: error.message });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
