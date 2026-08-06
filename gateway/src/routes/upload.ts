import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { cloudinary } from '../lib/cloudinary';
import { authenticate } from '../middleware/authenticate';
import { uploadLimiter } from '../middleware/rateLimiter';
import { logger } from '../lib/logger';

const router = Router();

const MIN_PHOTOS = 3;
const MAX_PHOTOS = 5;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

// Store files in memory — we stream directly to Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: MAX_PHOTOS },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed.'));
    }
    cb(null, true);
  },
});

/**
 * POST /api/upload/listing-images
 * Requires auth + 3–5 images.
 * Returns array of Cloudinary secure URLs.
 */
router.post(
  '/listing-images',
  uploadLimiter,
  authenticate,
  upload.array('images', MAX_PHOTOS),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const files = req.files as Express.Multer.File[];

      if (!files || files.length < MIN_PHOTOS) {
        res.status(400).json({
          error: `Au moins ${MIN_PHOTOS} photos sont requises. Vous en avez fourni ${files?.length ?? 0}.`,
          minRequired: MIN_PHOTOS,
          provided: files?.length ?? 0,
        });
        return;
      }

      // Upload all images in parallel to Cloudinary
      const uploadPromises = files.map((file, index) =>
        new Promise<{ url: string; publicId: string; width: number; height: number }>((resolve, reject) => {
          cloudinary.uploader
            .upload_stream(
              {
                folder: `kamer-marketplace/listings/${req.uid}`,
                // Auto-compress and resize for low-bandwidth users
                transformation: [
                  { width: 1200, height: 900, crop: 'limit', quality: 'auto:good', fetch_format: 'auto' },
                ],
                // First image becomes the cover
                tags: index === 0 ? ['cover'] : [],
              },
              (error, result) => {
                if (error || !result) return reject(error);
                resolve({
                  url: result.secure_url,
                  publicId: result.public_id,
                  width: result.width,
                  height: result.height,
                });
              }
            )
            .end(file.buffer);
        })
      );

      const uploaded = await Promise.all(uploadPromises);
      logger.info('Images uploaded', { uid: req.uid, count: uploaded.length });

      res.status(201).json({ images: uploaded });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
