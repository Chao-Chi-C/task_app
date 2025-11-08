import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';

export async function uploadImages(req: AuthRequest, res: Response) {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const imageUrls = req.files.map((file: Express.Multer.File) => {
      return `/uploads/${file.filename}`;
    });

    res.json({
      message: 'Images uploaded successfully',
      urls: imageUrls,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

