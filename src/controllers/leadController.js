import Lead, { LEAD_STATUSES } from "../models/Lead.js";
import {
  sendLeadRegisteredEmail,
  sendLeadUpdatedEmail,
  sendFollowUpEmail,
} from "../services/emailService.js";

export const createLead = async (req, res, next) => {
  try {
    const { fullName, email, phone, company, source, status, notes } = req.body;

    if (!fullName || !email) {
      res.status(400);
      throw new Error("Lead fullName and email are required");
    }

    const lead = await Lead.create({
      fullName,
      email,
      phone,
      company,
      source,
      status: status || "New",
      notes,
      createdBy: req.user._id,
    });

    await sendLeadRegisteredEmail(lead);

    res.status(201).json({
      success: true,
      message: "Lead created successfully",
      data: { lead },
    });
  } catch (error) {
    next(error);
  }
};

export const getLeads = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (status) {
      if (!LEAD_STATUSES.includes(status)) {
        res.status(400);
        throw new Error(`Invalid status filter. Allowed: ${LEAD_STATUSES.join(", ")}`);
      }
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ fullName: regex }, { email: regex }, { company: regex }];
    }

    const leads = await Lead.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leads.length,
      data: { leads },
    });
  } catch (error) {
    next(error);
  }
};

export const getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id).populate("createdBy", "name email");

    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    res.status(200).json({
      success: true,
      data: { lead },
    });
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (req, res, next) => {
  try {
    const allowedFields = ["fullName", "email", "phone", "company", "source", "status", "notes"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const lead = await Lead.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    await sendLeadUpdatedEmail(lead);

    res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      data: { lead },
    });
  } catch (error) {
    next(error);
  }
};

export const updateLeadStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !LEAD_STATUSES.includes(status)) {
      res.status(400);
      throw new Error(`Status must be one of: ${LEAD_STATUSES.join(", ")}`);
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    await sendLeadUpdatedEmail(lead);

    res.status(200).json({
      success: true,
      message: `Lead status updated to ${status}`,
      data: { lead },
    });
  } catch (error) {
    next(error);
  }
};

export const followUpLead = async (req, res, next) => {
  try {
    const { message } = req.body || {};
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    lead.lastFollowUpAt = new Date();
    if (lead.status === "New") {
      lead.status = "Contacted";
    }
    await lead.save();

    await sendFollowUpEmail(lead, message);

    res.status(200).json({
      success: true,
      message: "Follow-up recorded and email dispatched",
      data: { lead },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      res.status(404);
      throw new Error("Lead not found");
    }

    res.status(200).json({
      success: true,
      message: "Lead deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
