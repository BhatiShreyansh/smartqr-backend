import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/apiResponse';

const router = Router();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads/products');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  }
});

// @route   POST /api/upload/image
// @desc    Upload an image for a product
// @access  Private
router.post('/image', authenticate, upload.single('image'), (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json(ApiResponse.error('No image provided', 400));
    return;
  }
  
  // Construct the URL to return to the frontend
  const protocol = req.protocol;
  const host = req.get('host');
  const imageUrl = `${protocol}://${host}/uploads/products/${req.file.filename}`;

  res.status(200).json(ApiResponse.success('Image uploaded successfully', { url: imageUrl }));
});

export default router;
