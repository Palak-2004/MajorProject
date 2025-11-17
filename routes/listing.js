const express = require("express");
const router = express.Router();
const { listingSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync");
const Listing = require("../models/listing.js");
const { isLoggedIn, validateListing } = require("../middleware"); 
const listingController = require("../controllers/listings.js");

const { storage } = require("../cloudConfig");
const multer = require("multer");
const upload = multer({ storage });

router.get("/", async (req, res) => {
  const { location, minPrice, maxPrice, type, category, amenities } = req.query;

  let filter = {};

  // LOCATION
  if (location) {
    filter.location = { $regex: location, $options: "i" };
  }

  // PRICE
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  // TYPE
  if (type && type !== "") {
    filter.type = type;
  }

  // CATEGORY
  if (category && category !== "") {
    filter.category = category;
  }

  // AMENITIES (multiple)
  if (amenities) {
    const selected = Array.isArray(amenities)
      ? amenities
      : amenities.split(",");
    filter.amenities = { $all: selected };
  }

  const allListings = await Listing.find(filter);

  res.render("listings/index.ejs", {
    allListings,
    query: req.query
  });
});



// routes/listing.js
router.get("/search", async (req, res) => {
  const { query } = req.query;

  const results = await Listing.find({
    title: { $regex: query, $options: "i" }
  });

  res.render("listings/searchResults", { results, query });
});

// OTHER ROUTES (leave as it is)
router.get("/new", listingController.renderNewForm);
// ...


// ------------------------ INDEX & CREATE ------------------------
router.route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    validateListing,
    upload.single("image"), // Cloudinary upload
    wrapAsync(listingController.createListing)
  );

// ------------------------ NEW FORM ------------------------
router.get("/new", isLoggedIn, listingController.renderNewForm);

// ------------------------ SHOW, UPDATE, DELETE ------------------------
router.route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedIn,
    validateListing,
    upload.single("image"), // Cloudinary upload for update
    wrapAsync(listingController.updateListings)
  )
  .delete(isLoggedIn, wrapAsync(listingController.destroyList));

// ------------------------ EDIT FORM ------------------------
router.get("/:id/edit", isLoggedIn, wrapAsync(listingController.renderEditForm));




module.exports = router;

