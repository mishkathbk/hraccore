import * as leaveCalendarService from "../services/leaveCalendar.service.js";
import {
  successResponse,
  paginatedResponse,
  errorResponse,
  validationErrorResponse,
} from "../utils/responseHelper.js";

/**
 * LeaveCalendar Controller
 controller only extracts params → calls service → formats response.
 */

// GET /api/leave-calendar/:id
export const getByKey = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = await leaveCalendarService.getByKey(id);
    if (!data) return errorResponse(res, "Record not found", 404);
    return successResponse(res, data);
  } catch (err) {
    return errorResponse(res, err.message);
  }
};

// POST /api/leave-calendar
export const saveData = async (req, res) => {
  try {
    const data = await leaveCalendarService.saveData(
      req.body,
      req.currentId,
      req.companyId,
    );
    return successResponse(res, data, "Created successfully", 201);
  } catch (err) {
    if (err.message.includes("required"))
      return validationErrorResponse(res, err.message);
    return errorResponse(res, err.message);
  }
};

// PUT /api/leave-calendar/:id
export const updateData = async (req, res) => {
  try {
    const domain = { ...req.body, LeaveCalendarId: parseInt(req.params.id) };
    const success = await leaveCalendarService.updateData(
      domain,
      req.currentId,
      req.companyId,
    );
    if (!success)
      return errorResponse(res, "Update failed or record not found", 404);
    return successResponse(res, { updated: true }, "Updated successfully");
  } catch (err) {
    if (err.message.includes("required"))
      return validationErrorResponse(res, err.message);
    return errorResponse(res, err.message);
  }
};

// DELETE /api/leave-calendar/:id
export const deleteData = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const success = await leaveCalendarService.deleteData(id, req.currentId);
    if (!success) return errorResponse(res, "Record not found", 404);
    return successResponse(res, { deleted: true }, "Deleted successfully");
  } catch (err) {
    return errorResponse(res, err.message);
  }
};

// GET /api/leave-calendar
export const list = async (req, res) => {
  try {
    const isInactiveLoad = req.query.inactive === "true";
    const data = await leaveCalendarService.list(req.companyId, isInactiveLoad);
    return successResponse(res, data);
  } catch (err) {
    return errorResponse(res, err.message);
  }
};

// POST /api/leave-calendar/list/pagination
// Body: { search, filterList, offset, limit }
export const listPagination = async (req, res) => {
  try {
    const { data, totalCount } = await leaveCalendarService.listPagination(
      req.body,
      req.companyId,
    );
    return paginatedResponse(res, data, totalCount);
  } catch (err) {
    return errorResponse(res, err.message);
  }
};

// GET /api/leave-calendar/list/search?q=keyword
export const listSearch = async (req, res) => {
  try {
    const search = req.query.q || "";
    const data = await leaveCalendarService.listSearch(search, req.companyId);
    return successResponse(res, data);
  } catch (err) {
    return errorResponse(res, err.message);
  }
};

// GET /api/leave-calendar/list/customized
export const listCustomized = async (req, res) => {
  try {
    const data = await leaveCalendarService.listCustomized(req.companyId);
    return successResponse(res, data);
  } catch (err) {
    return errorResponse(res, err.message);
  }
};
