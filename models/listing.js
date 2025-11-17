const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({

  title: {
    type: String,
    required: true
  },

  description: String,

  image: {
    url: String,
    filename: String
  },

  price: Number,

  location: String,
  country: String,

  // ---------------- PROPERTY TYPE (Hotel, Villa, etc.) ----------------
  type: {
    type: String,
    enum: ["hotel", "villa", "resort", "apartment", "farmhouse", "cabin", "room"],
    default: "hotel"
  },

  // ---------------- AMENITIES ----------------
  amenities: [
    {
      type: String,
      enum: [
        "wifi",
        "ac",
        "parking",
        "pool",
        "breakfast",
        "tv",
        "kitchen",
        "beach access",
        "gym"
      ]
    }
  ],

  // ---------------- CATEGORY (Airbnb icon categories) ----------------
  category: {
    type: String,
    enum: [
      "beachfront",
      "mountains",
      "city",
      "island",
      "lakefront",
      "farm",
      "treehouse",
      "desert",
      "skiing"
    ],
    default: "city"
  },

  // ---------------- GUEST INFO ----------------
  guests: { type: Number, default: 2 },
  bedrooms: { type: Number, default: 1 },
  bathrooms: { type: Number, default: 1 },

  // ---------------- MAP COORDINATES (optional) ----------------
  coordinates: {
    lat: Number,
    lng: Number
  },

  // ---------------- RATING (Auto calculated from reviews) ----------------
  rating: {
    type: Number,
    default: 0
  },

  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review"
    }
  ],

  owner: {
    type: Schema.Types.ObjectId,
    ref: "User"
  }
});


// ---------------- DELETE REVIEWS WHEN LISTING DELETED ----------------
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
