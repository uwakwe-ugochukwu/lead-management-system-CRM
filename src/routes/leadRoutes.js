import express from "express";
import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  updateLeadStatus,
  followUpLead,
  deleteLead,
} from "../controllers/leadController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/").post(createLead).get(getLeads);
router.route("/:id").get(getLeadById).put(updateLead).delete(deleteLead);
router.patch("/:id/status", updateLeadStatus);
router.post("/:id/follow-up", followUpLead);

export default router;
