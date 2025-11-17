const Joi = require('joi');

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().allow(""),     // allow empty description
    price: Joi.number().min(0).required(),
    location: Joi.string().required(),
    country: Joi.string().required(),        // FIXED: removed min(0)
    image: Joi.string().allow("", null)      // allow empty image
  }).required()
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().required(),
  }).required(),
});