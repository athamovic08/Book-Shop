import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    category: { type: String, default: 'Boshqa', index: true },
    language: { type: String, default: "O'zbek" },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    images: [{ type: String }],
    isbn: { type: String, default: '' },
    condition: { type: String, enum: ['Yangidek', 'Yaxshi', "O'rtacha", 'Eski'], default: 'Yaxshi' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    city: { type: String, default: 'Toshkent', index: true },
    // approximate location for the map (district-level, not exact)
    lat: { type: Number, default: 41.311 },
    lng: { type: Number, default: 69.24 },
    listingType: { type: String, enum: ['exchange', 'sell', 'rent'], default: 'exchange' },
    price: { type: Number, default: 0 },
    rentPrice: { type: Number, default: 0 },
    exchangeAvailable: { type: Boolean, default: true },
    status: { type: String, enum: ['available', 'reserved', 'completed'], default: 'available' },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    rating: { type: Number, default: 4.5 },
  },
  { timestamps: true }
);

// `language_override`/`default_language: none` so our own `language` field
// (e.g. "Ingliz") isn't misread by MongoDB as a text-search language.
bookSchema.index(
  { title: 'text', author: 'text', description: 'text' },
  { language_override: 'idioma', default_language: 'none' }
);

export default mongoose.model('Book', bookSchema);
