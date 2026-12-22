import { Company } from "../models/company.model.js";

export const getAllCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find()
      .populate("userId", "firstName lastName email role");
    res.status(200).json({ success: true, count: companies.length, data: companies });
  } catch (err) { next(err); }
};

export const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate("userId", "firstName lastName email role");
    if (!company) return res.status(404).json({ success: false, message: "Company not found" });
    res.status(200).json({ success: true, data: company });
  } catch (err) { next(err); }
};

export const createCompany = async (req, res, next) => {
  try {
    const { name, description, website, location, logo, userId } = req.body;

    const company = await Company.create({
      name,
      description,
      website,
      location,
      logo,
      userId,
    });

    const populated = await Company.findById(company._id)
      .populate("userId", "firstName lastName email role");

    res.status(201).json({ success: true, message: "Company created", data: populated });
  } catch (err) { next(err); }
};

export const updateCompany = async (req, res, next) => {
  try {
    const existing = await Company.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: "Company not found" });

    const { name, description, website, location, logo, userId } = req.body;

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      {
        name: name !== undefined ? name : existing.name,
        description: description !== undefined ? description : existing.description,
        website: website !== undefined ? website : existing.website,
        location: location !== undefined ? location : existing.location,
        logo: logo !== undefined ? logo : existing.logo,
        userId: userId !== undefined ? userId : existing.userId,
      },
      { new: true, runValidators: true }
    )
      .populate("userId", "firstName lastName email role");

    res.status(200).json({ success: true, message: "Company updated", data: company });
  } catch (err) { next(err); }
};

export const deleteCompany = async (req, res, next) => {
  try {
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: "Company not found" });
    res.status(200).json({ success: true, message: "Company deleted", data: { _id: company._id, name: company.name, location: company.location } });
  } catch (err) { next(err); }
};
