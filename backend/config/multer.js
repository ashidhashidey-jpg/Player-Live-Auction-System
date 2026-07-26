const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('./cloudinary');
const ApiError = require('../utils/ApiError');

/**
 * All uploads (avatars, player photos, certificates, team/tournament logos)
 * go straight to Cloudinary — nothing is ever written to local disk. Files
 * are routed into folders based on fieldname, and non-image files (e.g.
 * certificate PDFs) are uploaded as Cloudinary "raw" resources.
 */
const folderFor = (fieldname) => {
  const map = {
    avatar: 'player-auction/avatars',
    photo: 'player-auction/photos',
    certificates: 'player-auction/certificates',
    logo: 'player-auction/logos',
  };
  return map[fieldname] || 'player-auction/misc';
};

const allowedImageMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
const allowedDocMimeTypes = ['application/pdf'];
const allowedMimeTypes = [...allowedImageMimeTypes, ...allowedDocMimeTypes];

const isCloudinaryConfigured = () => {
  const name = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  return (
    name && name !== '' && !name.toLowerCase().includes('placeholder') &&
    key && key !== '' && !key.toLowerCase().includes('placeholder') &&
    secret && secret !== '' &&
    !secret.includes('*') &&
    !secret.toLowerCase().includes('your') &&
    !secret.toLowerCase().includes('placeholder')
  );
};

let storage;

if (isCloudinaryConfigured()) {
  storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => ({
      folder: folderFor(file.fieldname),
      resource_type: allowedDocMimeTypes.includes(file.mimetype) ? 'raw' : 'image',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
      transformation: allowedImageMimeTypes.includes(file.mimetype)
        ? [{ width: 1000, height: 1000, crop: 'limit', quality: 'auto' }]
        : undefined,
    }),
  });
} else {
  // Fallback to local storage
  const fs = require('fs');
  const path = require('path');

  const rawDiskStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      const subfolder = file.fieldname === 'photo' ? 'photos' :
                        file.fieldname === 'certificates' ? 'certificates' :
                        file.fieldname === 'logo' ? 'logos' :
                        file.fieldname === 'avatar' ? 'avatars' : 'misc';
      const uploadDir = path.join(__dirname, '..', 'uploads', subfolder);
      fs.mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    }
  });

  storage = {
    _handleFile: (req, file, cb) => {
      rawDiskStorage._handleFile(req, file, (err, info) => {
        if (err) return cb(err);
        const subfolder = file.fieldname === 'photo' ? 'photos' :
                          file.fieldname === 'certificates' ? 'certificates' :
                          file.fieldname === 'logo' ? 'logos' :
                          file.fieldname === 'avatar' ? 'avatars' : 'misc';
        // Convert local disk path to a web-accessible relative URL
        info.path = `/uploads/${subfolder}/${info.filename}`;
        cb(null, info);
      });
    },
    _removeFile: (req, file, cb) => {
      rawDiskStorage._removeFile(req, file, cb);
    }
  };
}

const fileFilter = (req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, `Unsupported file type: ${file.mimetype}`), false);
  }
};

const maxSizeMB = parseInt(process.env.MAX_FILE_UPLOAD_MB, 10) || 5;

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxSizeMB * 1024 * 1024 },
});

/**
 * Deletes a previously-uploaded asset given its secure URL.
 * Handles both Cloudinary URLs and local storage path references.
 */
const deleteCloudinaryAsset = async (url, resourceType = 'image') => {
  if (!url) return;
  
  if (url.includes('res.cloudinary.com')) {
    try {
      const parts = url.split('/upload/')[1];
      if (!parts) return;
      const withoutVersion = parts.replace(/^v\d+\//, '');
      const publicId = withoutVersion.replace(/\.[^/.]+$/, '');
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (err) {
      console.error(`Cloudinary cleanup failed for ${url}: ${err.message}`);
    }
  } else if (url.startsWith('/uploads/')) {
    const fs = require('fs');
    const path = require('path');
    const localPath = path.join(__dirname, '..', url);
    try {
      if (fs.existsSync(localPath)) {
        await fs.promises.unlink(localPath);
      }
    } catch (err) {
      console.error(`Local file cleanup failed for ${url}: ${err.message}`);
    }
  }
};

module.exports = upload;
module.exports.deleteCloudinaryAsset = deleteCloudinaryAsset;
module.exports.cloudinary = cloudinary;
