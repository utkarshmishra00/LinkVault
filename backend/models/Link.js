const mongoose = require('mongoose');
const { nanoid } = require('nanoid');

const LinkSchema = new mongoose.Schema({
  shortId: {
    type: String,
    required: true,
    unique: true,
    default: () => nanoid(6),
  },
  type: {
    type: String,
    enum: ['text', 'file'],
    required: true,
  },
  textData: {
    type: String, // Used if type is 'text'
  },
  fileData: {
    type: Buffer, // Stores the actual file binary
  },
  contentType: {
    type: String, // Stores mime type (e.g., 'image/jpeg')
  },
  originalFilename: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expireAt: {
    type: Date,
    required: true,
    index: { expires: 0 } // Auto-delete
  }
});

module.exports = mongoose.model('Link', LinkSchema);