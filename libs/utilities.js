export function sendErrors(res, status, message) {
  res.status(status).json({ error: message });
  return;
}

export function isValidString(value) {
  return typeof value === "string" && value.trim() !== "";
}

export function isValidOptionalString(value) {
  if (value === undefined || value === null) {
    return true;
  }
  return typeof value === "string" && value.trim() !== "";
}

// due validazioni per interi: non negativi(accettano 0) e positivi
export function isValidNonNegativeInteger(value) {
  return Number.isInteger(value) && value >= 0;
}

export function isValidPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}
export function isValidBoolean(value) {
  return typeof value === "boolean" || value === "true" || value === "false";
}
