import * as taskService from "../services/taskService.js";
import { customResponse } from "../utils/response.js";

// GET TASKS
export const getTasks = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const result = await taskService.getTasks(req.userId, {
      page: parseInt(page),
      limit: parseInt(limit),
      search,
    });

    return customResponse(res, "Tasks fetched successfully", 200, result);
  } catch (err) {
    console.error("GET TASK ERROR:", err);
    return customResponse(res, err.message || "Failed to fetch tasks", 500);
  }
};

// CREATE TASK
export const createTask = async (req, res) => {
  try {
    const result = await taskService.createTask(req.userId, req.body);
    return customResponse(res, "Task created successfully", 201, result);
  } catch (err) {
    console.error("CREATE TASK ERROR:", err);
    return customResponse(res, err.message || "Failed to create task", 500);
  }
};

// UPDATE TASK
export const updateTask = async (req, res) => {
  try {
    const task = await taskService.updateTask(
      req.params.id,
      req.userId,
      req.body
    );

    if (!task) {
      return customResponse(res, "Task not found or unauthorized", 404);
    }

    return customResponse(res, "Task updated successfully", 200, task);
  } catch (err) {
    console.error("UPDATE TASK ERROR:", err);
    return customResponse(res, err.message || "Failed to update task", 500);
  }
};

// DELETE TASK
export const deleteTask = async (req, res) => {
  try {
    const task = await taskService.deleteTask(req.params.id, req.userId);

    if (!task) {
      return customResponse(res, "Task not found or unauthorized", 404);
    }

    return customResponse(res, "Task deleted successfully", 200);
  } catch (err) {
    console.error("DELETE TASK ERROR:", err);
    return customResponse(res, err.message || "Failed to delete task", 500);
  }
};