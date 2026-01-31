const express = require('express');
const router = express.Router();
const multer = require('multer');
const Link = require('../models/Link');

// 1. Setup Multer with Limit 5MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

// 2. Helper: Expiry
const getExpiryDate = (minutes) => {
  const expiryTime = minutes ? parseInt(minutes) : 10;
  return new Date(Date.now() + expiryTime * 60 * 1000);
};

// ROUTE 1: UPLOAD
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { type, textData, expiry } = req.body;
    
    let newLinkData = {
      type,
      expireAt: getExpiryDate(expiry)
    };

    if (type === 'text') {
      if (!textData) return res.status(400).json({ error: 'Text content is missing' });
      newLinkData.textData = textData;
    } 
    else if (type === 'file') {
      if (!req.file) return res.status(400).json({ error: 'File is missing' });
      
      // Save file to DB
      newLinkData.fileData = req.file.buffer;
      newLinkData.contentType = req.file.mimetype;
      newLinkData.originalFilename = req.file.originalname;
    }

    const link = await Link.create(newLinkData);
    
    res.status(201).json({ 
      success: true, 
      link: `http://localhost:5173/view/${link.shortId}`,
      shortId: link.shortId 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server Error' });
  }
});

// ROUTE 2: GET CONTENT
router.get('/:id', async (req, res) => {
  try {
    const link = await Link.findOne({ shortId: req.params.id });

    if (!link) {
      return res.status(404).json({ error: 'Link not found or expired' });
    }

    // Prepare response
    let responseData = {
      type: link.type,
      filename: link.originalFilename,
      createdAt: link.createdAt
    };

    if (link.type === 'text') {
      responseData.data = link.textData;
    } else {
      // Convert Buffer to Base64 Data URL for the frontend
      const base64Flag = `data:${link.contentType};base64,`;
      const imageStr = link.fileData.toString('base64');
      responseData.data = base64Flag + imageStr;
    }

    res.json(responseData);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server Error' });
  }
});

module.exports = router;