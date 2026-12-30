const asyncHandler = require("express-async-handler");
const AppError = require("../utils/apiError");
const ApiFeatures = require("../utils/apiFeatures");

exports.deleteOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const document = await Model.findByIdAndDelete(id);

    if (!document) {
      return next(
        new AppError(`No document for this id: ${req.params.id}`, 404),
      );
    }
    res.status(204).json();
  });

exports.updateOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.findOneAndUpdate(
      { _id: req.params.id },
      req.body,
      { new: true, runValidators: true },
    );
    if (!document) {
      return next(
        new AppError(`No document for this id: ${req.params.id}`, 404),
      );
    }
    // Trigger "save" event when update document
    await document.save({ validateModifiedOnly: true });
    res.status(200).json({ data: document });
  });

exports.createOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.create(req.body);
    res.status(201).json({ data: document });
  });

exports.getOne = (Model, populationOpt) =>
  asyncHandler(async (req, res, next) => {
    // 1) Build query
    const query = Model.findById(req.params.id);
    if (populationOpt) {
      query.populate(populationOpt);
    }

    // 2) Execute query
    const document = await query;

    if (!document) {
      return next(
        new AppError(`No document for this id: ${req.params.id}`, 404),
      );
    }
    res.status(200).json({ data: document });
  });

exports.getAll = (Model, modelName = "") =>
  asyncHandler(async (req, res, next) => {
    let filter = {};
    if (req.filterObj) {
      // $and => prevent query string from overriding this filter
      filter = { $and: [req.filterObj] };
    }
    // Build query
    const apiFeatures = new ApiFeatures(Model.find(filter), req.query)
      .filter()
      .search(modelName)
      .limitFields()
      .sorting();
    // Count documents after filter and search
    const documentsCount = await Model.countDocuments(
      apiFeatures.mongooseQuery.getFilter(),
    );
    apiFeatures.paginate(documentsCount);

    const { mongooseQuery, pagination } = apiFeatures;
    // Execute the query
    const documents = await mongooseQuery;
    res
      .status(200)
      .json({ results: documents.length, page: pagination, data: documents });
  });
