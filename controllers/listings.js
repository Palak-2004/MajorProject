const Listing = require("../models/listing");

// ------------------------ INDEX (WITH FILTERS) ------------------------
module.exports.index = async (req, res) => {
  const { location, minPrice, maxPrice, type } = req.query;

  let filter = {};

  // Location search (case-insensitive)
  if (location) {
    filter.location = { $regex: location, $options: "i" };
  }

  // Price range
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = minPrice;
    if (maxPrice) filter.price.$lte = maxPrice;
  }

  // Property type filter
  if (type) {
    filter.type = type;
  }

  const allListings = await Listing.find(filter);

  res.render("listings/index", { 
    allListings,
    query: req.query // to keep input values in form
  });
};

// ------------------------ RENDER NEW FORM ------------------------
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

// ------------------------ SHOW LISTING ------------------------
module.exports.showListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: { path: "author" }
    })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }

  res.render("listings/show.ejs", { listing, currentUser: req.user });
};

// ------------------------ CREATE LISTING ------------------------
module.exports.createListing = async (req, res, next) => {
  try {
    const { listing } = req.body;

    const newListing = new Listing({
      title: listing.title,
      description: listing.description || "",
      price: listing.price,
      location: listing.location,
      country: listing.country,
      type: listing.type,            // property type (optional)
      owner: req.user._id
    });

    // Cloudinary image handling
    if (req.file) {
      newListing.image = {
        url: req.file.path,
        filename: req.file.filename
      };
    } else {
      newListing.image = {
        url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
        filename: "default-listing"
      };
    }

    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");

  } catch (err) {
    next(err);
  }
};

// ------------------------ RENDER EDIT FORM ------------------------
module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }

  if (!listing.owner.equals(req.user._id)) {
    req.flash("error", "You do not have permission to edit this listing");
    return res.redirect(`/listings/${id}`);
  }

  res.render("listings/edit.ejs", { listing });
};

// ------------------------ UPDATE LISTING ------------------------
module.exports.updateListings = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { listing } = req.body;

    const current = await Listing.findById(id);
    if (!current) throw new ExpressError(404, "Listing not found");

    if (!current.owner.equals(req.user._id)) {
      req.flash("error", "You do not have permission to update this listing");
      return res.redirect(`/listings/${id}`);
    }

    current.title = listing.title;
    current.description = listing.description;
    current.price = listing.price;
    current.location = listing.location;
    current.country = listing.country;
    current.type = listing.type;

    if (req.file) {
      current.image = {
        url: req.file.path,
        filename: req.file.filename
      };
    }

    await current.save();
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);

  } catch (err) {
    next(err);
  }
};

// ------------------------ DELETE LISTING ------------------------
module.exports.destroyList = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }

  if (!listing.owner.equals(req.user._id)) {
    req.flash("error", "You do not have permission to delete this listing");
    return res.redirect(`/listings/${id}`);
  }

  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted");
  res.redirect("/listings");
};
