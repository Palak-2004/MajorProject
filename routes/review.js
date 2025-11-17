const express = require("express");
const router = express.Router({ mergeParams: true });

const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync");
const { reviewSchema } = require("../schema.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const { isLoggedIn,validateReview } = require("../middleware.js");

const reviewController = require("../controllers/reviews.js");
router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(reviewController.createReview)
);

// ---------------- DELETE Route (Delete Review) ----------------
router.delete(
  "/:reviewId",
  isLoggedIn,
  wrapAsync(reviewController.destroyReview)
);

// ---------------- GET Route (Edit Review Form) ----------------
router.get(
  "/:reviewId/edit",
  isLoggedIn,
  wrapAsync(async (req, res) => {
    const { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review) {
      req.flash("error", "Review not found");
      return res.redirect(`/listings/${id}`);
    }

    // Ownership check
    if (!review.author.equals(req.user._id)) {
      req.flash("error", "You do not have permission to edit this review");
      return res.redirect(`/listings/${id}`);
    }

    res.render("reviews/edit", { review, listingId: id });
  })
);

// ---------------- PUT Route (Update Review) ----------------
router.put(
  "/:reviewId",
  isLoggedIn,
  validateReview,
  wrapAsync(async (req, res) => {
    const { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);

    if (!review.author.equals(req.user._id)) {
      req.flash("error", "You do not have permission to update this review");
      return res.redirect(`/listings/${id}`);
    }

    // Update review content
    review.comment = req.body.review.comment;
    review.rating = req.body.review.rating;
    await review.save();

    req.flash("success", "Review updated successfully!");
    res.redirect(`/listings/${id}`);
  })
);

module.exports = router;
