// =====================================================================================
// CONTROLADOR DE RECLAMACIONES -> /api/complaints
// POST is public (the "Report a problem" form); reading and managing them is for admins,
// because they contain people's emails. created_at is set by SQLite (DEFAULT in the table).
// =====================================================================================
const models = require("../models");
const { validateComplaint, validateComplaintQuery } = require("../validators/complaintsValidator");

const notFound = (res) => res.status(404).json({ error: "Complaint not found" });

function listComplaints(req, res) {
  const { valid, value: filters, errors } = validateComplaintQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.complaints.list(filters));
}

function complaintStats(req, res) {
  const { valid, value: filters, errors } = validateComplaintQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.complaints.stats(filters));
}

function getComplaint(req, res) {
  const complaint = models.complaints.findById(req.id);
  if (!complaint) return notFound(res);
  res.json(complaint);
}

function createComplaint(req, res) {
  const { valid, value, errors } = validateComplaint(req.body);
  if (!valid) return res.status(400).json({ errors });
  const created = models.complaints.create(value);
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

// PUT keeps the original created_at (it is read-only in the model)
function replaceComplaint(req, res) {
  if (!models.complaints.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateComplaint(req.body);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.complaints.replace(req.id, value));
}

function updateComplaint(req, res) {
  if (!models.complaints.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateComplaint(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  res.json(models.complaints.update(req.id, value));
}

function deleteComplaint(req, res) {
  if (!models.complaints.remove(req.id)) return notFound(res);
  res.status(204).end();
}

module.exports = { listComplaints, complaintStats, getComplaint, createComplaint, replaceComplaint, updateComplaint, deleteComplaint };
